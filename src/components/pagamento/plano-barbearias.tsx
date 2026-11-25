"use client";

import { useState, useTransition } from "react";
import { atualizarPagoAte } from "@/app/painel/actions";
import { statusPagamento } from "@/lib/pagamento";
import type { Barbearia } from "@/lib/types";

type PlanoBarbeariasProps = {
  barbearias: Barbearia[];
};

export function PlanoBarbearias({ barbearias }: PlanoBarbeariasProps) {
  if (barbearias.length === 0) {
    return (
      <p className="muted text-sm">Nenhuma barbearia cadastrada ainda.</p>
    );
  }

  return (
    <ul className="divide-y divide-[var(--line)]">
      {barbearias.map((b) => (
        <PlanoLinha key={b.id} barbearia={b} />
      ))}
    </ul>
  );
}

function PlanoLinha({ barbearia }: { barbearia: Barbearia }) {
  const [pending, startTransition] = useTransition();
  const [pagoAte, setPagoAte] = useState(barbearia.pago_ate ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const status = statusPagamento(pagoAte || null);

  function salvar() {
    setMsg(null);
    startTransition(async () => {
      const result = await atualizarPagoAte(barbearia.id, pagoAte);
      setMsg(result.error ?? "Salvo.");
    });
  }

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="truncate font-medium text-[var(--ink)]">{barbearia.nome}</p>
        <p className="muted text-xs capitalize">
          status: {status}
          {barbearia.pago_ate ? ` · atual ${barbearia.pago_ate}` : ""}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <label className="label" htmlFor={`pago-${barbearia.id}`}>
            Pago até
          </label>
          <input
            id={`pago-${barbearia.id}`}
            type="date"
            className="input-field"
            value={pagoAte}
            onChange={(e) => setPagoAte(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="btn-primary"
          disabled={pending || !pagoAte}
          onClick={salvar}
        >
          {pending ? "…" : "Salvar"}
        </button>
      </div>
      {msg ? <p className="w-full text-xs text-[var(--muted)]">{msg}</p> : null}
    </li>
  );
}
