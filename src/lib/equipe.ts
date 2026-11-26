import { createClient } from "@/lib/supabase/server";
import type { Usuario } from "@/lib/types";

/** Membros visíveis na Equipe (respeita RLS + aparece_na_equipe). */
export async function listarEquipe(
  barbeariaId: string,
): Promise<Usuario[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("usuarios")
    .select(
      "id, barbearia_id, papel, nome, slug, telefone, idade, resumo, foto_url, tema, pode_ver_todos, aparece_na_equipe, criado_em, atualizado_em",
    )
    .eq("barbearia_id", barbeariaId)
    .order("nome", { ascending: true });

  if (error || !data) return [];

  return (data as Usuario[]).filter(
    (u) => u.papel === "funcionario" || u.aparece_na_equipe,
  );
}
