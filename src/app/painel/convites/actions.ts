"use server";

import {
  getBarbeariaAtivaId,
  podeGerirBarbearia,
} from "@/lib/auth/barbearia-contexto";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import {
  expiraEm24Horas,
  gerarTokenConvite,
  linkDoConvite,
} from "@/lib/convites";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type GerarConviteState = {
  error: string | null;
  link: string | null;
};

export async function gerarConviteAdmin(): Promise<GerarConviteState> {
  const usuario = await getUsuarioAtual();
  if (!usuario || usuario.papel !== "super_admin") {
    return { error: "Apenas o super admin pode convidar donos de barbearia.", link: null };
  }

  const token = gerarTokenConvite();
  const supabase = await createClient();
  const { error } = await supabase.from("convites").insert({
    token,
    barbearia_id: null,
    papel: "admin",
    convidado_por: usuario.id,
    pode_ver_todos: false,
    expira_em: expiraEm24Horas(),
  });

  if (error) {
    return { error: "Não foi possível gerar o convite.", link: null };
  }

  revalidatePath("/painel");
  revalidatePath("/painel/dashboard");
  return { error: null, link: linkDoConvite(token) };
}

export async function gerarConviteFuncionario(
  _prev: GerarConviteState,
  formData: FormData,
): Promise<GerarConviteState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return {
      error: "Apenas o admin da barbearia pode convidar funcionarios.",
      link: null,
    };
  }

  const podeVerTodos = formData.get("pode_ver_todos") === "on";
  const token = gerarTokenConvite();
  const supabase = await createClient();
  const { error } = await supabase.from("convites").insert({
    token,
    barbearia_id: barbeariaId,
    papel: "funcionario",
    convidado_por: usuario.id,
    pode_ver_todos: podeVerTodos,
    expira_em: expiraEm24Horas(),
  });

  if (error) {
    return { error: "Não foi possível gerar o convite.", link: null };
  }

  revalidatePath("/painel");
  revalidatePath("/painel/links");
  return { error: null, link: linkDoConvite(token) };
}

export async function apagarConvite(conviteId: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) return;

  const supabase = await createClient();
  await supabase.from("convites").delete().eq("id", conviteId);
  revalidatePath("/painel");
}
