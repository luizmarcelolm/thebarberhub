"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { createPortal } from "react-dom";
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
  const [aberto, setAberto] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setValor(selecionadaId ?? "");
  }, [selecionadaId]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!recolhido) setAberto(false);
  }, [recolhido]);

  useEffect(() => {
    if (!aberto || !btnRef.current) return;

    function posicionar() {
      const btn = btnRef.current;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const menuW = menuRef.current?.offsetWidth || 220;
      const menuH = menuRef.current?.offsetHeight || 240;
      const gap = 8;
      const margin = 8;

      let left = r.right + gap;
      if (left + menuW > window.innerWidth - margin) {
        left = Math.max(margin, r.left - menuW - gap);
      }

      let top = r.top;
      if (top + menuH > window.innerHeight - margin) {
        top = Math.max(margin, window.innerHeight - menuH - margin);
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
  }, [aberto]);

  function onChange(next: string) {
    setValor(next);
    setAberto(false);
    start(async () => {
      const res = await selecionarBarbeariaPainel(next);
      if (res.ok) router.refresh();
    });
  }

  const nome =
    barbearias.find((b) => b.id === valor)?.nome ?? "Barbearia";
  const iniciais = nome.slice(0, 2).toUpperCase();

  if (recolhido) {
    const menu =
      mounted && aberto
        ? createPortal(
            <>
              <button
                type="button"
                className="fixed inset-0 z-[180] cursor-default"
                aria-label="Fechar seletor"
                onClick={() => setAberto(false)}
              />
              <div
                ref={menuRef}
                role="listbox"
                aria-label="Selecionar barbearia"
                className="fixed z-[190] max-h-72 w-56 overflow-y-auto rounded-xl border border-[var(--line)] bg-[var(--paper-elevated)] p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.55)]"
                style={{ top: pos.top, left: pos.left }}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={!valor}
                  disabled={pending}
                  onClick={() => onChange("")}
                  className={`flex w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                    !valor
                      ? "bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--ink)]"
                      : "text-[var(--ink-soft)] hover:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] hover:text-[var(--ink)]"
                  }`}
                >
                  Selecione…
                </button>
                {barbearias.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-[var(--muted)]">
                    Nenhuma cadastrada
                  </p>
                ) : (
                  barbearias.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      role="option"
                      aria-selected={valor === b.id}
                      disabled={pending}
                      onClick={() => onChange(b.id)}
                      className={`flex w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                        valor === b.id
                          ? "bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] font-semibold text-[var(--ink)]"
                          : "text-[var(--ink-soft)] hover:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {b.nome}
                    </button>
                  ))
                )}
              </div>
            </>,
            document.body,
          )
        : null;

    return (
      <div className="relative hidden w-full justify-center px-2 pb-2 md:flex">
        <button
          ref={btnRef}
          type="button"
          title={nome}
          aria-label={`Barbearia: ${nome}. Abrir seletor`}
          aria-expanded={aberto}
          aria-haspopup="listbox"
          disabled={pending || barbearias.length === 0}
          onClick={() => setAberto((v) => !v)}
          className={`flex size-11 items-center justify-center rounded-xl border text-[11px] font-semibold uppercase tracking-wide transition ${
            aberto || valor
              ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[var(--ink)]"
              : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink-soft)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
          }`}
        >
          {barbearias.length === 0 ? "—" : iniciais}
        </button>
        {menu}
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
