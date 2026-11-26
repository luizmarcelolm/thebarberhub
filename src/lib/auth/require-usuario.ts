import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import { redirect } from "next/navigation";
import type { Usuario } from "@/lib/types";

/** Garante perfil em `usuarios`. Sessão órfã já é limpa em getUsuarioAtual. */
export async function requireUsuario(): Promise<Usuario> {
  const usuario = await getUsuarioAtual();
  if (usuario) return usuario;
  redirect("/login");
}
