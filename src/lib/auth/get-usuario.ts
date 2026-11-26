import { isSessaoInvalida } from "@/lib/auth/auth-errors";
import { createClient } from "@/lib/supabase/server";
import type { Usuario } from "@/lib/types";
import { cache } from "react";

/** Uma chamada por request (dedupe entre layout e páginas). */
export const getUsuarioAtual = cache(async (): Promise<Usuario | null> => {
  const supabase = await createClient();

  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError) {
    if (isSessaoInvalida(authError)) {
      await supabase.auth.signOut();
    }
    return null;
  }

  const user = authData.user;
  if (!user) return null;

  const { data, error } = await supabase
    .from("usuarios")
    .select(
      "id, barbearia_id, papel, nome, slug, telefone, idade, resumo, foto_url, tema, pode_ver_todos, aparece_na_equipe, pausado, criado_em, atualizado_em",
    )
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data) {
    // Auth sem linha em usuarios — encerra sessão uma vez só (sem 2º getUser).
    await supabase.auth.signOut();
    return null;
  }

  const usuario = data as Usuario;
  // Pausado pelo admin: encerra sessão (não acessa o painel)
  if (usuario.pausado) {
    await supabase.auth.signOut();
    return null;
  }

  return usuario;
});
