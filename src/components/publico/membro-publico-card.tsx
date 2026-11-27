import { whatsappLink } from "@/lib/app-url";
import type { MembroPublico } from "@/lib/publico";

type MembroPublicoCardProps = {
  membro: MembroPublico;
  destaque?: boolean;
  /** Contato público (em geral WhatsApp da barbearia). */
  whatsapp?: string | null;
};

export function MembroPublicoCard({
  membro,
  destaque = false,
  whatsapp,
}: MembroPublicoCardProps) {
  const wa = whatsappLink(whatsapp ?? membro.telefone);

  return (
    <article
      className={`surface flex h-full flex-col overflow-hidden transition hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--line))] ${
        destaque ? "p-6 sm:p-8" : "p-5"
      }`}
    >
      <div
        className={`flex flex-1 gap-4 ${
          destaque ? "flex-col sm:flex-row sm:items-start" : "items-start"
        }`}
      >
        {membro.foto_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={membro.foto_url}
            alt={membro.nome}
            className={`shrink-0 rounded-xl object-cover ring-1 ring-[var(--line)] ${
              destaque ? "size-32 sm:size-40" : "size-[4.25rem]"
            }`}
          />
        ) : (
          <div
            className={`flex shrink-0 items-center justify-center rounded-xl font-display font-semibold text-[var(--on-accent)] ${
              destaque
                ? "size-32 text-4xl sm:size-40"
                : "size-[4.25rem] text-xl"
            }`}
            style={{ background: "var(--accent)" }}
          >
            {membro.nome.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1 pt-0.5">
          <h2
            className={`font-display font-semibold tracking-tight text-[var(--ink)] ${
              destaque ? "text-3xl sm:text-4xl" : "text-lg"
            }`}
          >
            {membro.nome}
          </h2>
          {membro.idade != null ? (
            <p
              className={`mt-0.5 text-[var(--muted)] ${
                destaque ? "text-base" : "text-sm"
              }`}
            >
              {membro.idade} anos
            </p>
          ) : null}
          {membro.resumo ? (
            <p
              className={`mt-2 leading-relaxed text-[var(--ink-soft)] ${
                destaque ? "text-base sm:text-lg" : "line-clamp-3 text-sm"
              }`}
            >
              {membro.resumo}
            </p>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">Sem resumo ainda.</p>
          )}
        </div>
      </div>

      {wa ? (
        <div className={`mt-auto ${destaque ? "pt-6" : "pt-4"}`}>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex w-full items-center justify-center rounded-lg font-semibold uppercase tracking-[0.12em] text-[var(--on-accent)] transition hover:brightness-110 ${
              destaque ? "px-5 py-3 text-sm" : "px-3 py-2.5 text-xs"
            }`}
            style={{ background: "var(--accent)" }}
          >
            Chamar no WhatsApp
          </a>
        </div>
      ) : null}
    </article>
  );
}
