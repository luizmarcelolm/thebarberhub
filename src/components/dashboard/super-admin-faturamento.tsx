"use client";

import { useMemo, useState } from "react";
import {
  PeriodoFiltros,
  calcularTotais,
  faixaPeriodo,
  filtrarPorFaixa,
  toInputDate,
  type Periodo,
  type TotaisPeriodo,
} from "@/components/dashboard/dashboard-shared";
import { formatarPreco } from "@/lib/servicos-format";
import { statusPagamento } from "@/lib/pagamento";
import type { Agendamento, Barbearia } from "@/lib/types";
import type { HistoricoPagamento } from "@/app/painel/actions";

type SubAba = "plataforma" | "barbearias";
type PeriodoPlataforma = "mes" | "ano";

type SuperAdminFaturamentoProps = {
  barbearias: Barbearia[];
  agendamentos: Agendamento[];
  historicoPagamentos: HistoricoPagamento[];
};

function labelStatusPlano(status: ReturnType<typeof statusPagamento>) {
  if (status === "ok") return "Ok";
  if (status === "alerta") return "Vencido";
  return "Pausado";
}

function formatarVencimento(pagoAte: string | null | undefined) {
  const dia = pagoAte?.slice(0, 10) ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return "—";
  const [y, m, d] = dia.split("-");
  return `${d}/${m}/${y}`;
}

function corTextoStatus(status: ReturnType<typeof statusPagamento>) {
  if (status === "ok") return "text-emerald-400";
  if (status === "alerta") return "text-amber-300";
  return "text-rose-400";
}

export function SuperAdminFaturamento({
  barbearias,
  agendamentos,
  historicoPagamentos,
}: SuperAdminFaturamentoProps) {
  const [sub, setSub] = useState<SubAba>("plataforma");

  return (
    <div className="mt-6 space-y-6 animate-enter">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSub("plataforma")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition ${
            sub === "plataforma"
              ? "bg-[var(--accent)] text-[var(--on-accent)]"
              : "border border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--accent)]"
          }`}
        >
          Receita plataforma
        </button>
        <button
          type="button"
          onClick={() => setSub("barbearias")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition ${
            sub === "barbearias"
              ? "bg-[var(--accent)] text-[var(--on-accent)]"
              : "border border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--accent)]"
          }`}
        >
          Receita barbearias
        </button>
      </div>

      {sub === "plataforma" ? (
        <ReceitaPlataforma
          barbearias={barbearias}
          historicoPagamentos={historicoPagamentos}
        />
      ) : (
        <ReceitaBarbearias
          barbearias={barbearias}
          agendamentos={agendamentos}
        />
      )}
    </div>
  );
}

