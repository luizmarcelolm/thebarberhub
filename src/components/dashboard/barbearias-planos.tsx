"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { selecionarBarbeariaPainel } from "@/app/painel/barbearia-contexto-actions";
import { PlanoBarbearias } from "@/components/pagamento/plano-barbearias";
import { statusPagamento } from "@/lib/pagamento";
import type { Barbearia } from "@/lib/types";

export function BarbeariasPlanos({ barbearias }: { barbearias: Barbearia[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busca, setBusca] = useState("");
  const [selecionadaId, setSelecionadaId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return barbearias;
    return barbearias.filter((b) => b.nome.toLowerCase().includes(q));
  }, [barbearias, busca]);

  const contagem = useMemo(() => {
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

  function gerenciar(id: string) {
    setErro(null);
    start(async () => {
      const res = await selecionarBarbeariaPainel(id);
      if (!res.ok) {
        setErro(res.error ?? "Não foi possível abrir a barbearia.");
        return;
      }
      router.push("/painel/home");
    });
  }

  if (selecionadaId) {
    return (
      <div className="space-y-5">
        <div className="surface flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="muted text-sm">
            Ver e editar equipe, agenda, serviços e tema desta barbearia.
          </p>
          <button
            type="button"
            className="btn-primary"
            disabled={pending}
            onClick={() => gerenciar(selecionadaId)}
          >
            {pending ? "Abrindo…" : "Gerenciar barbearia"}
          </button>
        </div>
        {erro ? <p className="text-sm text-[var(--danger)]">{erro}</p> : null}
        <PlanoBarbearias
          barbearias={barbearias}
          selecionadaId={selecionadaId}
          onSelecionar={setSelecionadaId}
        />
      </div>
    );
  }

  return (
    <section className="surface p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Planos das barbearias
        </h2>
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

      <div className="mt-5 grid grid-cols-3 gap-3">
        <ResumoStatus titulo="Ok" valor={contagem.ok} cor="text-emerald-400" />
        <ResumoStatus
          titulo="Vencido"
          valor={contagem.vencido}
          cor="text-amber-300"
        />
        <ResumoStatus
          titulo="Pausado"
          valor={contagem.pausado}
          cor="text-rose-400"
        />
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
            selecionadaId={null}
            onSelecionar={setSelecionadaId}
          />
        )}
      </div>
    </section>
  );
}

function ResumoStatus({
  titulo,
  valor,
  cor,
}: {
  titulo: string;
  valor: number;
  cor: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)]/40 px-3 py-3 sm:px-4">
      <p
        className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${cor}`}
      >
        {titulo}
      </p>
      <p
        className={`mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl ${cor}`}
      >
        {valor}
      </p>
    </div>
  );
}
