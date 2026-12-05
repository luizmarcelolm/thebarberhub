"use client";

import { useMemo, useState } from "react";
import {
  PeriodoFiltros,
  QuatroInfos,
  calcularTotais,
  faixaPeriodo,
  filtrarPorFaixa,
  toInputDate,
  type Periodo,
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

  const faixa = useMemo(
    () => faixaPeriodo(periodo, de, ate),
    [periodo, de, ate],
  );

  const filtrados = useMemo(
    () => filtrarPorFaixa(agendamentos, faixa.inicio, faixa.fim),
    [agendamentos, faixa],
  );

  const totais = useMemo(() => calcularTotais(filtrados), [filtrados]);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-10 sm:px-8 sm:pb-12">
      <div className="sticky top-0 z-10 -mx-5 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_92%,transparent)] px-5 py-4 backdrop-blur-md sm:-mx-8 sm:px-8 sm:py-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="eyebrow">Dashboard</p>
          <p className="truncate font-display text-lg font-semibold tracking-tight text-[var(--ink)] sm:text-xl">
            Olá, {nome.split(" ")[0]}
          </p>
        </div>
      </div>

      <PeriodoFiltros
        periodo={periodo}
        de={de}
        ate={ate}
        onPeriodo={setPeriodo}
        onDe={setDe}
        onAte={setAte}
      />

      <section className="surface mt-6 p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
          Seus atendimentos no período
        </p>
        <QuatroInfos totais={totais} tamanho="grande" />
      </section>
    </main>
  );
}
