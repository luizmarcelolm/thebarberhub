"use server";

import { BARBEARIA_COOKIE } from "@/lib/auth/barbearia-contexto";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function selecionarBarbeariaPainel(barbeariaId: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario || usuario.papel !== "super_admin") {
    return { error: "Sem permissão.", ok: false };
  }

  const id = barbeariaId.trim();
  if (!id) {
    const jar = await cookies();
    jar.delete(BARBEARIA_COOKIE);
    revalidatePath("/painel", "layout");
    return { error: null, ok: true };
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("barbearias")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (!data) {
    return { error: "Barbearia não encontrada.", ok: false };
  }

  const jar = await cookies();
  jar.set(BARBEARIA_COOKIE, id, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    // Cookie de sessão: o super admin não "herda" uma barbearia de dias atrás.
  });

  revalidatePath("/painel", "layout");
  return { error: null, ok: true };
}
