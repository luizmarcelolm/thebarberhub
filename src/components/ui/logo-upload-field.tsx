"use client";

import { useEffect, useState } from "react";

type LogoUploadFieldProps = {
  label: string;
  optional?: boolean;
  value: File | null;
  onChange: (file: File | null) => void;
  atualUrl?: string | null;
};

const TAMANHO_MIN = 320;
const TAMANHO_MAX = 1600;
const TAMANHO_PADRAO = 900;

async function redimensionarLogo(
  file: File,
  maxLado: number,
): Promise<{ file: File; previewUrl: string }> {
  const bitmap = await createImageBitmap(file);
  const maior = Math.max(bitmap.width, bitmap.height);
  const escala = maior > maxLado ? maxLado / maior : 1;
  const width = Math.max(1, Math.round(bitmap.width * escala));
  const height = Math.max(1, Math.round(bitmap.height * escala));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const preferPng =
    file.type.includes("png") ||
    file.type.includes("webp") ||
    file.name.toLowerCase().endsWith(".png");

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Falha ao gerar imagem"))),
      preferPng ? "image/png" : "image/jpeg",
      preferPng ? undefined : 0.92,
    );
  });

  const nome = preferPng
    ? file.name.replace(/\.\w+$/, "") + ".png"
    : file.name.replace(/\.\w+$/, "") + ".jpg";

  const saida = new File([blob], nome, {
    type: preferPng ? "image/png" : "image/jpeg",
  });

  return { file: saida, previewUrl: URL.createObjectURL(saida) };
}

/** Upload de logo com ajuste de tamanho visível, sem cortar. */
export function LogoUploadField({
  label,
  optional,
  value,
  onChange,
  atualUrl,
}: LogoUploadFieldProps) {
  const [original, setOriginal] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [tamanho, setTamanho] = useState(TAMANHO_PADRAO);
  const [processando, setProcessando] = useState(false);

  // Preview visual: escala da bolinha (o que o usuário vê mexer)
  const escalaVisual =
    0.35 + ((tamanho - TAMANHO_MIN) / (TAMANHO_MAX - TAMANHO_MIN)) * 0.65;

  useEffect(() => {
    if (!value && !original) {
      setOriginalPreview((atual) => {
        if (atual) URL.revokeObjectURL(atual);
        return null;
      });
    }
  }, [value, original]);

  useEffect(() => {
    if (!original) return;

    let cancelado = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        setProcessando(true);
        try {
          const { file } = await redimensionarLogo(original, tamanho);
          if (cancelado) return;
          onChange(file);
        } catch {
          if (!cancelado) onChange(null);
        } finally {
          if (!cancelado) setProcessando(false);
        }
      })();
    }, 150);

    return () => {
      cancelado = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [original, tamanho]);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setOriginalPreview((atual) => {
      if (atual) URL.revokeObjectURL(atual);
      return URL.createObjectURL(file);
    });
    setOriginal(file);
    setTamanho(TAMANHO_PADRAO);
  }

  function limpar() {
    setOriginal(null);
    onChange(null);
    setOriginalPreview((atual) => {
      if (atual) URL.revokeObjectURL(atual);
      return null;
    });
  }

  const mostrar = originalPreview ?? (!original ? atualUrl : null) ?? null;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label className="label">
          {label}
          {optional ? (
            <span className="muted font-normal"> (opcional)</span>
          ) : null}
        </label>
        {original || originalPreview ? (
          <button type="button" className="btn-ghost text-xs" onClick={limpar}>
            Remover
          </button>
        ) : null}
      </div>

      <p className="muted mt-1 text-xs leading-relaxed">
        Envie a logo completa. Arraste a bolinha para ver o tamanho aumentar ou
        diminuir.
      </p>

      {mostrar ? (
        <div
          className="mt-3 flex min-h-[220px] items-center justify-center overflow-hidden rounded-xl border border-[var(--line)] p-4"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #d4d4d4 25%, transparent 25%), linear-gradient(-45deg, #d4d4d4 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d4d4d4 75%), linear-gradient(-45deg, transparent 75%, #d4d4d4 75%)",
            backgroundSize: "16px 16px",
            backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
            backgroundColor: "#f5f5f5",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mostrar}
            alt="Logo"
            className="origin-center object-contain transition-transform duration-150 ease-out"
            style={{
              width: `${Math.round(280 * escalaVisual)}px`,
              maxWidth: "100%",
              height: "auto",
            }}
          />
        </div>
      ) : null}

      {original ? (
        <label className="mt-3 block text-xs font-medium text-[var(--ink-soft)]">
          Tamanho da logo
          <input
            type="range"
            min={TAMANHO_MIN}
            max={TAMANHO_MAX}
            step={20}
            value={tamanho}
            onChange={(e) => setTamanho(Number(e.target.value))}
            className="mt-1.5 w-full"
          />
          <span className="mt-1 flex items-center justify-between text-[11px] text-[var(--muted)]">
            <span>Menor</span>
            <span className="font-medium text-[var(--ink-soft)]">
              {processando ? "Ajustando…" : `${tamanho}px`}
            </span>
            <span>Maior</span>
          </span>
        </label>
      ) : null}

      <label className="mt-3 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-[var(--line)] bg-[var(--paper)] px-3 py-4 text-sm text-[var(--muted)] transition hover:border-[var(--ink-soft)] hover:text-[var(--ink)]">
        {mostrar ? "Trocar logo" : "Escolher logo"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          onChange={onFile}
          className="hidden"
        />
      </label>
    </div>
  );
}
