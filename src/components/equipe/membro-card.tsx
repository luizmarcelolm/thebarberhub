import { LinkCopiavel } from "@/components/publico/link-copiavel";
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
    <article className="surface overflow-hidden p-5">
      <div className="flex items-start gap-4">
        {membro.foto_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={membro.foto_url}
            alt={membro.nome}
            className="size-16 shrink-0 rounded-lg object-cover ring-1 ring-[var(--line)]"
          />
        ) : (
          <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-[var(--ink)] font-display text-lg font-semibold text-white">
            {membro.nome.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold tracking-tight">
            {membro.nome}
          </h3>
          {membro.idade != null ? (
            <p className="muted text-sm">{membro.idade} anos</p>
          ) : null}
          {membro.resumo ? (
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
              {membro.resumo}
            </p>
          ) : (
            <p className="muted mt-2 text-sm">Sem resumo ainda.</p>
          )}
        </div>
      </div>
      {urlPublica ? (
        <LinkCopiavel label="Link público" link={urlPublica} />
      ) : null}
    </article>
  );
}
