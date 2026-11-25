"use client";

import { useState } from "react";
import { MENSAGEM_PAGAMENTO, type StatusPagamento } from "@/lib/pagamento";

type PagamentoBellProps = {
  status: StatusPagamento;
};

export function PagamentoBell({ status }: PagamentoBellProps) {
  const [aberto, setAberto] = useState(false);

  if (status !== "alerta" && status !== "bloqueado") return null;

  const mensagem =
    status === "alerta"
      ? MENSAGEM_PAGAMENTO.alerta
      : MENSAGEM_PAGAMENTO.bloqueado;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[var(--ink)] transition hover:bg-black/5"
        aria-label="Alerta de pagamento"
        aria-expanded={aberto}
      >
        <IconBell />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--danger)]" />
      </button>

      {aberto ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default"
            aria-label="Fechar alerta"
            onClick={() => setAberto(false)}
          />
          <div className="absolute right-0 z-50 mt-2 w-72 rounded-lg border border-[var(--line)] bg-[var(--paper-elevated)] p-4 shadow-lg animate-enter">
            <p className="text-sm font-semibold text-[var(--ink)]">
              Pagamento do plano
            </p>
            <p className="muted mt-2 text-sm leading-relaxed">{mensagem}</p>
          </div>
        </>
      ) : null}
    </div>
  );
}

function IconBell() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10 21a2 2 0 0 0 4 0" />
    </svg>
  );
}
