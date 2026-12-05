"use client";

import { useState } from "react";
import type { HistoricoPagamento } from "@/app/painel/actions";
import { GerarConviteAdmin } from "@/components/convites/gerar-convite-admin";
import { BarbeariasPlanos } from "@/components/dashboard/barbearias-planos";
import { SuperAdminFaturamento } from "@/components/dashboard/super-admin-faturamento";
import type { Agendamento, Barbearia } from "@/lib/types";

export type AbaDashboard = "convites" | "barbearias" | "faturamento";

type DashboardAbasProps = {
  barbearias: Barbearia[];
  agendamentos: Agendamento[];
  historicoPagamentos: HistoricoPagamento[];
  abaInicial?: AbaDashboard;
  saudacao: string;
};

export function DashboardAbas({
  barbearias,
  agendamentos,
  historicoPagamentos,
  abaInicial = "convites",
  saudacao,
}: DashboardAbasProps) {
  const [aba, setAba] = useState<AbaDashboard>(abaInicial);

  const abas: { id: AbaDashboard; label: string }[] = [
    { id: "convites", label: "Convites" },
    { id: "barbearias", label: "Barbearias" },
    { id: "faturamento", label: "Faturamento" },
  ];

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-5 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_92%,transparent)] px-5 pt-6 backdrop-blur-md sm:-mx-6 sm:px-6 sm:pt-8">
        <div className="flex items-baseline justify-between gap-3">
          <p className="eyebrow">Plataforma</p>
          <p className="truncate font-display text-lg font-semibold tracking-tight text-[var(--ink)] sm:text-xl">
            {saudacao}
          </p>
        </div>
        <div className="mt-3 flex" role="tablist" aria-label="Dashboard">
          {abas.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={aba === item.id}
              onClick={() => setAba(item.id)}
              className={`-mb-px flex-1 border-b-2 px-3 py-2.5 text-sm font-semibold transition sm:flex-none sm:px-5 ${
                aba === item.id
                  ? "border-[var(--accent)] text-[var(--ink)]"
                  : "border-transparent text-[var(--muted)] hover:text-[var(--ink-soft)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {aba === "faturamento" ? (
        <SuperAdminFaturamento
          barbearias={barbearias}
          agendamentos={agendamentos}
          historicoPagamentos={historicoPagamentos}
        />
      ) : aba === "barbearias" ? (
        <div className="mt-6 animate-enter">
          <BarbeariasPlanos barbearias={barbearias} />
        </div>
      ) : (
        <div className="mt-6 space-y-6 animate-enter">
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="surface p-6">
              <h2 className="font-display text-lg font-semibold tracking-tight">
                Barbearias
              </h2>
              <p className="mt-6 font-display text-4xl font-semibold tracking-tight">
                {barbearias.length}
              </p>
              <p className="muted mt-1 text-sm">cadastradas</p>
            </section>

            <section className="surface p-6">
              <h2 className="font-display text-lg font-semibold tracking-tight">
                Seu acesso
              </h2>
              <p className="muted mt-3 text-sm leading-relaxed">
                Super admin — visão de toda a plataforma.
              </p>
            </section>
          </div>

          <section className="surface p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Convites de admin
            </h2>
            <div className="mt-5">
              <GerarConviteAdmin />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
