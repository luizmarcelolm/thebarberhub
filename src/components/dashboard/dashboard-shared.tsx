"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { formatarPreco } from "@/lib/servicos-format";
import type { Agendamento } from "@/lib/types";

export type Periodo = "dia" | "semana" | "mes" | "ano" | "personalizado";
export type SerieGrafico = "concluido" | "pendente" | "cancelado" | "total";

export type PontoDia = {
  chave: string;
  label: string;
  atual: boolean;
  concluido: number;
  pendente: number;
  cancelado: number;
  total: number;
};

export type TotaisPeriodo = {
  pendente: number;
  concluido: number;
  cancelado: number;
  total: number;
  valorPendente: number;
  valorConcluido: number;
  valorCancelado: number;
  valorTotal: number;
};

export const SERIES: {
  id: SerieGrafico;
  label: string;
  cor: string;
}[] = [
  { id: "concluido", label: "Concluído", cor: "rgb(52 211 153)" },
  { id: "pendente", label: "Pendente", cor: "rgb(252 211 77)" },
  { id: "cancelado", label: "Cancelado", cor: "rgb(251 113 133)" },
  { id: "total", label: "Total", cor: "var(--accent)" },
];

export function inicioDoDia(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function fimDoDia(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

export function toInputDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toChaveDia(d: Date) {
  return toInputDate(d);
}

function toChaveMes(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function faixaPeriodo(
  periodo: Periodo,
  de: string,
  ate: string,
): { inicio: Date; fim: Date } {
  const agora = new Date();
  if (periodo === "dia") {
    return { inicio: inicioDoDia(agora), fim: fimDoDia(agora) };
  }
  if (periodo === "semana") {
    const fim = fimDoDia(agora);
    const inicio = inicioDoDia(agora);
    inicio.setDate(inicio.getDate() - 6);
    return { inicio, fim };
  }
  if (periodo === "mes") {
    const inicio = new Date(agora.getFullYear(), agora.getMonth(), 1);
    const fim = fimDoDia(
      new Date(agora.getFullYear(), agora.getMonth() + 1, 0),
    );
    return { inicio, fim };
  }
  if (periodo === "ano") {
    const inicio = new Date(agora.getFullYear(), 0, 1);
    const fim = fimDoDia(new Date(agora.getFullYear(), 11, 31));
    return { inicio, fim };
  }
  const [y1, m1, d1] = de.split("-").map(Number);
  const [y2, m2, d2] = ate.split("-").map(Number);
  const inicio =
    Number.isFinite(y1) && Number.isFinite(m1) && Number.isFinite(d1)
      ? inicioDoDia(new Date(y1, m1 - 1, d1))
      : inicioDoDia(agora);
  const fim =
    Number.isFinite(y2) && Number.isFinite(m2) && Number.isFinite(d2)
      ? fimDoDia(new Date(y2, m2 - 1, d2))
      : fimDoDia(agora);
  return { inicio, fim };
}

function diasNoIntervalo(inicio: Date, fim: Date): Date[] {
  const out: Date[] = [];
  const cur = inicioDoDia(inicio);
  const lim = inicioDoDia(fim);
  while (cur.getTime() <= lim.getTime()) {
    out.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

function labelPonto(d: Date, periodo: Periodo) {
  if (periodo === "ano") {
    return d
      .toLocaleDateString("pt-BR", { month: "short" })
      .replace(".", "");
  }
  if (periodo === "dia") {
    return d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
  if (periodo === "semana") {
    const sem = d
      .toLocaleDateString("pt-BR", { weekday: "short" })
      .replace(".", "");
    const data = d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    });
    return `${sem} ${data}`;
  }
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  });
}

function pontoVazio(
  chave: string,
  label: string,
  atual: boolean,
): PontoDia {
  return {
    chave,
    label,
    atual,
    concluido: 0,
    pendente: 0,
    cancelado: 0,
    total: 0,
  };
}

function acumular(ponto: PontoDia, a: Agendamento) {
  const v = a.valor != null ? a.valor : 0;
  ponto.total += v;
  if (a.status === "concluido") ponto.concluido += v;
  else if (a.status === "pendente") ponto.pendente += v;
  else if (a.status === "cancelado") ponto.cancelado += v;
}

export function filtrarPorFaixa(
  agendamentos: Agendamento[],
  inicio: Date,
  fim: Date,
) {
  return agendamentos.filter((a) => {
    const t = new Date(a.data_hora).getTime();
    return t >= inicio.getTime() && t <= fim.getTime();
  });
}

export function calcularTotais(agendamentos: Agendamento[]): TotaisPeriodo {
  let pendente = 0;
  let concluido = 0;
  let cancelado = 0;
  let valorPendente = 0;
  let valorConcluido = 0;
  let valorCancelado = 0;
  let valorTotal = 0;
  for (const a of agendamentos) {
    const v = a.valor != null ? a.valor : 0;
    valorTotal += v;
    if (a.status === "pendente") {
      pendente += 1;
      valorPendente += v;
    } else if (a.status === "concluido") {
      concluido += 1;
      valorConcluido += v;
    } else if (a.status === "cancelado") {
      cancelado += 1;
      valorCancelado += v;
    }
  }
  return {
    pendente,
    concluido,
    cancelado,
    total: agendamentos.length,
    valorPendente,
    valorConcluido,
    valorCancelado,
    valorTotal,
  };
}

export function montarPontosGrafico(
  filtrados: Agendamento[],
  periodo: Periodo,
  faixa: { inicio: Date; fim: Date },
): PontoDia[] {
  const agora = new Date();
  const chaveHoje = toChaveDia(agora);
  const chaveMesAtual = toChaveMes(agora);

  if (periodo === "ano") {
    const mapa = new Map<string, PontoDia>();
    for (let m = 0; m < 12; m++) {
      const d = new Date(agora.getFullYear(), m, 1);
      const chave = toChaveMes(d);
      mapa.set(
        chave,
        pontoVazio(chave, labelPonto(d, "ano"), chave === chaveMesAtual),
      );
    }
    for (const a of filtrados) {
      const chave = toChaveMes(new Date(a.data_hora));
      const ponto = mapa.get(chave);
      if (ponto) acumular(ponto, a);
    }
    return Array.from(mapa.values());
  }

  const dias = diasNoIntervalo(faixa.inicio, faixa.fim);
  const mapa = new Map<string, PontoDia>();
  for (const d of dias) {
    const chave = toChaveDia(d);
    mapa.set(
      chave,
      pontoVazio(chave, labelPonto(d, periodo), chave === chaveHoje),
    );
  }
  for (const a of filtrados) {
    const chave = toChaveDia(new Date(a.data_hora));
    const ponto = mapa.get(chave);
    if (ponto) acumular(ponto, a);
  }
  return Array.from(mapa.values());
}

export function PeriodoFiltros({
  periodo,
  de,
  ate,
  onPeriodo,
  onDe,
  onAte,
  extra,
}: {
  periodo: Periodo;
  de: string;
  ate: string;
  onPeriodo: (p: Periodo) => void;
  onDe: (v: string) => void;
  onAte: (v: string) => void;
  extra?: ReactNode;
}) {
  return (
    <section className="surface animate-enter-delayed mt-8 p-5 sm:p-6">
      <p className="label">Período</p>
      <div className="mt-2 space-y-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {(
            [
              ["dia", "Hoje"],
              ["semana", "Semana"],
              ["mes", "Mês"],
              ["ano", "Ano"],
              ["personalizado", "Personalizar"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onPeriodo(id)}
              className={`min-w-0 flex-1 rounded-lg px-1.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] transition sm:flex-none sm:px-3 sm:text-xs sm:tracking-[0.1em] ${
                periodo === id
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--accent)]"
              }`}
            >
              {id === "personalizado" ? (
                <>
                  <span className="sm:hidden">Datas</span>
                  <span className="hidden sm:inline">{label}</span>
                </>
              ) : (
                label
              )}
            </button>
          ))}
        </div>
        {extra ? <div className="flex items-center gap-2">{extra}</div> : null}
      </div>

      {periodo === "personalizado" ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="dash-de" className="label">
              De
            </label>
            <input
              id="dash-de"
              type="date"
              className="input-field mt-1.5"
              value={de}
              onChange={(e) => onDe(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="dash-ate" className="label">
              Até
            </label>
            <input
              id="dash-ate"
              type="date"
              className="input-field mt-1.5"
              value={ate}
              onChange={(e) => onAte(e.target.value)}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function CardsTotais({ totais }: { totais: TotaisPeriodo }) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <CardStat
        titulo="Concluídos"
        quantidade={totais.concluido}
        valorMonetario={totais.valorConcluido}
        tom="emerald"
      />
      <CardStat
        titulo="Pendentes"
        quantidade={totais.pendente}
        valorMonetario={totais.valorPendente}
        tom="amber"
      />
      <CardStat
        titulo="Cancelados"
        quantidade={totais.cancelado}
        valorMonetario={totais.valorCancelado}
        tom="rose"
      />
      <CardStat
        titulo="Total no período"
        quantidade={totais.total}
        valorMonetario={totais.valorTotal}
        tom="ink"
      />
    </div>
  );
}

export function CardStat({
  titulo,
  quantidade,
  valorMonetario,
  tom,
  compacto,
}: {
  titulo: string;
  quantidade: number;
  valorMonetario: number;
  tom: "amber" | "emerald" | "rose" | "ink";
  compacto?: boolean;
}) {
  const tomClass =
    tom === "amber"
      ? "text-amber-300"
      : tom === "emerald"
        ? "text-emerald-400"
        : tom === "rose"
          ? "text-rose-400"
          : "text-[var(--ink)]";

  if (compacto) {
    return (
      <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)]/40 px-3 py-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
          {titulo}
        </p>
        <p className={`mt-1 font-display text-xl font-semibold ${tomClass}`}>
          {quantidade}
        </p>
        <p
          className={`mt-0.5 text-sm font-semibold tabular-nums ${tomClass}`}
        >
          {formatarPreco(valorMonetario)}
        </p>
      </div>
    );
  }

  return (
    <section className="surface animate-enter-delayed flex flex-col p-5 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
        {titulo}
      </p>
      <p
        className={`mt-4 font-display text-4xl font-semibold tracking-tight ${tomClass}`}
      >
        {quantidade}
      </p>
      <p
        className={`mt-auto pt-4 font-display text-xl font-semibold tracking-tight tabular-nums sm:text-2xl ${tomClass}`}
      >
        {formatarPreco(valorMonetario)}
      </p>
    </section>
  );
}

export function SecaoGrafico({
  pontos,
  seriesAtivas,
  periodo,
  onToggleSerie,
}: {
  pontos: PontoDia[];
  seriesAtivas: SerieGrafico[];
  periodo: Periodo;
  onToggleSerie: (id: SerieGrafico) => void;
}) {
  return (
    <section className="surface animate-enter-delayed mt-6 p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
            Valores por dia
          </h2>
          <p className="muted mt-1 text-sm">
            Marque o que deseja ver no gráfico.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {SERIES.map((s) => {
            const ativo = seriesAtivas.includes(s.id);
            return (
              <label
                key={s.id}
                className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-soft)]"
              >
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={() => onToggleSerie(s.id)}
                  className="size-4 rounded border-[var(--line)]"
                />
                <span
                  className="inline-block size-2.5 rounded-sm"
                  style={{ background: s.cor }}
                  aria-hidden
                />
                {s.label}
              </label>
            );
          })}
        </div>
      </div>

      <GraficoBarras
        pontos={pontos}
        seriesAtivas={seriesAtivas}
        periodo={periodo}
      />
    </section>
  );
}

