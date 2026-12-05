"use server";

import { getPagamentoBarbearia } from "@/lib/auth/get-pagamento-barbearia";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import { createClient } from "@/lib/supabase/server";
import { BARBEARIA_COOKIE } from "@/lib/auth/barbearia-contexto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type LoginState = {
  error: string | null;
  pausado?: boolean;
};

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Informe e-mail e senha.", pausado: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    // Mensagem única: não revela se o e-mail existe nem detalhes internos.
    return {
      error: "E-mail ou senha inválidos.",
      pausado: false,
    };
  }

  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData.user;
  if (authUser) {
    const { data: perfil } = await supabase
      .from("usuarios")
      .select("pausado")
      .eq("id", authUser.id)
      .maybeSingle();

    if (perfil?.pausado) {
      await supabase.auth.signOut();
      return { error: null, pausado: true };
    }
  }

  const usuario = await getUsuarioAtual();
  if (!usuario) {
    redirect("/painel");
  }

  if (usuario.papel === "super_admin") {
    redirect("/painel/dashboard");
  }

  const pagamento = await getPagamentoBarbearia(usuario);
  if (pagamento.status === "bloqueado") {
    redirect("/painel/bloqueado?from=login");
  }

  if (usuario.papel === "funcionario") {
    redirect("/painel/dashboard");
  }

  redirect("/painel/equipe");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  (await cookies()).delete(BARBEARIA_COOKIE);
  redirect("/login");
}
