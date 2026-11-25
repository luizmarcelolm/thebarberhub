import { createClient } from "@/lib/supabase/server";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import { redirect } from "next/navigation";
import type { Usuario } from "@/lib/types";

/** Garante perfil em `usuarios`. Se Auth existir sem perfil, encerra sessão. */
export async function requireUsuario(): Promise<Usuario> {
  const usuario = await getUsuarioAtual();
  if (usuario) return usuario;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await supabase.auth.signOut();
  }

  redirect("/login");
}
