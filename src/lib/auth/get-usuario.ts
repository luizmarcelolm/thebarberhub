import { createClient } from "@/lib/supabase/server";
import type { Usuario } from "@/lib/types";
import { cache } from "react";

/** Uma chamada por request (dedupe entre layout e páginas). */
export const getUsuarioAtual = cache(async (): Promise<Usuario | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("usuarios")
    .select(
      "id, barbearia_id, papel, nome, slug, telefone, idade, resumo, foto_url, tema, pode_ver_todos, aparece_na_equipe, criado_em, atualizado_em",
    )
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data) return null;
  return data as Usuario;
});
