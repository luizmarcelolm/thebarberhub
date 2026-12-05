import type { Usuario } from "@/lib/types";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const BARBEARIA_COOKIE = "painel_barbearia_id";

/** Admin da loja ou super admin operando uma barbearia. */
export function podeGerirBarbearia(usuario: Usuario): boolean {
  return usuario.papel === "admin" || usuario.papel === "super_admin";
}

/** Barbearia ativa: perfil do usuário ou cookie do super admin. */
export async function getBarbeariaAtivaId(
  usuario: Usuario,
): Promise<string | null> {
  if (usuario.papel !== "super_admin") {
    return usuario.barbearia_id;
  }
  const jar = await cookies();
  const id = jar.get(BARBEARIA_COOKIE)?.value?.trim();
  return id || null;
}

/** Exige barbearia ativa; super admin sem seleção vai à lista de barbearias. */
export async function requireBarbeariaAtiva(usuario: Usuario): Promise<string> {
  const id = await getBarbeariaAtivaId(usuario);
  if (!id) {
    redirect(
      usuario.papel === "super_admin" ? "/painel/dashboard?aba=barbearias" : "/painel",
    );
  }
  return id;
}
