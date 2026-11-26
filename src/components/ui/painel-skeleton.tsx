/** Skeleton genérico das telas do painel enquanto a rota carrega. */
export function PainelSkeleton() {
  return (
    <main
      className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-12"
      aria-busy="true"
      aria-label="Carregando página"
    >
      <div className="mx-auto max-w-md space-y-3 text-center">
        <div className="mx-auto h-3 w-24 animate-pulse rounded-full bg-[color-mix(in_srgb,var(--ink)_10%,transparent)]" />
        <div className="mx-auto h-8 w-48 animate-pulse rounded-lg bg-[color-mix(in_srgb,var(--ink)_12%,transparent)]" />
        <div className="mx-auto h-4 w-72 max-w-full animate-pulse rounded-md bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]" />
      </div>

      <div className="mt-8 space-y-4">
        <div className="h-52 animate-pulse rounded-2xl bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-28 animate-pulse rounded-xl bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]" />
          <div className="h-28 animate-pulse rounded-xl bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]" />
        </div>
        <div className="h-36 animate-pulse rounded-xl bg-[color-mix(in_srgb,var(--ink)_7%,transparent)]" />
      </div>
    </main>
  );
}
