import type { ReactNode } from "react";
import { whatsappLink } from "@/lib/app-url";

type SobreBarbeariaProps = {
  nome: string;
  sobre?: string | null;
  fotoUrl?: string | null;
  whatsapp?: string | null;
  /** Conteúdo extra abaixo do WhatsApp (ex.: Copiar link no painel). */
  acoesExtra?: ReactNode;
  tituloAs?: "h1" | "h2";
};

export function SobreBarbearia({
  nome,
  sobre,
  fotoUrl,
  whatsapp,
  acoesExtra,
  tituloAs: Titulo = "h2",
}: SobreBarbeariaProps) {
  const wa = whatsappLink(whatsapp);
  const temFoto = Boolean(fotoUrl);
  const temAcoes = Boolean(wa || acoesExtra);

  const acoes = temAcoes ? (
    <div
      className={`flex flex-wrap items-center gap-3 ${
        temFoto ? "justify-start" : "justify-center"
      }`}
    >
      {wa ? (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_70%,transparent)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)] transition hover:border-[var(--accent)]"
        >
          WhatsApp
        </a>
      ) : null}
      {acoesExtra}
    </div>
  ) : null;

  if (!temFoto) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <Titulo className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          {nome}
        </Titulo>
        {sobre ? (
          <p className="mt-3 font-serif text-[15px] leading-[1.75] tracking-[0.03em] text-[color-mix(in_srgb,var(--ink)_82%,var(--ink-soft))] sm:text-base">
            {sobre}
          </p>
        ) : null}
        {acoes ? <div className="mt-6">{acoes}</div> : null}
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6 sm:grid-cols-2 sm:items-stretch sm:gap-10">
      <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-2xl ring-1 ring-[var(--line)] sm:mx-0 sm:max-w-none lg:max-h-[max(18rem,calc(100dvh-22rem))]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fotoUrl!}
          alt=""
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex min-h-0 flex-col items-start text-left sm:h-full">
        <div className="w-full">
          <Titulo className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            {nome}
          </Titulo>
          {sobre ? (
            <p className="mt-4 max-w-prose text-justify font-serif text-[15px] leading-[1.75] tracking-[0.03em] text-[color-mix(in_srgb,var(--ink)_82%,var(--ink-soft))] hyphens-auto sm:text-base">
              {sobre}
            </p>
          ) : null}
        </div>
        {acoes ? <div className="mt-6 w-full sm:mt-auto">{acoes}</div> : null}
      </div>
    </div>
  );
}
