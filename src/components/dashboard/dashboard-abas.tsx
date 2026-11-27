"use client";

import { useMemo, useState } from "react";
import type { HistoricoPagamento } from "@/app/painel/actions";
import { GerarConviteAdmin } from "@/components/convites/gerar-convite-admin";
import { SuperAdminFaturamento } from "@/components/dashboard/super-admin-faturamento";
import { PlanoBarbearias } from "@/components/pagamento/plano-barbearias";
import { statusPagamento } from "@/lib/pagamento";
import type { Agendamento, Barbearia } from "@/lib/types";

type Aba = "convites" | "barbearias" | "faturamento";

type DashboardAbasProps = {
  barbearias: Barbearia[];
  agendamentos?: Agendamento[];
  historicoPagamentos?: HistoricoPagamento[];
};

export function DashboardAbas({
  barbearias,
  agendamentos = [],
  historicoPagamentos = [],
}: DashboardAbasProps) {
  const [aba, setAba] = useState<Aba>("convites");
  const [busca, setBusca] = useState("");
  const [selecionadaId, setSelecionadaId] = useState<string | null>(null);

  const detalheAberto = selecionadaId != null;

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return barbearias;
    return barbearias.filter((b) => b.nome.toLowerCase().includes(q));
  }, [barbearias, busca]);

  const listaPlano = useMemo(() => {
    if (!selecionadaId) return filtradas;
    const naLista = filtradas.some((b) => b.id === selecionadaId);
    if (naLista) return filtradas;
    const selecionada = barbearias.find((b) => b.id === selecionadaId);
    return selecionada ? [selecionada, ...filtradas] : filtradas;
  }, [barbearias, filtradas, selecionadaId]);

  const contagemStatus = useMemo(() => {
    let ok = 0;
    let vencido = 0;
    let pausado = 0;
    for (const b of barbearias) {
      const s = statusPagamento(b.pago_ate);
      if (s === "ok") ok += 1;
      else if (s === "alerta") vencido += 1;
      else pausado += 1;
    }
    return { ok, vencido, pausado };
  }, [barbearias]);

  return (
    <div className="mt-8">
      <div
        className="flex gap-1 border-b border-[var(--line)]"
        role="tablist"
        aria-label="Dashboard"
      >
        <TabButton
          ativo={aba === "convites"}
          onClick={() => setAba("convites")}
        >
          Convites
        </TabButton>
        <TabButton
          ativo={aba === "barbearias"}
          onClick={() => setAba("barbearias")}
        >
          Barbearias
        </TabButton>
        <TabButton
          ativo={aba === "faturamento"}
          onClick={() => setAba("faturamento")}
        >
          Faturamento
        </TabButton>
      </div>

      {aba === "faturamento" ? (
        <SuperAdminFaturamento
          barbearias={barbearias}
          agendamentos={agendamentos}
          historicoPagamentos={historicoPagamentos}
        />
      ) : aba === "convites" ? (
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
      ) : (
        <div className="mt-6 space-y-6 animate-enter">
          {!detalheAberto ? (
            <section className="surface p-6">
              <h2 className="font-display text-lg font-semibold tracking-tight">
                Status dos planos
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)]/40 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-400">
                    Ok
                  </p>
                  <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-emerald-400">
                    {contagemStatus.ok}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)]/40 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-300">
                    Vencido
                  </p>
                  <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-amber-300">
                    {contagemStatus.vencido}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)]/40 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-rose-400">
                    Pausado
                  </p>
                  <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-rose-400">
                    {contagemStatus.pausado}
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          {detalheAberto ? (
            <PlanoBarbearias
              barbearias={listaPlano}
              selecionadaId={selecionadaId}
              onSelecionar={setSelecionadaId}
            />
          ) : (
            <section className="surface p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight">
                    Plano das barbearias
                  </h2>
                </div>
                <div className="w-full sm:max-w-xs">
                  <label htmlFor="busca-barbearia" className="sr-only">
                    Pesquisar barbearia
                  </label>
                  <input
                    id="busca-barbearia"
                    type="search"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Pesquisar por nome…"
                    className="input-field w-full"
                  />
                </div>
              </div>

              <div className="mt-5">
                {filtradas.length === 0 ? (
                  <p className="muted py-6 text-sm">
                    {barbearias.length === 0
                      ? "Nenhuma barbearia cadastrada ainda."
                      : "Nenhuma barbearia encontrada com esse nome."}
                  </p>
                ) : (
                  <PlanoBarbearias
                    barbearias={filtradas}
                    selecionadaId={selecionadaId}
                    onSelecionar={setSelecionadaId}
                  />
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function TabButton({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={ativo}
      onClick={onClick}
      className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
        ativo
          ? "border-[var(--accent)] text-[var(--ink)]"
          : "border-transparent text-[var(--muted)] hover:text-[var(--ink-soft)]"
      }`}
    >
      {children}
    </button>
  );
}
