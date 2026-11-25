"use server";

import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import {
  expiraEm24Horas,
  gerarTokenConvite,
  limparConvitesInvalidos,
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

  await limparConvitesInvalidos();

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
  return { error: null, link: linkDoConvite(token) };
}

export async function gerarConviteFuncionario(
  _prev: GerarConviteState,
  formData: FormData,
): Promise<GerarConviteState> {
  const usuario = await getUsuarioAtual();
  if (!usuario || usuario.papel !== "admin" || !usuario.barbearia_id) {
    return {
      error: "Apenas o admin da barbearia pode convidar funcionarios.",
      link: null,
    };
  }

  await limparConvitesInvalidos();

  const podeVerTodos = formData.get("pode_ver_todos") === "on";
  const token = gerarTokenConvite();
  const supabase = await createClient();
  const { error } = await supabase.from("convites").insert({
    token,
    barbearia_id: usuario.barbearia_id,
    papel: "funcionario",
    convidado_por: usuario.id,
    pode_ver_todos: podeVerTodos,
    expira_em: expiraEm24Horas(),
  });

  if (error) {
    return { error: "Não foi possível gerar o convite.", link: null };
  }

  revalidatePath("/painel");
  return { error: null, link: linkDoConvite(token) };
}

export async function apagarConvite(conviteId: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) return;

  const supabase = await createClient();
  await supabase.from("convites").delete().eq("id", conviteId);
  revalidatePath("/painel");
}
