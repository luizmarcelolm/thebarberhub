"use server";

import { getBarbeariaAtivaId } from "@/lib/auth/barbearia-contexto";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import { createClient } from "@/lib/supabase/server";
import type { StatusAgendamento, Usuario } from "@/lib/types";
import { revalidatePath } from "next/cache";

export type AgendaFormState = {
  error: string | null;
  ok: boolean;
};

const STATUS: StatusAgendamento[] = ["pendente", "concluido", "cancelado"];

function isStatus(value: string): value is StatusAgendamento {
  return STATUS.includes(value as StatusAgendamento);
}

/** Interpreta data+hora no fuso local do servidor (evita UTC acidental). */
function parseDataHoraLocal(data: string, hora: string) {
  const [y, m, d] = data.split("-").map(Number);
  const [hh, mm] = hora.split(":").map(Number);
  if (![y, m, d, hh, mm].every((n) => Number.isFinite(n))) return null;
  const dt = new Date(y, m - 1, d, hh, mm, 0, 0);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

function revalidateAgenda() {
  revalidatePath("/painel/agenda");
  revalidatePath("/painel/agenda/avulso");
  revalidatePath("/painel/dashboard");
  revalidatePath("/painel/home");
  revalidatePath("/painel/equipe");
}

function parseValor(raw: string): number | null {
  let cleaned = raw.trim().replace(/\s/g, "").replace(/^R\$\s?/i, "");
  if (!cleaned) return null;
  if (cleaned.includes(",")) {
    cleaned = cleaned.replace(/\./g, "").replace(",", ".");
  }
  const n = Number(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Só o dono da agenda pode criar/editar/excluir. Admin só visualiza a dos outros. */
function podeGerirMembro(
  usuario: Usuario,
  barbeariaId: string | null,
  membroId: string,
) {
  if (!barbeariaId) return false;
  if (
    usuario.papel !== "admin" &&
    usuario.papel !== "funcionario" &&
    usuario.papel !== "super_admin"
  ) {
    return false;
  }
  return usuario.id === membroId;
}

export async function criarAgendamento(
  _prev: AgendaFormState,
  formData: FormData,
): Promise<AgendaFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const membroId = String(formData.get("membro_id") ?? "").trim();
  const clienteNome = String(formData.get("cliente_nome") ?? "").trim();
  const clienteTelefone = String(formData.get("cliente_telefone") ?? "").trim();
  const data = String(formData.get("data") ?? "").trim();
  const hora = String(formData.get("hora") ?? "").trim();
  const servicoId = String(formData.get("servico_id") ?? "").trim();

  if (!membroId) return { error: "Profissional inválido.", ok: false };
  if (!podeGerirMembro(usuario, barbeariaId, membroId)) {
    return { error: "Sem permissão.", ok: false };
  }
  if (!clienteNome) return { error: "Informe o nome do cliente.", ok: false };
  if (!data || !hora) return { error: "Informe data e horário.", ok: false };

  const dataHora = parseDataHoraLocal(data, hora);
  if (!dataHora) {
    return { error: "Data ou horário inválidos.", ok: false };
  }

  const supabase = await createClient();

  let servicoNome: string | null = null;
  let servicoIdSalvo: string | null = null;
  let valor: number | null = null;
  if (servicoId) {
    const { data: servico } = await supabase
      .from("servicos")
      .select("id, nome, preco, barbearia_id")
      .eq("id", servicoId)
      .eq("barbearia_id", barbeariaId)
      .maybeSingle();
    if (servico) {
      servicoIdSalvo = servico.id;
      servicoNome = servico.nome;
      const preco = Number(servico.preco);
      valor = Number.isFinite(preco) ? preco : null;
    }
  }

  const { error } = await supabase.from("agendamentos").insert({
    barbearia_id: barbeariaId,
    membro_id: membroId,
    cliente_nome: clienteNome,
    cliente_telefone: clienteTelefone || null,
    data_hora: dataHora.toISOString(),
    servico_id: servicoIdSalvo,
    servico_nome: servicoNome,
    valor,
    sem_agendamento: false,
    status: "pendente",
  });

  if (error) {
    return { error: "Não foi possível criar o agendamento.", ok: false };
  }

  revalidateAgenda();
  return { error: null, ok: true };
}

export async function atualizarAgendamento(
  _prev: AgendaFormState,
  formData: FormData,
): Promise<AgendaFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const id = String(formData.get("id") ?? "").trim();
  const clienteNome = String(formData.get("cliente_nome") ?? "").trim();
  const clienteTelefone = String(formData.get("cliente_telefone") ?? "").trim();
  const data = String(formData.get("data") ?? "").trim();
  const hora = String(formData.get("hora") ?? "").trim();
  const servicoId = String(formData.get("servico_id") ?? "").trim();
  const statusRaw = String(formData.get("status") ?? "pendente").trim();

  if (!id) return { error: "Agendamento inválido.", ok: false };
  if (!clienteNome) return { error: "Informe o nome do cliente.", ok: false };
  if (!data || !hora) return { error: "Informe data e horário.", ok: false };
  if (!isStatus(statusRaw)) return { error: "Status inválido.", ok: false };

  const dataHora = parseDataHoraLocal(data, hora);
  if (!dataHora) {
    return { error: "Data ou horário inválidos.", ok: false };
  }

  const supabase = await createClient();
  const { data: atual } = await supabase
    .from("agendamentos")
    .select("id, membro_id, barbearia_id")
    .eq("id", id)
    .eq("barbearia_id", barbeariaId)
    .maybeSingle();

  if (!atual) return { error: "Agendamento não encontrado.", ok: false };
  if (!podeGerirMembro(usuario, barbeariaId, atual.membro_id)) {
    return { error: "Sem permissão.", ok: false };
  }

  let servicoNome: string | null = null;
  let servicoIdSalvo: string | null = null;
  let valor: number | null = null;
  if (servicoId) {
    const { data: servico } = await supabase
      .from("servicos")
      .select("id, nome, preco")
      .eq("id", servicoId)
      .eq("barbearia_id", barbeariaId)
      .maybeSingle();
    if (servico) {
      servicoIdSalvo = servico.id;
      servicoNome = servico.nome;
      const preco = Number(servico.preco);
      valor = Number.isFinite(preco) ? preco : null;
    }
  }

  const { error } = await supabase
    .from("agendamentos")
    .update({
      cliente_nome: clienteNome,
      cliente_telefone: clienteTelefone || null,
      data_hora: dataHora.toISOString(),
      servico_id: servicoIdSalvo,
      servico_nome: servicoNome,
      ...(valor != null ? { valor } : {}),
      status: statusRaw,
    })
    .eq("id", id)
    .eq("barbearia_id", barbeariaId);

  if (error) {
    return { error: "Não foi possível salvar o agendamento.", ok: false };
  }

  revalidateAgenda();
  return { error: null, ok: true };
}

export async function atualizarStatusAgendamento(
  id: string,
  status: StatusAgendamento,
): Promise<AgendaFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }
  if (!isStatus(status)) return { error: "Status inválido.", ok: false };

  const supabase = await createClient();
  const { data: atual } = await supabase
    .from("agendamentos")
    .select("id, membro_id, valor, servico_id")
    .eq("id", id)
    .eq("barbearia_id", barbeariaId)
    .maybeSingle();

  if (!atual) return { error: "Agendamento não encontrado.", ok: false };
  if (!podeGerirMembro(usuario, barbeariaId, atual.membro_id)) {
    return { error: "Sem permissão.", ok: false };
  }

  const updates: { status: StatusAgendamento; valor?: number } = { status };

  // Garante valor gravado ao concluir/cancelar (para o dashboard)
  if (
    (status === "concluido" || status === "cancelado") &&
    atual.valor == null &&
    atual.servico_id
  ) {
    const { data: servico } = await supabase
      .from("servicos")
      .select("preco")
      .eq("id", atual.servico_id)
      .eq("barbearia_id", barbeariaId)
      .maybeSingle();
    const preco = Number(servico?.preco);
    if (Number.isFinite(preco)) updates.valor = preco;
  }

  const { error } = await supabase
    .from("agendamentos")
    .update(updates)
    .eq("id", id)
    .eq("barbearia_id", barbeariaId);

  if (error) {
    return { error: "Não foi possível atualizar o status.", ok: false };
  }

  revalidateAgenda();
  return { error: null, ok: true };
}

