import { formatarPreco } from "@/lib/servicos-format";
import type { Servico } from "@/lib/types";

type ServicoCardProps = {
  item: Servico;
  /** Produtos podem mostrar imagem; serviços ficam só texto. */
  comImagem?: boolean;
};

export function ServicoCard({ item, comImagem = false }: ServicoCardProps) {
  return (
    <article className="surface flex w-[11.5rem] flex-col overflow-hidden p-3 transition hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--line))] sm:w-[13rem]">
      {comImagem ? (
        item.imagem_url ? (
          <div className="aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-[var(--line)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imagem_url}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex aspect-square w-full shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--line)_70%,transparent)] text-xs text-[var(--muted)]">
            Sem foto
          </div>
        )
      ) : null}

      <div
        className={`flex min-h-0 flex-1 flex-col text-center ${
          comImagem ? "mt-3" : "items-center justify-center py-2"
        }`}
      >
        <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug tracking-tight text-[var(--ink)] sm:text-[15px]">
          {item.nome}
        </h3>
        {item.descricao ? (
          <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-[color-mix(in_srgb,var(--ink)_82%,var(--ink-soft))]">
            {item.descricao}
          </p>
        ) : null}
        <p className="mt-2 text-sm font-semibold tabular-nums text-[color-mix(in_srgb,var(--accent)_40%,var(--ink)_60%)]">
          {formatarPreco(item.preco)}
        </p>
      </div>
    </article>
  );
}
