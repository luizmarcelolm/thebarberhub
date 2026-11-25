"use server";

import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import { gerarSlugMembro } from "@/lib/membro-slug";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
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

async function uploadPublico(path: string, file: UploadBlob) {
  const admin = createAdminClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await admin.storage.from("uploads").upload(path, buffer, {
    contentType: file.type || "image/jpeg",
    upsert: true,
  });
  if (error) return null;
  return admin.storage.from("uploads").getPublicUrl(path).data.publicUrl;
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
  if (!usuario || usuario.papel !== "admin" || !usuario.barbearia_id) {
    return { error: "Sem permissão.", ok: false };
  }

  const nome = String(formData.get("nome") ?? "").trim();
  const nomeResponsavel = String(formData.get("nome_responsavel") ?? "").trim();
  const sobre = String(formData.get("sobre") ?? "").trim();
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const logo = asUploadBlob(formData.get("logo"));
  const foto = asUploadBlob(formData.get("foto"));

  if (!nome || !nomeResponsavel || !whatsapp) {
    return { error: "Preencha nome, responsável e WhatsApp.", ok: false };
  }

  const updates: Record<string, string | null> = {
    nome,
    nome_responsavel: nomeResponsavel,
    sobre: sobre || null,
    whatsapp,
  };

  if (logo) {
    updates.logo_url = await uploadPublico(
      `barbearias/${usuario.barbearia_id}/logo.jpg`,
      logo,
    );
  }
  if (foto) {
    updates.foto_url = await uploadPublico(
      `barbearias/${usuario.barbearia_id}/foto.jpg`,
      foto,
    );
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("barbearias")
    .update(updates)
    .eq("id", usuario.barbearia_id);

  if (error) {
    return { error: "Não foi possível salvar a barbearia.", ok: false };
  }

  revalidatePath("/painel", "layout");
  return { error: null, ok: true };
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
  const { error } = await supabase
    .from("barbearias")
    .update({ pago_ate: data })
    .eq("id", barbeariaId);

  if (error) {
    return { error: "Não foi possível atualizar pago_ate." };
  }

  revalidatePath("/painel");
  revalidatePath("/painel", "layout");
  return { error: null };
}
