"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MENSAGEM_PAGAMENTO, type StatusPagamento } from "@/lib/pagamento";

type PagamentoBellProps = {
  status: StatusPagamento;
};

export function PagamentoBell({ status }: PagamentoBellProps) {
  const [aberto, setAberto] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const ativo = status === "alerta" || status === "bloqueado";
  const mensagem =
    status === "alerta"
      ? MENSAGEM_PAGAMENTO.alerta
      : MENSAGEM_PAGAMENTO.bloqueado;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!ativo || !aberto || !btnRef.current) return;

    function posicionar() {
      const btn = btnRef.current;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const panelW = panelRef.current?.offsetWidth || 288;
      const panelH = panelRef.current?.offsetHeight || 160;
      const gap = 8;
      const margin = 8;

      let left = r.right - panelW;
      left = Math.max(
        margin,
        Math.min(left, window.innerWidth - panelW - margin),
      );

      // Preferir abrir para cima (sininho fica no rodapé do menu)
      let top = r.top - panelH - gap;
      if (top < margin) {
        top = Math.min(r.bottom + gap, window.innerHeight - panelH - margin);
      }

      setPos({ top, left });
    }

    posicionar();
    const id = requestAnimationFrame(posicionar);
    window.addEventListener("resize", posicionar);
    window.addEventListener("scroll", posicionar, true);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", posicionar);
      window.removeEventListener("scroll", posicionar, true);
    };
  }, [ativo, aberto]);

  if (!ativo) return null;

  const painel =
    mounted && aberto
      ? createPortal(
          <>
            <button
              type="button"
              className="fixed inset-0 z-[180] cursor-default"
              aria-label="Fechar alerta"
              onClick={() => setAberto(false)}
            />
            <div
              ref={panelRef}
              role="dialog"
              aria-label="Alerta de pagamento"
              className="fixed z-[190] w-72 rounded-lg border border-[var(--line)] bg-[var(--paper-elevated)] p-4 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.55)] animate-enter"
              style={{ top: pos.top, left: pos.left }}
            >
              <p className="text-sm font-semibold text-[var(--ink)]">
                Pagamento do plano
              </p>
              <p className="muted mt-2 text-sm leading-relaxed">{mensagem}</p>
            </div>
          </>,
          document.body,
        )
      : null;

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[var(--ink)] transition hover:bg-black/5"
        aria-label="Alerta de pagamento"
        aria-expanded={aberto}
      >
        <IconBell />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--danger)]" />
      </button>
      {painel}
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
