import Link from "next/link";
import { CopyLinkButton } from "@/components/convites/copy-link-button";
import { linkPublicoMembro, whatsappLink } from "@/lib/app-url";
import type { Usuario } from "@/lib/types";

type MembroCardProps = {
  membro: Usuario;
  barbeariaSlug?: string | null;
  mostrarLinkPublico?: boolean;
  /** Se true, mostra botão para a agenda do membro. */
  mostrarAgenda?: boolean;
};

export function MembroCard({
  membro,
  barbeariaSlug,
  mostrarLinkPublico = false,
  mostrarAgenda = false,
}: MembroCardProps) {
  const urlPublica =
    mostrarLinkPublico && barbeariaSlug && membro.slug
      ? linkPublicoMembro(barbeariaSlug, membro.slug)
      : "";
  const wa = whatsappLink(membro.telefone);
  const agendaHref = `/painel/agenda?membro=${membro.id}`;
  const temAcoes = Boolean(wa || urlPublica || mostrarAgenda);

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
      {temAcoes ? (
        <div className="mt-auto flex w-full items-center justify-center gap-2 pt-4">
          {mostrarAgenda ? (
            <Link
              href={agendaHref}
              className="inline-flex h-9 min-w-0 flex-1 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--paper)] px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink)] transition hover:border-[var(--accent)]"
            >
              Agenda
            </Link>
          ) : null}
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 min-w-0 flex-1 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--paper)] px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink)] transition hover:border-[var(--accent)]"
            >
              WhatsApp
            </a>
          ) : null}
          {urlPublica ? (
            <CopyLinkButton
              link={urlPublica}
              label="Link"
              className="inline-flex h-9 min-w-0 flex-1 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--paper)] px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink)] transition hover:border-[var(--accent)]"
            />
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
