"use client";

import { useRef, useState } from "react";
import {
  FUNDO_NENHUM,
  FUNDOS_PAINEL,
  cssFundoPainel,
  fundoPainelEhCustom,
  isFundoPainelNenhum,
  isFundoPainelPresetId,
  type FundoPainelPresetId,
} from "@/lib/fundos-painel";

type FundoPainelPickerProps = {
  value: string;
  onChange: (valor: string) => void;
  onFileChange: (file: File | null) => void;
  /** Se definido: sem upload de imagem; mostra botão para voltar a este fundo. */
  fundoPadrao?: string;
};

function aplicarPreview(valor: string) {
  document.documentElement.style.setProperty(
    "--painel-fundo",
    cssFundoPainel(valor),
  );
}

/** 9 fundos prontos + botões de sem fundo / alterar imagem. */
export function FundoPainelPicker({
  value,
  onChange,
  onFileChange,
  fundoPadrao,
}: FundoPainelPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [customPreview, setCustomPreview] = useState<string | null>(() =>
    fundoPainelEhCustom(value) ? value : null,
  );

  const selecionado = value;
  const semFundo = isFundoPainelNenhum(selecionado);

  function escolherNenhum() {
    onFileChange(null);
    onChange(FUNDO_NENHUM);
    aplicarPreview(FUNDO_NENHUM);
  }

  function escolherPreset(id: FundoPainelPresetId) {
    onFileChange(null);
    onChange(id);
    aplicarPreview(id);
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const url = URL.createObjectURL(file);
    setCustomPreview((atual) => {
      if (atual?.startsWith("blob:")) URL.revokeObjectURL(atual);
      return url;
    });
    onFileChange(file);
    onChange(url);
    aplicarPreview(url);
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {FUNDOS_PAINEL.map((fundo) => {
          const ativo = selecionado === fundo.id;
          return (
            <button
              key={fundo.id}
              type="button"
              onClick={() => escolherPreset(fundo.id)}
              aria-pressed={ativo}
              className={`group relative overflow-hidden rounded-xl border-2 text-left transition ${
                ativo
                  ? "border-[var(--accent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
                  : "border-[var(--line)] hover:border-[var(--ink-soft)]"
              }`}
            >
              {ativo ? (
                <span
                  className="absolute right-2 top-2 z-10 inline-flex size-7 items-center justify-center rounded-full text-[var(--on-accent)] shadow"
                  style={{ background: "var(--accent)" }}
                  aria-hidden
                >
                  <CheckIcon />
                </span>
              ) : null}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={fundo.src}
                alt=""
                className="aspect-[4/3] w-full object-cover transition group-hover:scale-[1.02]"
              />
              <span
                className={`block px-2.5 py-2 text-xs font-medium ${
                  ativo
                    ? "bg-[color-mix(in_srgb,var(--accent)_16%,var(--paper-elevated))] text-[var(--ink)]"
                    : "bg-[var(--paper-elevated)] text-[var(--ink-soft)]"
                }`}
              >
                {fundo.nome}
                {ativo ? " · Selecionado" : ""}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-3 border-t border-[var(--line)] pt-4 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={escolherNenhum}
          className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
            semFundo
              ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[var(--ink)]"
              : "border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--ink-soft)] hover:text-[var(--ink)]"
          }`}
        >
          Sem imagem de fundo
        </button>
        {fundoPadrao ? (
          <button
            type="button"
            onClick={() => {
              onFileChange(null);
              onChange(fundoPadrao);
              aplicarPreview(fundoPadrao);
            }}
            aria-pressed={selecionado === fundoPadrao}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
              selecionado === fundoPadrao
                ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[var(--ink)]"
                : "border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            Fundo padrão
          </button>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="btn-ghost text-sm"
          >
            Adicionar imagem de fundo
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          onChange={onFile}
          className="hidden"
        />
        {!fundoPadrao &&
        (customPreview ||
          (fundoPainelEhCustom(selecionado) &&
            !isFundoPainelPresetId(selecionado))) ? (
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={customPreview ?? selecionado}
              alt=""
              className="size-10 rounded-lg object-cover ring-1 ring-[var(--line)]"
            />
            <span className="text-xs text-[var(--muted)]">Sua imagem</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
