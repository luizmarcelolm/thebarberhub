import { CopyLinkButton } from "@/components/convites/copy-link-button";
import { linkPublicoMembro } from "@/lib/app-url";
import type { Usuario } from "@/lib/types";

type MembroCardProps = {
  membro: Usuario;
  barbeariaSlug?: string | null;
  mostrarLinkPublico?: boolean;
};

export function MembroCard({
  membro,
  barbeariaSlug,
  mostrarLinkPublico = false,
}: MembroCardProps) {
  const urlPublica =
    mostrarLinkPublico && barbeariaSlug && membro.slug
      ? linkPublicoMembro(barbeariaSlug, membro.slug)
      : "";

  return (
    <article className="surface flex h-full flex-col overflow-hidden p-5 transition hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--line))]">
      <div className="flex flex-1 items-start gap-4">
        {membro.foto_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={membro.foto_url}
            alt={membro.nome}
            className="size-[4.25rem] shrink-0 rounded-xl object-cover ring-1 ring-[var(--line)]"
          />
        ) : (
          <div
            className="flex size-[4.25rem] shrink-0 items-center justify-center rounded-xl font-display text-xl font-semibold text-[var(--on-accent)]"
            style={{ background: "var(--accent)" }}
          >
            {membro.nome.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
            {membro.nome}
          </h3>
          {membro.idade != null ? (
            <p className="mt-0.5 text-sm text-[var(--muted)]">
              {membro.idade} anos
            </p>
          ) : null}
          {membro.resumo ? (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ink-soft)]">
              {membro.resumo}
            </p>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">Sem resumo ainda.</p>
          )}
        </div>
      </div>
      {urlPublica ? (
        <div className="mt-auto flex justify-end pt-4">
          <CopyLinkButton
            link={urlPublica}
            className="inline-flex items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-1.5 text-xs font-medium text-[var(--ink-soft)] transition hover:border-[var(--ink-soft)] hover:text-[var(--ink)]"
          />
        </div>
      ) : null}
    </article>
  );
}
