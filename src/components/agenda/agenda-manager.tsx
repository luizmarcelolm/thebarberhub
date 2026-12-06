"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import {
  atualizarAgendamento,
  atualizarStatusAgendamento,
  criarAgendamento,
  removerAgendamento,
  type AgendaFormState,
} from "@/app/painel/agenda/actions";
import {
  formatarDataAgendamento,
  formatarHoraAgendamento,
  labelStatusAgendamento,
} from "@/lib/agendamentos-format";
import { CampoData } from "@/components/ui/campo-data";
import type { Agendamento, Servico, StatusAgendamento } from "@/lib/types";

const initial: AgendaFormState = { error: null, ok: false };

const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

type FuncionarioOpcao = {
  id: string;
  nome: string;
};

type AgendaManagerProps = {
  membroId: string;
  membroNome: string;
  agendamentos: Agendamento[];
  servicos: Servico[];
  /** Se informado (admin), mostra filtro para trocar de funcionário. */
  funcionarios?: FuncionarioOpcao[];
  /** Admin vendo agenda de outro: só visualiza. */
  somenteLeitura?: boolean;
};

function toInputDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toInputTime(d: Date) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function chaveDia(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function AgendaManager({
  membroId,
  membroNome,
  agendamentos,
  servicos,
  funcionarios,
  somenteLeitura = false,
}: AgendaManagerProps) {
  const router = useRouter();
  const hoje = new Date();
  const [mesVisivel, setMesVisivel] = useState(
    new Date(hoje.getFullYear(), hoje.getMonth(), 1),
  );
  const [diaSelecionado, setDiaSelecionado] = useState(toInputDate(hoje));
  const [filtroTexto, setFiltroTexto] = useState("");
  const [filtroData, setFiltroData] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Agendamento | null>(null);
  const temFiltroFuncionario = Boolean(funcionarios && funcionarios.length > 0);

  const cortes = useMemo(
    () => servicos.filter((s) => s.categoria === "cortes"),
    [servicos],
  );

  const diasComAgenda = useMemo(() => {
    const set = new Set<string>();
    for (const a of agendamentos) {
      const dt = new Date(a.data_hora);
      set.add(chaveDia(dt.getFullYear(), dt.getMonth(), dt.getDate()));
    }
    return set;
  }, [agendamentos]);

  const buscando = Boolean(filtroTexto.trim() || filtroData);

  const filtrados = useMemo(() => {
    let lista = [...agendamentos];
    const q = filtroTexto.trim().toLowerCase();

    if (buscando) {
      if (q) {
        lista = lista.filter(
          (a) =>
            a.cliente_nome.toLowerCase().includes(q) ||
            (a.cliente_telefone ?? "").toLowerCase().includes(q),
        );
      }
      if (filtroData) {
        lista = lista.filter(
          (a) => toInputDate(new Date(a.data_hora)) === filtroData,
        );
      }
    } else {
      lista = lista.filter(
        (a) => toInputDate(new Date(a.data_hora)) === diaSelecionado,
      );
    }

    return lista.sort(
      (a, b) =>
        new Date(a.data_hora).getTime() - new Date(b.data_hora).getTime(),
    );
  }, [agendamentos, filtroTexto, filtroData, diaSelecionado, buscando]);

  function abrirNovo() {
    if (somenteLeitura) return;
    setEditando(null);
    setModalAberto(true);
  }

  function abrirEditar(item: Agendamento) {
    if (somenteLeitura) return;
    setEditando(item);
    setDiaSelecionado(toInputDate(new Date(item.data_hora)));
    setModalAberto(true);
  }

  const ano = mesVisivel.getFullYear();
  const mes = mesVisivel.getMonth();
  const primeiro = new Date(ano, mes, 1);
  const inicioGrade = primeiro.getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const celulas: Array<{ dia: number | null; chave: string | null }> = [];
  for (let i = 0; i < inicioGrade; i++) celulas.push({ dia: null, chave: null });
  for (let d = 1; d <= totalDias; d++) {
    celulas.push({ dia: d, chave: chaveDia(ano, mes, d) });
  }

  return (
    <div>
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            Agenda
          </h1>
          {!temFiltroFuncionario ? (
            <p className="muted truncate text-sm">{membroNome}</p>
          ) : null}
        </div>
        {somenteLeitura ? (
          <p className="mt-2 text-sm text-amber-300">
            Modo visualização — só o funcionário pode alterar a própria agenda.
          </p>
        ) : null}
      </div>

      <div
        className={`mt-6 grid gap-3 ${
          temFiltroFuncionario ? "sm:grid-cols-3" : "sm:grid-cols-2"
        }`}
      >
        {temFiltroFuncionario ? (
          <div>
            <label className="label" htmlFor="filtro-funcionario">
              Funcionário
            </label>
            <select
              id="filtro-funcionario"
              className="input-field"
              value={membroId}
              onChange={(e) => {
                const id = e.target.value;
                router.push(`/painel/agenda?membro=${id}`);
              }}
            >
              {funcionarios!.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nome}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div>
          <label className="label" htmlFor="filtro-texto">
            Nome ou telefone
          </label>
          <input
            id="filtro-texto"
            className="input-field"
            placeholder="Buscar por nome ou telefone"
            value={filtroTexto}
            onChange={(e) => setFiltroTexto(e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="filtro-data">
            Data
          </label>
          <CampoData
            id="filtro-data"
            value={filtroData}
            onChange={setFiltroData}
          />
          {filtroData ? (
            <button
              type="button"
              className="mt-1.5 text-xs font-medium text-[var(--accent)]"
              onClick={() => setFiltroData("")}
            >
              Limpar data
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="surface flex flex-col p-4 sm:p-5">
          <div className="mb-4 flex shrink-0 items-center justify-between gap-2">
            <button
              type="button"
              className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]"
              onClick={() =>
                setMesVisivel(new Date(ano, mes - 1, 1))
              }
            >
              ‹
            </button>
            <p className="font-display text-base font-semibold text-[var(--ink)]">
              {MESES[mes]} {ano}
            </p>
            <button
              type="button"
              className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]"
              onClick={() =>
                setMesVisivel(new Date(ano, mes + 1, 1))
              }
            >
              ›
            </button>
          </div>

          <div className="grid shrink-0 grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            {DIAS_SEMANA.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 content-start">
            {celulas.map((c, i) => {
              if (c.dia == null || !c.chave) {
                return <div key={`e-${i}`} className="min-h-9" />;
              }
              const selecionado = !buscando && c.chave === diaSelecionado;
              const tem = diasComAgenda.has(c.chave);
              const ehHoje =
                c.chave ===
                chaveDia(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());

              return (
                <button
                  key={c.chave}
                  type="button"
                  onClick={() => {
                    setDiaSelecionado(c.chave!);
                    setFiltroTexto("");
                    setFiltroData("");
                  }}
                  className={`relative flex min-h-9 flex-col items-center justify-center rounded-xl text-sm transition ${
                    selecionado
                      ? "bg-[var(--accent)] font-semibold text-[var(--on-accent)]"
                      : ehHoje
                        ? "border border-[var(--accent)] text-[var(--ink)]"
                        : "text-[var(--ink)] hover:bg-[color-mix(in_srgb,var(--accent)_14%,transparent)]"
                  }`}
                >
                  {c.dia}
                  {tem ? (
                    <span
                      className={`mt-0.5 size-1.5 rounded-full ${
                        selecionado
                          ? "bg-[var(--on-accent)]"
                          : "bg-[var(--accent)]"
                      }`}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
          <p className="muted mt-3 shrink-0 text-xs">
            Clique em um dia para ver os agendamentos. Dias com ponto têm
            horário marcado.
          </p>
          {!somenteLeitura ? (
            <button
              type="button"
              className="btn-primary mt-4 w-full shrink-0"
              onClick={abrirNovo}
            >
              Criar agendamento
            </button>
          ) : null}
        </div>

        <div className="surface flex max-h-[min(36rem,75vh)] flex-col overflow-hidden p-4 sm:p-5">
          <h2 className="shrink-0 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
            {buscando
              ? "Resultados da busca"
              : `Dia ${new Date(`${diaSelecionado}T12:00:00`).toLocaleDateString("pt-BR")}`}
          </h2>

          <div className="scrollbar-tema mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
            {filtrados.length === 0 ? (
              <p className="muted rounded-xl border border-dashed border-[var(--line)] px-4 py-10 text-center text-sm">
                Nenhum agendamento neste filtro.
              </p>
            ) : (
              <ul className="space-y-3 pb-1">
                {filtrados.map((item) => (
                  <AgendamentoCard
                    key={item.id}
                    item={item}
                    somenteLeitura={somenteLeitura}
                    onEditar={() => abrirEditar(item)}
                  />
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {modalAberto ? (
        <ModalAgendamento
          membroId={membroId}
          servicos={cortes}
          diaPadrao={diaSelecionado}
          editando={editando}
          onFechar={() => {
            setModalAberto(false);
            setEditando(null);
          }}
        />
      ) : null}
    </div>
  );
}

function AgendamentoCard({
  item,
  onEditar,
  somenteLeitura = false,
}: {
  item: Agendamento;
  onEditar: () => void;
  somenteLeitura?: boolean;
}) {
  const [pending, start] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  const corStatus =
    item.status === "concluido"
      ? "text-emerald-400"
      : item.status === "cancelado"
        ? "text-orange-400"
        : "text-amber-300";

  function setStatus(status: StatusAgendamento) {
    setErro(null);
    start(async () => {
      const res = await atualizarStatusAgendamento(item.id, status);
      if (res.error) setErro(res.error);
    });
  }

  function excluir() {
    if (!confirm(`Excluir agendamento de ${item.cliente_nome}?`)) return;
    setErro(null);
    start(async () => {
      const res = await removerAgendamento(item.id);
      if (res.error) setErro(res.error);
    });
  }

  const btnBase =
    "min-w-0 flex-1 rounded-full border px-0.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.02em] transition disabled:opacity-50 sm:px-3 sm:text-xs sm:tracking-[0.1em]";

  return (
    <li className="rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_55%,transparent)] p-3 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-display text-base font-semibold text-[var(--ink)]">
            {item.cliente_nome}
          </p>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            {formatarDataAgendamento(item.data_hora)} ·{" "}
            {formatarHoraAgendamento(item.data_hora)}
          </p>
          {item.servico_nome ? (
            <p className="mt-1 text-sm text-[var(--muted)]">{item.servico_nome}</p>
          ) : null}
          {item.cliente_telefone ? (
            <p className="mt-1 text-sm text-[var(--muted)]">
              {item.cliente_telefone}
            </p>
          ) : null}
        </div>
        <span className={`text-xs font-semibold uppercase tracking-[0.12em] ${corStatus}`}>
          {labelStatusAgendamento(item.status)}
        </span>
      </div>

      {!somenteLeitura ? (
        <div className="mt-3 flex flex-nowrap gap-1.5 sm:gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={onEditar}
            className={`${btnBase} border-sky-500/50 text-sky-400 hover:border-sky-400 hover:bg-sky-500/10`}
          >
            Editar
          </button>
          {item.status !== "concluido" ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => setStatus("concluido")}
              className={`${btnBase} border-emerald-500/50 text-emerald-400 hover:border-emerald-400 hover:bg-emerald-500/10`}
            >
              Concluir
            </button>
          ) : null}
          {item.status !== "cancelado" ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => setStatus("cancelado")}
              className={`${btnBase} border-orange-500/50 text-orange-400 hover:border-orange-400 hover:bg-orange-500/10`}
            >
              Cancelar
            </button>
          ) : null}
          {item.status !== "pendente" ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => setStatus("pendente")}
              className={`${btnBase} border-amber-400/50 text-amber-300 hover:border-amber-300 hover:bg-amber-400/10`}
            >
              Pendente
            </button>
          ) : null}
          <button
            type="button"
            disabled={pending}
            onClick={excluir}
            className={`${btnBase} border-red-500/50 text-red-400 hover:border-red-400 hover:bg-red-500/10`}
          >
            Excluir
          </button>
        </div>
      ) : null}
      {erro ? <p className="mt-2 text-sm text-[var(--danger)]">{erro}</p> : null}
    </li>
  );
}

function ModalAgendamento({
  membroId,
  servicos,
  diaPadrao,
  editando,
  onFechar,
}: {
  membroId: string;
  servicos: Servico[];
  diaPadrao: string;
  editando: Agendamento | null;
  onFechar: () => void;
}) {
  const action = editando ? atualizarAgendamento : criarAgendamento;
  const [state, formAction, pending] = useActionState(action, initial);

  useEffect(() => {
    if (!state.ok) return;
    onFechar();
    // fecha só quando o save confirma; onFechar intencional
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.ok]);

  const dataPadrao = editando
    ? toInputDate(new Date(editando.data_hora))
    : diaPadrao;
  const horaPadrao = editando
    ? toInputTime(new Date(editando.data_hora))
    : "09:00";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6">
      <div className="surface w-full max-w-md p-5">
        <p className="font-display text-lg font-semibold text-[var(--ink)]">
          {editando ? "Editar agendamento" : "Novo agendamento"}
        </p>
        <form action={formAction} className="mt-4 space-y-3">
          <input type="hidden" name="membro_id" value={membroId} />
          {editando ? <input type="hidden" name="id" value={editando.id} /> : null}

          <div>
            <label className="label" htmlFor="cliente_nome">
              Nome do cliente
            </label>
            <input
              id="cliente_nome"
              name="cliente_nome"
              className="input-field"
              required
              defaultValue={editando?.cliente_nome ?? ""}
            />
          </div>
          <div>
            <label className="label" htmlFor="cliente_telefone">
              Telefone
            </label>
            <input
              id="cliente_telefone"
              name="cliente_telefone"
              className="input-field"
              defaultValue={editando?.cliente_telefone ?? ""}
              placeholder="(11) 99999-9999"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="data">
                Data
              </label>
              <CampoData
                id="data"
                name="data"
                required
                defaultValue={dataPadrao}
              />
            </div>
            <div>
              <label className="label" htmlFor="hora">
                Horário
              </label>
              <input
                id="hora"
                name="hora"
                type="time"
                className="input-field"
                required
                defaultValue={horaPadrao}
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="servico_id">
              Serviço
            </label>
            <select
              id="servico_id"
              name="servico_id"
              className="input-field"
              defaultValue={editando?.servico_id ?? ""}
            >
              <option value="">Sem serviço</option>
              {servicos.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome}
                </option>
              ))}
            </select>
          </div>
          {editando ? (
            <div>
              <label className="label" htmlFor="status">
                Status
              </label>
              <select
                id="status"
                name="status"
                className="input-field"
                defaultValue={editando.status}
              >
                <option value="pendente">Pendente</option>
                <option value="concluido">Concluído</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          ) : null}

          {state.error ? (
            <p className="text-sm text-[var(--danger)]">{state.error}</p>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]"
              onClick={onFechar}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={pending}>
              {pending ? "Salvando…" : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
