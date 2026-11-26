import { createClient } from "@/lib/supabase/server";
import type { Agendamento, StatusAgendamento } from "@/lib/types";

export {
  formatarDataAgendamento,
  formatarHoraAgendamento,
  labelStatusAgendamento,
} from "@/lib/agendamentos-format";

const SELECT_AGENDAMENTO =
  "id, barbearia_id, membro_id, cliente_nome, cliente_telefone, data_hora, servico_id, servico_nome, status, criado_em, atualizado_em";

function mapAgendamento(row: {
  id: string;
  barbearia_id: string;
  membro_id: string;
  cliente_nome: string;
  cliente_telefone?: string | null;
  data_hora: string;
  servico_id?: string | null;
  servico_nome?: string | null;
  status: string;
  criado_em: string;
  atualizado_em: string;
}): Agendamento {
  return {
    id: row.id,
    barbearia_id: row.barbearia_id,
    membro_id: row.membro_id,
    cliente_nome: row.cliente_nome,
    cliente_telefone: row.cliente_telefone ?? null,
    data_hora: row.data_hora,
    servico_id: row.servico_id ?? null,
    servico_nome: row.servico_nome ?? null,
    status: row.status as StatusAgendamento,
    criado_em: row.criado_em,
    atualizado_em: row.atualizado_em,
  };
}

export async function listarAgendamentosMembro(
  barbeariaId: string,
  membroId: string,
): Promise<Agendamento[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("agendamentos")
    .select(SELECT_AGENDAMENTO)
    .eq("barbearia_id", barbeariaId)
    .eq("membro_id", membroId)
    .order("data_hora", { ascending: true });

  return (data ?? []).map(mapAgendamento);
}
