import type { MembroPublico } from "@/lib/publico";

type MembroPublicoCardProps = {
  membro: MembroPublico;
  destaque?: boolean;
};

export function MembroPublicoCard({
  membro,
  destaque = false,
}: MembroPublicoCardProps) {
  return (
    <article
      className={`surface overflow-hidden ${destaque ? "p-6 sm:p-8" : "p-5"}`}
    >
      <div className={`flex gap-4 ${destaque ? "flex-col sm:flex-row sm:items-start" : "items-start"}`}>
        {membro.foto_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={membro.foto_url}
            alt={membro.nome}
            className={`shrink-0 rounded-lg object-cover ring-1 ring-[var(--line)] ${
              destaque ? "size-28 sm:size-32" : "size-16"
            }`}
          />
        ) : (
          <div
            className={`flex shrink-0 items-center justify-center rounded-xl font-display font-semibold text-[var(--on-accent)] ${
              destaque ? "size-28 text-3xl sm:size-32" : "size-16 text-lg"
            }`}
            style={{ background: "var(--accent)" }}
          >
            {membro.nome.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <h2
            className={`font-display font-semibold tracking-tight ${
              destaque ? "text-2xl sm:text-3xl" : "text-lg"
            }`}
          >
            {membro.nome}
          </h2>
          {membro.idade != null ? (
            <p className="muted mt-1 text-sm">{membro.idade} anos</p>
          ) : null}
          {membro.resumo ? (
            <p
              className={`mt-3 leading-relaxed text-[var(--ink-soft)] ${
                destaque ? "text-[15px]" : "text-sm"
              }`}
            >
              {membro.resumo}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
