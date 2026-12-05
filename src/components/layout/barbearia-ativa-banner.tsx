"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { selecionarBarbeariaPainel } from "@/app/painel/barbearia-contexto-actions";

/** Faixa mostrada ao super admin enquanto opera uma barbearia específica. */
export function BarbeariaAtivaBanner({ nome }: { nome: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function sair() {
    start(async () => {
      const res = await selecionarBarbeariaPainel("");
      if (res.ok) router.push("/painel/barbearias");
    });
  }

  return (
    <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_92%,transparent)] px-4 py-2 backdrop-blur-md">
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
          Gerenciando barbearia
        </p>
        <p className="truncate text-sm font-semibold text-[var(--ink)]">
          {nome}
        </p>
      </div>
      <button
        type="button"
        onClick={sair}
        disabled={pending}
        className="shrink-0 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-soft)] transition hover:border-[var(--accent)] hover:text-[var(--ink)] disabled:opacity-60"
      >
        {pending ? "Saindo…" : "Voltar à plataforma"}
      </button>
    </div>
  );
}
