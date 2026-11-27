"use client";

import { useMemo, useState } from "react";
import {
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
import type { Agendamento } from "@/lib/types";

type FuncionarioDashboardProps = {
  agendamentos: Agendamento[];
  nome: string;
};

export function FuncionarioDashboard({
  agendamentos,
  nome,
}: FuncionarioDashboardProps) {
  const hoje = toInputDate(new Date());
  const [periodo, setPeriodo] = useState<Periodo>("mes");
  const [de, setDe] = useState(hoje);
  const [ate, setAte] = useState(hoje);
  const [seriesAtivas, setSeriesAtivas] = useState<SerieGrafico[]>([
    "concluido",
    "pendente",
    "cancelado",
  ]);

  const faixa = useMemo(
    () => faixaPeriodo(periodo, de, ate),
    [periodo, de, ate],
  );

  const filtrados = useMemo(
    () => filtrarPorFaixa(agendamentos, faixa.inicio, faixa.fim),
    [agendamentos, faixa],
  );

  const totais = useMemo(() => calcularTotais(filtrados), [filtrados]);

  const pontosGrafico = useMemo(
    () => montarPontosGrafico(filtrados, periodo, faixa),
    [faixa, filtrados, periodo],
  );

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
    <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="animate-enter">
        <p className="eyebrow">Dashboard</p>
        <h1 className="page-title mt-2">Olá, {nome.split(" ")[0]}</h1>
        <p className="muted mt-2 max-w-xl text-[15px] leading-relaxed">
          Resumo dos seus atendimentos no período.
        </p>
      </div>

      <PeriodoFiltros
        periodo={periodo}
        de={de}
        ate={ate}
        onPeriodo={setPeriodo}
        onDe={setDe}
        onAte={setAte}
      />

      <CardsTotais totais={totais} />

      <SecaoGrafico
        pontos={pontosGrafico}
        seriesAtivas={seriesAtivas}
        periodo={periodo}
        onToggleSerie={toggleSerie}
      />
    </main>
  );
}