export async function removerAgendamento(
  id: string,
): Promise<AgendaFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const supabase = await createClient();
  const { data: atual } = await supabase
    .from("agendamentos")
    .select("id, membro_id")
    .eq("id", id)
    .eq("barbearia_id", barbeariaId)
    .maybeSingle();

  if (!atual) return { error: "Agendamento não encontrado.", ok: false };
  if (!podeGerirMembro(usuario, barbeariaId, atual.membro_id)) {
    return { error: "Sem permissão.", ok: false };
  }

  const { error } = await supabase
    .from("agendamentos")
    .delete()
    .eq("id", id)
    .eq("barbearia_id", barbeariaId);

  if (error) {
    return { error: "Não foi possível excluir o agendamento.", ok: false };
  }

  revalidateAgenda();
  return { error: null, ok: true };
}

/** Atendimento na hora (sem horário marcado). Já entra como concluído. */
export async function criarAtendimentoAvulso(
  _prev: AgendaFormState,
  formData: FormData,
): Promise<AgendaFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }
  if (usuario.papel !== "funcionario" && usuario.papel !== "admin") {
    return { error: "Sem permissão.", ok: false };
  }

  const clienteNome = String(formData.get("cliente_nome") ?? "").trim();
  const clienteTelefone = String(formData.get("cliente_telefone") ?? "").trim();
  const servicoId = String(formData.get("servico_id") ?? "").trim();
  const valorRaw = String(formData.get("valor") ?? "").trim();
  const valorInformado = parseValor(valorRaw);

  if (!clienteNome) return { error: "Informe o nome do cliente.", ok: false };

  const supabase = await createClient();

  let servicoNome: string | null = null;
  let servicoIdSalvo: string | null = null;
  let valorServico: number | null = null;

  if (servicoId) {
    const { data: servico } = await supabase
      .from("servicos")
      .select("id, nome, preco")
      .eq("id", servicoId)
      .eq("barbearia_id", barbeariaId)
      .maybeSingle();
    if (servico) {
      servicoIdSalvo = servico.id;
      servicoNome = servico.nome;
      const preco = Number(servico.preco);
      valorServico = Number.isFinite(preco) ? preco : null;
    }
  }

  const valor = valorInformado ?? valorServico;
  if (valor == null) {
    return { error: "Informe o valor do atendimento.", ok: false };
  }

  const { error } = await supabase.from("agendamentos").insert({
    barbearia_id: barbeariaId,
    membro_id: usuario.id,
    cliente_nome: clienteNome,
    cliente_telefone: clienteTelefone || null,
    data_hora: new Date().toISOString(),
    servico_id: servicoIdSalvo,
    servico_nome: servicoNome,
    valor,
    sem_agendamento: true,
    status: "concluido",
  });

  if (error) {
    return { error: "Não foi possível registrar o atendimento.", ok: false };
  }

  revalidateAgenda();
  return { error: null, ok: true };
}
