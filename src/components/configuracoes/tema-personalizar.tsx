"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  CAMPOS_COR_PERSONALIZADA,
  isHexColor,
  PALETA_CORES_LIVRE,
  type TemaCoresCustom,
} from "@/lib/temas-marca";

type TemaPersonalizarProps = {
  value: TemaCoresCustom;
  onChange: (cores: TemaCoresCustom) => void;
};

type CampoKey = keyof TemaCoresCustom;

export function TemaPersonalizar({ value, onChange }: TemaPersonalizarProps) {
  const [aberto, setAberto] = useState<CampoKey | null>(null);
  const campoAberto = CAMPOS_COR_PERSONALIZADA.find((c) => c.key === aberto);

  return (
    <>
      <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--line)_55%,transparent)] bg-[color-mix(in_srgb,var(--paper-elevated)_40%,transparent)] backdrop-blur-md">
        {CAMPOS_COR_PERSONALIZADA.map((campo, index) => {
          const cor = value[campo.key];
          return (
            <button
              key={campo.key}
              type="button"
              onClick={() => setAberto(campo.key)}
              className={`flex w-full items-center gap-4 px-4 py-3.5 text-left transition hover:bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] ${
                index > 0 ? "border-t border-[var(--line)]" : ""
              }`}
            >
              <span
                className="size-10 shrink-0 rounded-full border border-black/10 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]"
                style={{ background: cor }}
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--ink)]">
                  {campo.label}
                </span>
                <span className="mt-0.5 block text-xs text-[var(--muted)]">
                  {campo.ajuda}
                </span>
              </span>
              <ChevronRight />
            </button>
          );
        })}
      </div>

      {campoAberto ? (
        <CorPopup
          titulo={campoAberto.label}
          selecionada={value[campoAberto.key]}
          onClose={() => setAberto(null)}
          onSelect={(cor) => {
            onChange({ ...value, [campoAberto.key]: cor });
            setAberto(null);
          }}
        />
      ) : null}
    </>
  );
}

function CorPopup({
  titulo,
  selecionada,
  onSelect,
  onClose,
}: {
  titulo: string;
  selecionada: string;
  onSelect: (cor: string) => void;
  onClose: () => void;
}) {
  const tituloId = useId();
  const painelRef = useRef<HTMLDivElement>(null);
  const [rascunho, setRascunho] = useState(normalizarHex(selecionada));
  const [hexTexto, setHexTexto] = useState(normalizarHex(selecionada));
  const valido = isHexColor(rascunho);
  const atual = rascunho.toLowerCase();

  const paleta = PALETA_CORES_LIVRE.some((c) => c.toLowerCase() === atual)
    ? PALETA_CORES_LIVRE
    : [rascunho, ...PALETA_CORES_LIVRE];

  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKey);
    painelRef.current?.focus();

    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  function aplicarHex(valor: string) {
    const hex = normalizarHex(valor);
    setHexTexto(hex);
    if (isHexColor(hex)) setRascunho(hex);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Fechar"
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        ref={painelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        tabIndex={-1}
        className="animate-enter relative z-10 max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-3xl border border-[var(--line)] bg-[var(--paper-elevated)] p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.55)] outline-none"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Sua cor</p>
            <h2 id={tituloId} className="page-title mt-1 text-2xl">
              {titulo}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink-soft)] transition hover:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] hover:text-[var(--ink)]"
            aria-label="Fechar"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mb-5">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Paleta
          </p>
          <div className="grid grid-cols-6 gap-2.5">
            {paleta.map((cor) => {
              const ativo = cor.toLowerCase() === atual;
              return (
                <button
                  key={cor}
                  type="button"
                  title={cor}
                  aria-label={cor}
                  aria-pressed={ativo}
                  onClick={() => {
                    const hex = normalizarHex(cor);
                    setRascunho(hex);
                    setHexTexto(hex);
                  }}
                  className={`aspect-square rounded-xl border transition ${
                    ativo
                      ? "scale-[1.04] border-[var(--ink)] ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--paper-elevated)]"
                      : "border-black/15 hover:scale-[1.03] hover:border-[var(--ink-soft)]"
                  }`}
                  style={{ background: cor }}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-3">
          <label className="relative size-14 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 border-[var(--line)] shadow-inner ring-1 ring-black/10">
            <span
              className="absolute inset-0"
              style={{ background: valido ? rascunho : selecionada }}
            />
            <input
              type="color"
              value={valido ? rascunho : selecionada}
              onChange={(e) => {
                const hex = normalizarHex(e.target.value);
                setRascunho(hex);
                setHexTexto(hex);
              }}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              aria-label={`Escolher qualquer cor para ${titulo}`}
            />
          </label>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--ink)]">
              Outra cor
            </p>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Toque no quadrado para abrir o seletor livre.
            </p>
            <input
              type="text"
              value={hexTexto}
              onChange={(e) => aplicarHex(e.target.value)}
              spellCheck={false}
              className="input-field mt-2 font-mono text-sm uppercase"
              placeholder="#000000"
              maxLength={7}
              aria-label="Código da cor"
            />
          </div>
        </div>

        <button
          type="button"
          className="btn-primary mt-5 w-full"
          disabled={!valido}
          onClick={() => onSelect(rascunho)}
        >
          Usar esta cor
        </button>
      </div>
    </div>
  );
}

function normalizarHex(valor: string) {
  const limpo = valor.trim();
  if (!limpo) return "#";
  return limpo.startsWith("#") ? limpo : `#${limpo}`;
}

function ChevronRight() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0 text-[var(--muted)]"
      aria-hidden
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
      aria-hidden
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
