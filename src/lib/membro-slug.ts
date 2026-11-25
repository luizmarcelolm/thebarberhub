import { slugify } from "@/lib/slug";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Gera slug único do membro dentro da barbearia. */
export async function gerarSlugMembro(
  client: SupabaseClient,
  barbeariaId: string,
  nome: string,
  excluirUsuarioId?: string,
): Promise<string> {
  const base = slugify(nome) || "membro";
  let candidato = base;
  let n = 2;

  for (;;) {
    let query = client
      .from("usuarios")
      .select("id")
      .eq("barbearia_id", barbeariaId)
      .eq("slug", candidato);

    if (excluirUsuarioId) {
      query = query.neq("id", excluirUsuarioId);
    }

    const { data } = await query.maybeSingle();
    if (!data) return candidato;
    candidato = `${base}-${n}`;
    n += 1;
  }
}
