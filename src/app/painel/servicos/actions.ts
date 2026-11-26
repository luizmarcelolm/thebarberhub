"use server";

import {
  getBarbeariaAtivaId,
  podeGerirBarbearia,
} from "@/lib/auth/barbearia-contexto";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CategoriaServico } from "@/lib/types";
import { revalidatePath } from "next/cache";

export type ServicoFormState = {
  error: string | null;
  ok: boolean;
};

const CATEGORIAS: CategoriaServico[] = ["cortes", "produtos"];

type UploadBlob = {
  arrayBuffer: () => Promise<ArrayBuffer>;
  size: number;
  type?: string;
};

function isCategoria(value: string): value is CategoriaServico {
  return CATEGORIAS.includes(value as CategoriaServico);
}

function parsePreco(raw: string): number | null {
  let cleaned = raw.trim().replace(/\s/g, "").replace(/^R\$\s?/i, "");
  if (!cleaned) return null;
  if (cleaned.includes(",")) {
    cleaned = cleaned.replace(/\./g, "").replace(",", ".");
  }
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100) / 100;
}

function asUploadBlob(value: FormDataEntryValue | null): UploadBlob | null {
  if (!value || typeof value === "string") return null;
  const candidate = value as UploadBlob;
  if (typeof candidate.arrayBuffer !== "function") return null;
  if (typeof candidate.size !== "number" || candidate.size <= 0) return null;
  return candidate;
}

function extensaoArquivo(file: UploadBlob) {
  const tipo = (file.type || "").toLowerCase();
  if (tipo.includes("png")) return "png";
  if (tipo.includes("webp")) return "webp";
  if (tipo.includes("gif")) return "gif";
  return "jpg";
}

async function uploadImagemServico(
  barbeariaId: string,
  file: UploadBlob,
) {
  const admin = createAdminClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = extensaoArquivo(file);
  const path = `barbearias/${barbeariaId}/servicos/${Date.now()}.${ext}`;
  const { error } = await admin.storage.from("uploads").upload(path, buffer, {
    contentType: file.type || "image/jpeg",
    upsert: true,
    cacheControl: "3600",
  });
  if (error) return null;
  const base = admin.storage.from("uploads").getPublicUrl(path).data.publicUrl;
  return `${base}?v=${Date.now()}`;
}

function revalidateServicos() {
  revalidatePath("/painel/servicos");
  revalidatePath("/painel/home");
  revalidatePath("/b", "layout");
  revalidatePath("/m", "layout");
}

export async function criarServico(
  _prev: ServicoFormState,
  formData: FormData,
): Promise<ServicoFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const categoria = String(formData.get("categoria") ?? "").trim();
  const nome = String(formData.get("nome") ?? "").trim();
  const descricaoRaw = String(formData.get("descricao") ?? "").trim();
  const descricao =
    categoria === "produtos" && descricaoRaw
      ? descricaoRaw.slice(0, 400)
      : null;
  const preco = parsePreco(String(formData.get("preco") ?? ""));
  const imagem = asUploadBlob(formData.get("imagem"));

  if (!isCategoria(categoria)) {
    return { error: "Categoria inválida.", ok: false };
  }
  if (!nome) {
    return { error: "Informe o nome do item.", ok: false };
  }
  if (preco === null) {
    return { error: "Preço inválido.", ok: false };
  }

  let imagemUrl: string | null = null;
  if (imagem) {
    imagemUrl = await uploadImagemServico(barbeariaId, imagem);
    if (!imagemUrl) {
      return { error: "Não foi possível enviar a imagem.", ok: false };
    }
  }

  const supabase = await createClient();
  const { data: ultimo } = await supabase
    .from("servicos")
    .select("ordem")
    .eq("barbearia_id", barbeariaId)
    .eq("categoria", categoria)
    .order("ordem", { ascending: false })
    .limit(1)
    .maybeSingle();

  const ordem = (ultimo?.ordem ?? -1) + 1;

  const { error } = await supabase.from("servicos").insert({
    barbearia_id: barbeariaId,
    categoria,
    nome,
    descricao,
    preco,
    imagem_url: imagemUrl,
    ordem,
  });

  if (error) {
    return { error: "Não foi possível adicionar o item.", ok: false };
  }

  revalidateServicos();
  return { error: null, ok: true };
}

export async function atualizarServico(
  _prev: ServicoFormState,
  formData: FormData,
): Promise<ServicoFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const id = String(formData.get("id") ?? "").trim();
  const nome = String(formData.get("nome") ?? "").trim();
  const temDescricao = formData.has("descricao");
  const descricaoRaw = String(formData.get("descricao") ?? "").trim();
  const preco = parsePreco(String(formData.get("preco") ?? ""));
  const imagem = asUploadBlob(formData.get("imagem"));
  const removerImagem = formData.get("remover_imagem") === "1";

  if (!id) return { error: "Item inválido.", ok: false };
  if (!nome) return { error: "Informe o nome do item.", ok: false };
  if (preco === null) return { error: "Preço inválido.", ok: false };

  const updates: Record<string, string | number | null> = { nome, preco };

  if (temDescricao) {
    updates.descricao = descricaoRaw ? descricaoRaw.slice(0, 400) : null;
  }

  if (removerImagem) {
    updates.imagem_url = null;
  } else if (imagem) {
    const url = await uploadImagemServico(barbeariaId, imagem);
    if (!url) {
      return { error: "Não foi possível enviar a imagem.", ok: false };
    }
    updates.imagem_url = url;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("servicos")
    .update(updates)
    .eq("id", id)
    .eq("barbearia_id", barbeariaId);

  if (error) {
    return { error: "Não foi possível salvar o item.", ok: false };
  }

  revalidateServicos();
  return { error: null, ok: true };
}

export async function removerServico(id: string): Promise<ServicoFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const servicoId = id.trim();
  if (!servicoId) return { error: "Item inválido.", ok: false };

  const supabase = await createClient();
  const { error } = await supabase
    .from("servicos")
    .delete()
    .eq("id", servicoId)
    .eq("barbearia_id", barbeariaId);

  if (error) {
    return { error: "Não foi possível remover o item.", ok: false };
  }

  revalidateServicos();
  return { error: null, ok: true };
}
