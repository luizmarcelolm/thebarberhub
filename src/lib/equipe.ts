import { createClient } from "@/lib/supabase/server";
import type { Usuario } from "@/lib/types";

const SELECT_USUARIO =
  "id, barbearia_id, papel, nome, slug, telefone, idade, resumo, foto_url, tema, pode_ver_todos, aparece_na_equipe, pausado, criado_em, atualizado_em";

/** Membros visíveis na Equipe (respeita RLS + aparece_na_equipe). */
export async function listarEquipe(
  barbeariaId: string,
): Promise<Usuario[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("usuarios")
    .select(SELECT_USUARIO)
    .eq("barbearia_id", barbeariaId)
    .eq("pausado", false)
    .order("nome", { ascending: true });

  if (error || !data) return [];

  return (data as Usuario[]).filter(
    (u) => u.papel === "funcionario" || u.aparece_na_equipe,
  );
}

/** Todos os funcionários da barbearia (gestão do admin, incl. pausados). */
export async function listarFuncionariosBarbearia(
  barbeariaId: string,
): Promise<Usuario[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("usuarios")
    .select(SELECT_USUARIO)
    .eq("barbearia_id", barbeariaId)
    .eq("papel", "funcionario")
    .order("nome", { ascending: true });

  if (error || !data) return [];
  return data as Usuario[];
}
