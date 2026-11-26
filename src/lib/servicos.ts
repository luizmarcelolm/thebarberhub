import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CategoriaServico, Servico } from "@/lib/types";

export {
  CATEGORIAS_SERVICO,
  agruparServicosPorCategoria,
  formatarPreco,
  labelCategoriaServico,
} from "@/lib/servicos-format";

function mapServico(row: {
  id: string;
  barbearia_id: string;
  categoria: string;
  nome: string;
  descricao?: string | null;
  preco: number | string;
  imagem_url?: string | null;
  ordem: number;
  criado_em: string;
  atualizado_em: string;
}): Servico {
  return {
    id: row.id,
    barbearia_id: row.barbearia_id,
    categoria: row.categoria as CategoriaServico,
    nome: row.nome,
    descricao: row.descricao?.trim() ? row.descricao.trim() : null,
    preco: Number(row.preco),
    imagem_url: row.imagem_url ?? null,
    ordem: row.ordem,
    criado_em: row.criado_em,
    atualizado_em: row.atualizado_em,
  };
}

const SELECT_SERVICO =
  "id, barbearia_id, categoria, nome, descricao, preco, imagem_url, ordem, criado_em, atualizado_em";

export async function listarServicos(
  barbeariaId: string,
): Promise<Servico[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("servicos")
    .select(SELECT_SERVICO)
    .eq("barbearia_id", barbeariaId)
    .order("ordem", { ascending: true })
    .order("criado_em", { ascending: true });

  return (data ?? []).map(mapServico);
}

export async function listarServicosPublico(
  barbeariaId: string,
): Promise<Servico[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("servicos")
    .select(SELECT_SERVICO)
    .eq("barbearia_id", barbeariaId)
    .order("ordem", { ascending: true })
    .order("criado_em", { ascending: true });

  return (data ?? []).map(mapServico);
}
