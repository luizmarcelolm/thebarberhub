"use client";

import { useMemo, useState } from "react";
import { TemaMarcaCard } from "@/components/configuracoes/tema-marca-card";
import { TEMAS_MARCA, type TemaMarcaId } from "@/lib/temas-marca";

type TemaMarcaCarouselProps = {
  value: TemaMarcaId;
  onChange?: (id: TemaMarcaId) => void;
  name?: string;
};

/** Um tema por vez, com setas — onboarding / espaços compactos. */
export function TemaMarcaCarousel({
  value,
  onChange,
  name = "tema_marca",
}: TemaMarcaCarouselProps) {
  const initialIndex = Math.max(
    0,
    TEMAS_MARCA.findIndex((t) => t.id === value),
  );
  const [index, setIndex] = useState(initialIndex);

  const tema = useMemo(
    () => TEMAS_MARCA[index] ?? TEMAS_MARCA[0],
    [index],
  );

  function irPara(novo: number) {
    const total = TEMAS_MARCA.length;
    const next = ((novo % total) + total) % total;
    setIndex(next);
    onChange?.(TEMAS_MARCA[next].id);
  }

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--ink)] transition hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
          aria-label="Tema anterior"
          onClick={() => irPara(index - 1)}
        >
          <Chevron dir="left" />
        </button>

        <div className="min-w-0 flex-1">
          <TemaMarcaCard
            tema={tema}
            ativo
            compact
            onSelect={() => onChange?.(tema.id)}
          />
        </div>

        <button
          type="button"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--ink)] transition hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
          aria-label="Próximo tema"
          onClick={() => irPara(index + 1)}
        >
          <Chevron dir="right" />
        </button>
      </div>

      <p className="muted mt-3 text-center text-xs">
        {index + 1} / {TEMAS_MARCA.length}
      </p>
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden
    >
      {dir === "left" ? (
        <polyline points="15 18 9 12 15 6" />
      ) : (
        <polyline points="9 18 15 12 9 6" />
      )}
    </svg>
  );
}
