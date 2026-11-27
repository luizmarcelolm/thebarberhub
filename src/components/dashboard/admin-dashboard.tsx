"use client";

import { useMemo, useState } from "react";
import {
  CardStat,
  CardsTotais,
  PeriodoFiltros,
  SecaoGrafico,
  calcularTotais,
  faixaPeriodo,
  filtrarPorFaixa,
  montarPontosGrafico,
  toInputDate,
  type Periodo,
  type SerieGrafico,
} from "@/components/dashboard/dashboard-shared";
import type { Agendamento, Usuario } from "@/lib/types";

type AdminDashboardProps = {
  agendamentos: Agendamento[];
  funcionarios: Usuario[];
  nomeAdmin: string;
};

export function AdminDashboard({
  agendamentos,
  funcionarios,
  nomeAdmin,
}: AdminDashboardProps) {
  const hoje = toInputDate(new Date());
  const [periodo, setPeriodo] = useState<Periodo>("mes");
  const [de, setDe] = useState(hoje);
  const [ate, setAte] = useState(hoje);
  const [funcionarioId, setFuncionarioId] = useState<string>("todos");
  const [seriesAtivas, setSeriesAtivas] = useState<SerieGrafico[]>([
    "concluido",
    "pendente",
    "cancelado",
  ]);

  const faixa = useMemo(
    () => faixaPeriodo(periodo, de, ate),
    [periodo, de, ate],
  );

  const noPeriodo = useMemo(
    () => filtrarPorFaixa(agendamentos, faixa.inicio, faixa.fim),
    [agendamentos, faixa],
  );

  const filtrados = useMemo(() => {
    if (funcionarioId === "todos") return noPeriodo;
    return noPeriodo.filter((a) => a.membro_id === funcionarioId);
  }, [noPeriodo, funcionarioId]);

  const totais = useMemo(() => calcularTotais(filtrados), [filtrados]);

  const pontosGrafico = useMemo(
    () => montarPontosGrafico(filtrados, periodo, faixa),
    [faixa, filtrados, periodo],
  );

  const cardsFuncionarios = useMemo(() => {
    const lista =
      funcionarioId === "todos"
        ? funcionarios
        : funcionarios.filter((f) => f.id === funcionarioId);

    return lista.map((f) => {
      const doFunc = noPeriodo.filter((a) => a.membro_id === f.id);
      return {
        funcionario: f,
        totais: calcularTotais(doFunc),
      };
    });
  }, [funcionarios, funcionarioId, noPeriodo]);

  function toggleSerie(id: SerieGrafico) {
    setSeriesAtivas((atual) => {
      if (atual.includes(id)) {
        if (atual.length === 1) return atual;
        return atual.filter((s) => s !== id);
      }
      return [...atual, id];
    });
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="animate-enter">
        <p className="eyebrow">Dashboard</p>
        <h1 className="page-title mt-2">Olá, {nomeAdmin.split(" ")[0]}</h1>
        <p className="muted mt-2 max-w-xl text-[15px] leading-relaxed">
          Faturamento da equipe no período.
        </p>
      </div>

      <PeriodoFiltros
        periodo={periodo}
        de={de}
        ate={ate}
        onPeriodo={setPeriodo}
        onDe={setDe}
        onAte={setAte}
        extra={
          <select
            id="filtro-funcionario"
            aria-label="Funcionário"
            className="input-field h-[2.05rem] w-auto min-w-[10rem] max-w-[14rem] py-0 text-xs font-semibold uppercase tracking-[0.08em]"
            value={funcionarioId}
            onChange={(e) => setFuncionarioId(e.target.value)}
          >
            <option value="todos">Todos</option>
            {funcionarios.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nome}
                {f.pausado ? " (pausado)" : ""}
              </option>
            ))}
          </select>
        }
      />

      <CardsTotais totais={totais} />

      <section className="mt-6">
        <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
          Por funcionário
        </h2>
        <p className="muted mt-1 text-sm">
          Indicadores individuais no período.
        </p>

        {cardsFuncionarios.length === 0 ? (
          <p className="muted mt-6 text-sm">
            Nenhum funcionário cadastrado ainda.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cardsFuncionarios.map(({ funcionario, totais: t }) => (
              <article
                key={funcionario.id}
                className="surface animate-enter-delayed flex flex-col p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
                      {funcionario.nome}
                    </h3>
                    {funcionario.pausado ? (
                      <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-amber-300/90">
                        Pausado
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => setFuncionarioId(funcionario.id)}
                    className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent)] hover:underline"
                  >
                    Filtrar
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <CardStat
                    compacto
                    titulo="Concluídos"
                    quantidade={t.concluido}
                    valorMonetario={t.valorConcluido}
                    tom="emerald"
                  />
                  <CardStat
                    compacto
                    titulo="Pendentes"
                    quantidade={t.pendente}
                    valorMonetario={t.valorPendente}
                    tom="amber"
                  />
                  <CardStat
                    compacto
                    titulo="Cancelados"
                    quantidade={t.cancelado}
                    valorMonetario={t.valorCancelado}
                    tom="rose"
                  />
                  <CardStat
                    compacto
                    titulo="Total"
                    quantidade={t.total}
                    valorMonetario={t.valorTotal}
                    tom="ink"
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <SecaoGrafico
        pontos={pontosGrafico}
        seriesAtivas={seriesAtivas}
        periodo={periodo}
        onToggleSerie={toggleSerie}
      />
    </main>
  );
}
