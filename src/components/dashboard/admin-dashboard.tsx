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

  const faixa = useMemo(
    () => faixaPeriodo(periodo, de, ate),
    [periodo, de, ate],
  );

  const noPeriodo = useMemo(
    () => filtrarPorFaixa(agendamentos, faixa.inicio, faixa.fim),
    [agendamentos, faixa],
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

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-10 sm:px-8 sm:pb-12">
      <div className="sticky top-0 z-10 -mx-5 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_92%,transparent)] px-5 py-4 backdrop-blur-md sm:-mx-8 sm:px-8 sm:py-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="eyebrow">Dashboard</p>
          <p className="truncate font-display text-lg font-semibold tracking-tight text-[var(--ink)] sm:text-xl">
            Olá, {nomeAdmin.split(" ")[0]}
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
          <ul className="mt-4 flex flex-col gap-3">
            {cardsFuncionarios.map(({ funcionario, totais: t }) => (
              <li
                key={funcionario.id}
                className="surface animate-enter-delayed p-4"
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
                <QuatroInfos totais={t} tamanho="compacto" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
