"use server";

import {
  getBarbeariaAtivaId,
  podeGerirBarbearia,
} from "@/lib/auth/barbearia-contexto";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import { gerarSlugMembro } from "@/lib/membro-slug";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  FUNDO_NENHUM,
  isFundoPainelPresetId,
} from "@/lib/fundos-painel";
import { isTemaMarcaId, parseTemaCores } from "@/lib/temas-marca";
import { revalidatePath } from "next/cache";

export type FormState = {
  error: string | null;
  ok: boolean;
};

type UploadBlob = {
  arrayBuffer: () => Promise<ArrayBuffer>;
  size: number;
  type?: string;
};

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

async function uploadPublico(pathBase: string, file: UploadBlob) {
  const admin = createAdminClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = extensaoArquivo(file);
  const path = pathBase.includes(".")
    ? pathBase
    : `${pathBase}.${ext}`;
  const { error } = await admin.storage.from("uploads").upload(path, buffer, {
    contentType: file.type || "image/jpeg",
    upsert: true,
    cacheControl: "3600",
  });
  if (error) return null;
  const base = admin.storage.from("uploads").getPublicUrl(path).data.publicUrl;
  // Evita cache antigo quando a logo é trocada no mesmo path.
  return `${base}?v=${Date.now()}`;
}

export async function atualizarPerfil(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { error: "Sessão expirada.", ok: false };

  const nome = String(formData.get("nome") ?? "").trim();
  const telefone = String(formData.get("telefone") ?? "").trim();
  const idadeRaw = String(formData.get("idade") ?? "").trim();
  const resumo = String(formData.get("resumo") ?? "").trim();
  const aparece =
    usuario.papel === "admin"
      ? formData.get("aparece_na_equipe") === "on"
      : usuario.aparece_na_equipe;
  const foto = asUploadBlob(formData.get("foto"));
  const idade = idadeRaw ? Number(idadeRaw) : null;

  if (!nome) return { error: "Informe o nome.", ok: false };

  let fotoUrl = usuario.foto_url;
  if (foto) {
    fotoUrl = await uploadPublico(`usuarios/${usuario.id}/foto.jpg`, foto);
  }

  const supabase = await createClient();
  const updates: Record<string, string | number | boolean | null> = {
    nome,
    telefone: telefone || null,
    idade: Number.isFinite(idade) ? idade : null,
    resumo: resumo || null,
    foto_url: fotoUrl,
    aparece_na_equipe: aparece,
  };

  if (usuario.barbearia_id) {
    updates.slug = await gerarSlugMembro(
      supabase,
      usuario.barbearia_id,
      nome,
      usuario.id,
    );
  }

  const { error } = await supabase
    .from("usuarios")
    .update(updates)
    .eq("id", usuario.id);

  if (error) return { error: "Não foi possível salvar o perfil.", ok: false };

  revalidatePath("/painel", "layout");
  return { error: null, ok: true };
}