function ReceitaPlataforma({
  barbearias,
  historicoPagamentos,
}: {
  barbearias: Barbearia[];
  historicoPagamentos: HistoricoPagamento[];
}) {
  const [agora] = useState(() => new Date());
  const [periodo, setPeriodo] = useState<PeriodoPlataforma>("mes");
  const [barbeariaId, setBarbeariaId] = useState("todos");
  const [ano, setAno] = useState(agora.getFullYear());
  const [mes, setMes] = useState(agora.getMonth());

  const lista = useMemo(() => {
    if (barbeariaId === "todos") return barbearias;
    return barbearias.filter((b) => b.id === barbeariaId);
  }, [barbearias, barbeariaId]);

  const cards = useMemo(() => {
    return lista.map((b) => {
      const mensalidade = Number(b.mensalidade ?? 99.9) || 0;
      const pagosHist = historicoPagamentos.filter((h) => {
        if (h.barbearia_id !== b.id) return false;
        const d = new Date(h.criado_em);
        if (!Number.isFinite(d.getTime())) return false;
        if (periodo === "mes") {
          return d.getFullYear() === ano && d.getMonth() === mes;
        }
        return d.getFullYear() === ano;
      });
      // Só conta valores gravados no histórico (coluna valor).
      const receita = Number(
        pagosHist
          .reduce(
            (acc, h) =>
              acc + (h.valor != null && Number.isFinite(h.valor) ? h.valor : 0),
            0,
          )
          .toFixed(2),
      );
      return {
        barbearia: b,
        mensalidade,
        registros: pagosHist.length,
        receita,
        status: statusPagamento(b.pago_ate),
      };
    });
  }, [lista, periodo, ano, mes, historicoPagamentos]);

  const pontosGrafico = useMemo(() => {
    return Array.from({ length: 12 }, (_, m) => {
      let valor = 0;
      for (const h of historicoPagamentos) {
        if (barbeariaId !== "todos" && h.barbearia_id !== barbeariaId) continue;
        if (h.valor == null || !Number.isFinite(h.valor)) continue;
        const d = new Date(h.criado_em);
        if (!Number.isFinite(d.getTime())) continue;
        if (d.getFullYear() === ano && d.getMonth() === m) valor += h.valor;
      }
      const label = new Date(ano, m, 1)
        .toLocaleDateString("pt-BR", { month: "short" })
        .replace(".", "");
      return {
        chave: `${ano}-${m}`,
        label,
        valor: Number(valor.toFixed(2)),
        atual: m === agora.getMonth() && ano === agora.getFullYear(),
      };
    });
  }, [historicoPagamentos, barbeariaId, ano, agora]);

  const maxGrafico = Math.max(1, ...pontosGrafico.map((p) => p.valor));

  return (
    <div className="space-y-6">
      <section className="surface p-4 sm:p-5">
        <p className="label">Filtros</p>
        <div className="mt-2 space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPeriodo("mes")}
              className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition sm:flex-none ${
                periodo === "mes"
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border border-[var(--line)] text-[var(--ink-soft)]"
              }`}
            >
              Mensal
            </button>
            <button
              type="button"
              onClick={() => setPeriodo("ano")}
              className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition sm:flex-none ${
                periodo === "ano"
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border border-[var(--line)] text-[var(--ink-soft)]"
              }`}
            >
              Anual
            </button>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="input-field h-[2.05rem] min-w-0 flex-1 py-0 text-xs font-semibold sm:max-w-[16rem]"
              value={barbeariaId}
              onChange={(e) => setBarbeariaId(e.target.value)}
              aria-label="Barbearia"
            >
              <option value="todos">Todas barbearias</option>
              {barbearias.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nome}
                </option>
              ))}
            </select>
            {periodo === "mes" ? (
              <select
                className="input-field h-[2.05rem] w-auto shrink-0 py-0 text-xs font-semibold capitalize"
                value={mes}
                onChange={(e) => setMes(Number(e.target.value))}
                aria-label="Mês"
              >
                {Array.from({ length: 12 }, (_, m) => (
                  <option key={m} value={m}>
                    {new Date(2020, m, 1).toLocaleDateString("pt-BR", {
                      month: "short",
                    })}
                  </option>
                ))}
              </select>
            ) : null}
            <select
              className="input-field h-[2.05rem] w-auto shrink-0 py-0 text-xs font-semibold"
              value={ano}
              onChange={(e) => setAno(Number(e.target.value))}
              aria-label="Ano"
            >
              {[ano - 1, ano, ano + 1].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {periodo === "ano" ? (
        <section className="surface p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
            Receita mensal
          </h2>
          <div className="mt-6 flex h-48 items-end gap-2 overflow-x-auto pb-2">
            {pontosGrafico.map((p) => (
              <div
                key={p.chave}
                className="flex min-w-[2.5rem] flex-1 flex-col items-center gap-2"
                title={formatarPreco(p.valor)}
              >
                <div
                  className="w-full max-w-[28px] rounded-sm bg-[var(--accent)]"
                  style={{
                    height: `${Math.max((p.valor / maxGrafico) * 100, p.valor > 0 ? 4 : 0)}%`,
                    opacity: p.valor > 0 ? 1 : 0.2,
                  }}
                />
                <span
                  className={`truncate text-[10px] uppercase tracking-wide ${
                    "atual" in p && p.atual
                      ? "text-[var(--ink)]"
                      : "text-[var(--muted)]"
                  }`}
                >
                  {p.label}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
          Mensalidade por barbearia
        </h2>
        <ul className="mt-4 flex flex-col gap-3">
          {cards.map((c) => (
            <li
              key={c.barbearia.id}
              className="rounded-xl border border-[var(--line)] bg-[var(--paper)]/50 px-4 py-3"
            >
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="min-w-[10rem] flex-1">
                  <p className="font-display text-base font-semibold text-[var(--ink)]">
                    {c.barbearia.nome}
                  </p>
                  <p
                    className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${corTextoStatus(c.status)}`}
                  >
                    {labelStatusPlano(c.status)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    Vencimento
                  </p>
                  <p
                    className={`mt-0.5 text-sm font-semibold ${corTextoStatus(c.status)}`}
                  >
                    {formatarVencimento(c.barbearia.pago_ate)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    Mensalidade
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                    {formatarPreco(c.mensalidade)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    Registros no período
                  </p>
                  <p className="mt-0.5 text-sm text-[var(--ink)]">{c.registros}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    Valor pago
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                    {formatarPreco(c.receita)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ReceitaBarbearias({
  barbearias,
  agendamentos,
}: {
  barbearias: Barbearia[];
  agendamentos: Agendamento[];
}) {
  const hoje = toInputDate(new Date());
  const [periodo, setPeriodo] = useState<Periodo>("mes");
  const [de, setDe] = useState(hoje);
  const [ate, setAte] = useState(hoje);
  const [barbeariaId, setBarbeariaId] = useState("todos");

  const faixa = useMemo(
    () => faixaPeriodo(periodo, de, ate),
    [periodo, de, ate],
  );

  const noPeriodo = useMemo(
    () => filtrarPorFaixa(agendamentos, faixa.inicio, faixa.fim),
    [agendamentos, faixa],
  );

  const filtrados = useMemo(() => {
    if (barbeariaId === "todos") return noPeriodo;
    return noPeriodo.filter((a) => a.barbearia_id === barbeariaId);
  }, [noPeriodo, barbeariaId]);

  const totais = useMemo(() => calcularTotais(filtrados), [filtrados]);

  const cardsBarbearia = useMemo(() => {
    const lista =
      barbeariaId === "todos"
        ? barbearias
        : barbearias.filter((b) => b.id === barbeariaId);
    return lista.map((b) => {
      const doShop = noPeriodo.filter((a) => a.barbearia_id === b.id);
      return { barbearia: b, totais: calcularTotais(doShop) };
    });
  }, [barbearias, barbeariaId, noPeriodo]);

  return (
    <div className="space-y-6">
      <PeriodoFiltros
        periodo={periodo}
        de={de}
        ate={ate}
        onPeriodo={setPeriodo}
        onDe={setDe}
        onAte={setAte}
        extra={
          <select
            aria-label="Barbearia"
            className="input-field h-[2.05rem] w-auto min-w-[10rem] max-w-[14rem] py-0 text-xs font-semibold uppercase tracking-[0.08em]"
            value={barbeariaId}
            onChange={(e) => setBarbeariaId(e.target.value)}
          >
            <option value="todos">Todas</option>
            {barbearias.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nome}
              </option>
            ))}
          </select>
        }
      />

      <section className="surface p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
          {barbeariaId === "todos"
            ? "Geral · todas as barbearias"
            : (barbearias.find((b) => b.id === barbeariaId)?.nome ?? "Geral")}
        </p>
        <QuatroInfos totais={totais} tamanho="grande" />
      </section>

      <section>
        <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
          Por barbearia
        </h2>
        <ul className="mt-4 flex flex-col gap-3">
          {cardsBarbearia.map(({ barbearia, totais: t }) => (
            <li
              key={barbearia.id}
              className="rounded-xl border border-[var(--line)] bg-[var(--paper)]/50 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                  {barbearia.nome}
                </h3>
                <button
                  type="button"
                  onClick={() => setBarbeariaId(barbearia.id)}
                  className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent)] hover:underline"
                >
                  Filtrar
                </button>
              </div>
              <QuatroInfos totais={t} tamanho="compacto" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function QuatroInfos({
  totais,
  tamanho,
}: {
  totais: TotaisPeriodo;
  tamanho: "grande" | "compacto";
}) {
  const grande = tamanho === "grande";
  const itens = [
    {
      titulo: "Concluídos",
      qtd: totais.concluido,
      valor: totais.valorConcluido,
      cor: "text-emerald-400",
    },
    {
      titulo: "Pendentes",
      qtd: totais.pendente,
      valor: totais.valorPendente,
      cor: "text-amber-300",
    },
    {
      titulo: "Cancelados",
      qtd: totais.cancelado,
      valor: totais.valorCancelado,
      cor: "text-rose-400",
    },
    {
      titulo: "Total",
      qtd: totais.total,
      valor: totais.valorTotal,
      cor: "text-[var(--ink)]",
    },
  ];

  return (
    <div
      className={`grid grid-cols-4 divide-x divide-[var(--line)] ${
        grande ? "mt-4" : "mt-3"
      }`}
    >
      {itens.map((i) => (
        <div key={i.titulo} className="min-w-0 px-1.5 first:pl-0 last:pr-0 sm:px-3">
          <p className="truncate text-[9px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] sm:text-[10px] sm:tracking-[0.1em]">
            {i.titulo}
          </p>
          <p
            className={`mt-1 font-display font-semibold ${i.cor} ${
              grande ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"
            }`}
          >
            {i.qtd}
          </p>
          <p
            className={`mt-0.5 font-semibold tabular-nums ${i.cor} ${
              grande ? "text-[11px] sm:text-base" : "text-[10px] sm:text-sm"
            }`}
          >
            {formatarPreco(i.valor)}
          </p>
        </div>
      ))}
    </div>
  );
}
