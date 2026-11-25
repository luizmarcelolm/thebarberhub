import { createAdminClient } from "@/lib/supabase/admin";
import { randomBytes } from "crypto";
import type { PapelUsuario } from "@/lib/types";

export type Convite = {
  id: string;
  token: string;
  barbearia_id: string | null;
  papel: PapelUsuario;
  convidado_por: string;
  pode_ver_todos: boolean;
  expira_em: string;
  usado_em: string | null;
  criado_em: string;
};

export type ConviteStatus =
  | { status: "valido"; convite: Convite }
  | { status: "nao_encontrado" }
  | { status: "expirado" }
  | { status: "usado" };

export function gerarTokenConvite() {
  return randomBytes(24).toString("hex");
}

export function linkDoConvite(token: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? "";
  return `${base}/convite/${token}`;
}

export function expiraEm24Horas() {
  return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
}

/** Limpa convites expirados ou já usados (escopo: apagar após uso/expiração). */
export async function limparConvitesInvalidos() {
  const admin = createAdminClient();
  const agora = new Date().toISOString();

  await admin.from("convites").delete().lt("expira_em", agora);
  await admin.from("convites").delete().not("usado_em", "is", null);
}

export async function validarConvitePorToken(
  token: string,
): Promise<ConviteStatus> {
  await limparConvitesInvalidos();

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("convites")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (error || !data) {
    return { status: "nao_encontrado" };
  }

  const convite = data as Convite;

  if (convite.usado_em) {
    return { status: "usado" };
  }

  if (new Date(convite.expira_em).getTime() <= Date.now()) {
    await admin.from("convites").delete().eq("id", convite.id);
    return { status: "expirado" };
  }

  return { status: "valido", convite };
}
