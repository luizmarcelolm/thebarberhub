"use client";

import { useMemo, useState } from "react";
import { GerarConviteAdmin } from "@/components/convites/gerar-convite-admin";
import { ListaConvites } from "@/components/convites/lista-convites";
import { PlanoBarbearias } from "@/components/pagamento/plano-barbearias";
import type { Convite } from "@/lib/convites";
import type { Barbearia } from "@/lib/types";

type Aba = "barbearias" | "faturamento";

type DashboardAbasProps = {
  barbearias: Barbearia[];
  convites: Convite[];
};

export function DashboardAbas({ barbearias, convites }: DashboardAbasProps) {
  const [aba, setAba] = useState<Aba>("barbearias");
  const [busca, setBusca] = useState("");

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return barbearias;
    return barbearias.filter((b) => b.nome.toLowerCase().includes(q));
  }, [barbearias, busca]);

  return (
    <div className="mt-8">
      <div
        className="flex gap-1 border-b border-[var(--line)]"
        role="tablist"
        aria-label="Dashboard"
      >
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

      {aba === "barbearias" ? (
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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold tracking-tight">
                  Plano das barbearias
                </h2>
                <p className="muted mt-1 text-sm leading-relaxed">
                  Atualize `pago_ate` para liberar ou estender o acesso.
                </p>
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

            <div className="mt-5 max-h-[22rem] overflow-y-auto overscroll-contain pr-1 scrollbar-tema">
              {filtradas.length === 0 ? (
                <p className="muted py-6 text-sm">
                  {barbearias.length === 0
                    ? "Nenhuma barbearia cadastrada ainda."
                    : "Nenhuma barbearia encontrada com esse nome."}
                </p>
              ) : (
                <PlanoBarbearias barbearias={filtradas} />
              )}
            </div>
          </section>

          <section className="surface p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Convites de admin
            </h2>
            <div className="mt-5 grid gap-8 lg:grid-cols-2">
              <GerarConviteAdmin />
              <div>
                <h3 className="text-sm font-semibold">Convites ativos</h3>
                <div className="mt-3">
                  <ListaConvites convites={convites} />
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div className="mt-6 animate-enter">
          <section className="surface p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Faturamento
            </h2>
            <p className="muted mt-3 max-w-lg text-sm leading-relaxed">
              Em breve: visão de receitas e planos da plataforma.
            </p>
          </section>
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