export async function atualizarBarbearia(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const nome = String(formData.get("nome") ?? "").trim();
  const nomeResponsavel = String(formData.get("nome_responsavel") ?? "").trim();
  const sobre = String(formData.get("sobre") ?? "").trim();
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const enderecoRua = String(formData.get("endereco_rua") ?? "").trim();
  const enderecoNumero = String(formData.get("endereco_numero") ?? "").trim();
  const enderecoBairro = String(formData.get("endereco_bairro") ?? "").trim();
  const enderecoCidade = String(formData.get("endereco_cidade") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const instagram = String(formData.get("instagram") ?? "").trim();
  const facebook = String(formData.get("facebook") ?? "").trim();
  const tiktok = String(formData.get("tiktok") ?? "").trim();
  const youtube = String(formData.get("youtube") ?? "").trim();
  const logoMolduraRaw = Number(formData.get("logo_moldura") ?? 0);
  const logoMoldura = Number.isFinite(logoMolduraRaw)
    ? Math.max(0, Math.min(100, Math.round(logoMolduraRaw)))
    : 0;
  const logo = asUploadBlob(formData.get("logo"));
  const fotoSobre = asUploadBlob(formData.get("foto_sobre"));
  const removerFotoSobre = formData.get("remover_foto_sobre") === "1";

  if (!nome || !nomeResponsavel || !whatsapp) {
    return { error: "Preencha nome, responsável e WhatsApp.", ok: false };
  }

  const updates: Record<string, string | number | null> = {
    nome,
    nome_responsavel: nomeResponsavel,
    sobre: sobre || null,
    whatsapp,
    endereco_rua: enderecoRua || null,
    endereco_numero: enderecoNumero || null,
    endereco_bairro: enderecoBairro || null,
    endereco_cidade: enderecoCidade || null,
    email: email || null,
    instagram: instagram || null,
    facebook: facebook || null,
    tiktok: tiktok || null,
    youtube: youtube || null,
    logo_moldura: logoMoldura,
  };

  if (logo) {
    const logoUrl = await uploadPublico(
      `barbearias/${barbeariaId}/logo-${Date.now()}`,
      logo,
    );
    if (!logoUrl) {
      return { error: "Não foi possível enviar a logo.", ok: false };
    }
    updates.logo_url = logoUrl;
  }

  if (removerFotoSobre) {
    updates.foto_url = null;
  } else if (fotoSobre) {
    const fotoUrl = await uploadPublico(
      `barbearias/${barbeariaId}/sobre-${Date.now()}`,
      fotoSobre,
    );
    if (!fotoUrl) {
      return { error: "Não foi possível enviar a foto do Sobre.", ok: false };
    }
    updates.foto_url = fotoUrl;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("barbearias")
    .update(updates)
    .eq("id", barbeariaId);

  if (error) {
    return { error: "Não foi possível salvar a barbearia.", ok: false };
  }

  revalidatePath("/painel", "layout");
  revalidatePath("/painel/home");
  revalidatePath("/painel/configuracoes/barbearia");
  revalidatePath("/b", "layout");
  return { error: null, ok: true };
}

export async function atualizarTemaMarca(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const temaMarca = String(formData.get("tema_marca") ?? "").trim();
  if (!isTemaMarcaId(temaMarca)) {
    return { error: "Tema inválido.", ok: false };
  }

  const updates: {
    tema_marca: string;
    tema_cores?: ReturnType<typeof parseTemaCores> | null;
  } = { tema_marca: temaMarca };

  if (temaMarca === "personalizado") {
    let raw: unknown = null;
    try {
      raw = JSON.parse(String(formData.get("tema_cores") ?? ""));
    } catch {
      return { error: "Cores inválidas.", ok: false };
    }
    const cores = parseTemaCores(raw);
    if (!cores) {
      return { error: "Escolha cores válidas para personalizar.", ok: false };
    }
    updates.tema_cores = cores;
  } else {
    // Preset pronto: limpa cores custom antigas para não “vazar” no Meu tema.
    updates.tema_cores = null;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("barbearias")
    .update(updates)
    .eq("id", barbeariaId);

  if (error) {
    return { error: "Não foi possível salvar o tema.", ok: false };
  }

  revalidatePath("/painel", "layout");
  revalidatePath("/painel/tema");
  revalidatePath("/painel/home");
  revalidatePath("/b", "layout");
  return { error: null, ok: true };
}

export async function atualizarFundoPainel(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const fundoArquivo = asUploadBlob(formData.get("fundo_arquivo"));
  const fundoPainel = String(formData.get("fundo_painel") ?? "").trim();
  let fundoValor: string | null = null;

  if (fundoArquivo) {
    const fundoUrl = await uploadPublico(
      `barbearias/${barbeariaId}/fundo-${Date.now()}`,
      fundoArquivo,
    );
    if (!fundoUrl) {
      return { error: "Não foi possível enviar a imagem de fundo.", ok: false };
    }
    fundoValor = fundoUrl;
  } else if (fundoPainel === FUNDO_NENHUM) {
    fundoValor = FUNDO_NENHUM;
  } else if (isFundoPainelPresetId(fundoPainel)) {
    fundoValor = fundoPainel;
  } else if (
    fundoPainel.startsWith("http://") ||
    fundoPainel.startsWith("https://")
  ) {
    fundoValor = fundoPainel;
  } else {
    return { error: "Escolha uma imagem de fundo.", ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("barbearias")
    .update({ fundo_painel: fundoValor })
    .eq("id", barbeariaId);

  if (error) {
    return { error: "Não foi possível salvar a imagem de fundo.", ok: false };
  }

  revalidatePath("/painel", "layout");
  revalidatePath("/painel/tema");
  revalidatePath("/painel/home");
  return { error: null, ok: true };
}

export type HistoricoPagamento = {
  id: string;
  barbearia_id: string;
  pago_ate_anterior: string | null;
  pago_ate_novo: string;
  valor: number | null;
  criado_em: string;
};

function mesesCobertos(deIso: string | null, ateIso: string): number {
  const fim = new Date(`${ateIso}T12:00:00`);
  if (!Number.isFinite(fim.getTime())) return 1;
  const inicio = deIso
    ? new Date(`${deIso}T12:00:00`)
    : new Date(fim.getFullYear(), fim.getMonth(), 1);
  if (!Number.isFinite(inicio.getTime()) || fim <= inicio) return 1;
  const meses =
    (fim.getFullYear() - inicio.getFullYear()) * 12 +
    (fim.getMonth() - inicio.getMonth());
  return Math.max(1, meses);
}

export async function atualizarPagoAte(
  barbeariaId: string,
  pagoAte: string,
): Promise<{ error: string | null }> {
  const usuario = await getUsuarioAtual();
  if (!usuario || usuario.papel !== "super_admin") {
    return { error: "Apenas o super admin pode atualizar o plano." };
  }

  const data = pagoAte.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return { error: "Data inválida." };
  }

  const supabase = await createClient();

  const { data: atual } = await supabase
    .from("barbearias")
    .select("pago_ate, mensalidade")
    .eq("id", barbeariaId)
    .maybeSingle();

  const anterior = (atual?.pago_ate as string | null | undefined) ?? null;
  const mensalidade = Number(atual?.mensalidade ?? 99.9);

  const { error } = await supabase
    .from("barbearias")
    .update({ pago_ate: data })
    .eq("id", barbeariaId);

  if (error) {
    return { error: "Não foi possível atualizar pago_ate." };
  }

  if (anterior !== data) {
    const meses = mesesCobertos(anterior, data);
    const valor =
      Number.isFinite(mensalidade) && mensalidade > 0
        ? Number((meses * mensalidade).toFixed(2))
        : null;
    await supabase.from("barbearias_pagamentos").insert({
      barbearia_id: barbeariaId,
      pago_ate_anterior: anterior,
      pago_ate_novo: data,
      valor,
      criado_por: usuario.id,
    });
  }

  revalidatePath("/painel");
  revalidatePath("/painel/dashboard");
  revalidatePath("/painel", "layout");
  return { error: null };
}

export async function listarHistoricoPagamento(
  barbeariaId: string,
): Promise<{ error: string | null; itens: HistoricoPagamento[] }> {
  const usuario = await getUsuarioAtual();
  if (!usuario || usuario.papel !== "super_admin") {
    return { error: "Acesso negado.", itens: [] };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("barbearias_pagamentos")
    .select(
      "id, barbearia_id, pago_ate_anterior, pago_ate_novo, valor, criado_em",
    )
    .eq("barbearia_id", barbeariaId)
    .order("criado_em", { ascending: false })
    .limit(50);

  if (error) {
    return { error: "Não foi possível carregar o histórico.", itens: [] };
  }

  return {
    error: null,
    itens: (data ?? []).map((row) => {
      const valorRaw = row.valor;
      const valor =
        valorRaw == null || valorRaw === "" ? null : Number(valorRaw);
      return {
        id: row.id as string,
        barbearia_id: row.barbearia_id as string,
        pago_ate_anterior: (row.pago_ate_anterior as string | null) ?? null,
        pago_ate_novo: row.pago_ate_novo as string,
        valor: valor != null && Number.isFinite(valor) ? valor : null,
        criado_em: row.criado_em as string,
      };
    }),
  };
}

export async function listarHistoricoPagamentosPlataforma(): Promise<
  HistoricoPagamento[]
> {
  const usuario = await getUsuarioAtual();
  if (!usuario || usuario.papel !== "super_admin") return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("barbearias_pagamentos")
    .select(
      "id, barbearia_id, pago_ate_anterior, pago_ate_novo, valor, criado_em",
    )
    .order("criado_em", { ascending: false })
    .limit(500);

  return (data ?? []).map((row) => {
    const valorRaw = row.valor;
    const valor =
      valorRaw == null || valorRaw === "" ? null : Number(valorRaw);
    return {
      id: row.id as string,
      barbearia_id: row.barbearia_id as string,
      pago_ate_anterior: (row.pago_ate_anterior as string | null) ?? null,
      pago_ate_novo: row.pago_ate_novo as string,
      valor: valor != null && Number.isFinite(valor) ? valor : null,
      criado_em: row.criado_em as string,
    };
  });
}

export type MembroBarbeariaResumo = {
  id: string;
  nome: string;
  papel: string;
  telefone: string | null;
  slug: string | null;
  pausado: boolean;
  aparece_na_equipe: boolean;
  pode_ver_todos: boolean;
  criado_em: string;
};

export async function listarMembrosBarbeariaSuperAdmin(
  barbeariaId: string,
): Promise<{ error: string | null; itens: MembroBarbeariaResumo[] }> {
  const usuario = await getUsuarioAtual();
  if (!usuario || usuario.papel !== "super_admin") {
    return { error: "Acesso negado.", itens: [] };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("usuarios")
    .select(
      "id, nome, papel, telefone, slug, pausado, aparece_na_equipe, pode_ver_todos, criado_em",
    )
    .eq("barbearia_id", barbeariaId)
    .order("nome", { ascending: true });

  if (error) {
    return { error: "Não foi possível carregar a equipe.", itens: [] };
  }

  return {
    error: null,
    itens: (data ?? []) as MembroBarbeariaResumo[],
  };
}
