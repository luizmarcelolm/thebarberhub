"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { selecionarBarbeariaPainel } from "@/app/painel/barbearia-contexto-actions";

export type OpcaoBarbearia = {
  id: string;
  nome: string;
};

type SeletorBarbeariaProps = {
  barbearias: OpcaoBarbearia[];
  selecionadaId: string | null;
  recolhido?: boolean;
};

export function SeletorBarbearia({
  barbearias,
  selecionadaId,
  recolhido = false,
}: SeletorBarbeariaProps) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [valor, setValor] = useState(selecionadaId ?? "");

  useEffect(() => {
    setValor(selecionadaId ?? "");
  }, [selecionadaId]);

  function onChange(next: string) {
    setValor(next);
    start(async () => {
      const res = await selecionarBarbeariaPainel(next);
      if (res.ok) router.refresh();
    });
  }

  if (recolhido) {
    const nome =
      barbearias.find((b) => b.id === valor)?.nome ?? "Barbearia";
    return (
      <div className="hidden w-full justify-center px-2 pb-2 md:flex" title={nome}>
        <span className="flex size-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-soft)]">
          {nome.slice(0, 2).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <div className="px-3 pb-3">
      <select
        id="seletor-barbearia"
        aria-label="Selecionar barbearia"
        value={valor}
        disabled={pending || barbearias.length === 0}
        onChange={(e) => onChange(e.target.value)}
        className="input-field w-full text-sm"
      >
        <option value="">
          {barbearias.length === 0 ? "Nenhuma cadastrada" : "Selecione…"}
        </option>
        {barbearias.map((b) => (
          <option key={b.id} value={b.id}>
            {b.nome}
          </option>
        ))}
      </select>
    </div>
  );
}