function GraficoBarras({
  pontos,
  seriesAtivas,
  periodo,
}: {
  pontos: PontoDia[];
  seriesAtivas: SerieGrafico[];
  periodo: Periodo;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const atualRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const hoverElRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [hoverChave, setHoverChave] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ left: 0, top: 0 });
  const series = SERIES.filter((s) => seriesAtivas.includes(s.id));

  const max = useMemo(() => {
    let m = 0;
    for (const p of pontos) {
      for (const id of seriesAtivas) {
        m = Math.max(m, p[id]);
      }
    }
    return m > 0 ? m : 1;
  }, [pontos, seriesAtivas]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (periodo !== "mes" && periodo !== "ano") return;
    const alvo = atualRef.current;
    const container = scrollRef.current;
    if (!alvo || !container) return;
    const left =
      alvo.offsetLeft - container.clientWidth / 2 + alvo.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [periodo, pontos]);

  function posicionarTooltip(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    const tip = tooltipRef.current;
    const tipW = tip?.offsetWidth || 200;
    const tipH = tip?.offsetHeight || 130;
    const gap = 10;
    const margin = 8;

    let left = r.left + r.width / 2 - tipW / 2;
    left = Math.max(
      margin,
      Math.min(left, window.innerWidth - tipW - margin),
    );

    let top = r.top - tipH - gap;
    if (top < margin) {
      top = Math.min(r.bottom + gap, window.innerHeight - tipH - margin);
    }

    setTooltipPos({ left, top });
  }

  useEffect(() => {
    if (!hoverChave || !hoverElRef.current) return;
    const el = hoverElRef.current;
    const id = requestAnimationFrame(() => {
      posicionarTooltip(el);
      requestAnimationFrame(() => posicionarTooltip(el));
    });
    return () => cancelAnimationFrame(id);
  }, [hoverChave, seriesAtivas]);

  if (pontos.length === 0) {
    return (
      <p className="muted mt-8 text-center text-sm">
        Sem dados no período selecionado.
      </p>
    );
  }

  const pontoHover = hoverChave
    ? (pontos.find((p) => p.chave === hoverChave) ?? null)
    : null;

  const tooltip =
    mounted && pontoHover
      ? createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            className="pointer-events-none fixed z-[200] w-max min-w-[11.5rem] rounded-xl border border-[var(--line)] bg-[var(--paper-elevated)] p-3 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.55)]"
            style={{ left: tooltipPos.left, top: tooltipPos.top }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              {pontoHover.label}
            </p>
            <ul className="mt-2 space-y-1.5">
              {series.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-4 text-sm"
                >
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[var(--ink-soft)]">
                    <span
                      className="size-2 shrink-0 rounded-sm"
                      style={{ background: s.cor }}
                      aria-hidden
                    />
                    {s.label}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-[var(--ink)]">
                    {formatarPreco(pontoHover[s.id])}
                  </span>
                </li>
              ))}
            </ul>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="mt-6">
      <div ref={scrollRef} className="scrollbar-tema overflow-x-auto pb-2">
        <div
          className="flex h-56 items-end gap-2 px-1"
          style={{
            minWidth: `${Math.max(pontos.length * (series.length * 12 + 32), 280)}px`,
          }}
        >
          {pontos.map((p) => (
            <div
              key={p.chave}
              ref={p.atual ? atualRef : undefined}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
              onMouseEnter={(e) => {
                hoverElRef.current = e.currentTarget;
                setHoverChave(p.chave);
              }}
              onMouseLeave={() => {
                hoverElRef.current = null;
                setHoverChave(null);
              }}
            >
              <div className="flex h-44 w-full items-end justify-center gap-0.5">
                {series.map((s) => {
                  const valor = p[s.id];
                  const altura = Math.max(
                    (valor / max) * 100,
                    valor > 0 ? 4 : 0,
                  );
                  return (
                    <div
                      key={s.id}
                      className="w-full max-w-[16px] rounded-none transition"
                      style={{
                        height: `${altura}%`,
                        background: s.cor,
                        opacity: valor > 0 ? 1 : 0.15,
                      }}
                    />
                  );
                })}
              </div>
              <span
                className={`truncate text-[10px] font-medium uppercase tracking-wide ${
                  p.atual ? "text-[var(--ink)]" : "text-[var(--muted)]"
                }`}
              >
                {p.label}
              </span>
            </div>
          ))}
        </div>
      </div>
      {tooltip}
    </div>
  );
}

export function QuatroInfos({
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
