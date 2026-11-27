import { formatarPreco } from "@/lib/servicos-format";
import type { Servico } from "@/lib/types";

type ServicoCardProps = {
  item: Servico;
  /** Produtos podem mostrar imagem; serviços ficam só texto. */
  comImagem?: boolean;
};

export function ServicoCard({ item, comImagem = false }: ServicoCardProps) {
  return (
    <article
      className={`surface flex flex-col overflow-hidden transition hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--line))] ${
        comImagem
          ? "w-[9.25rem] p-2.5 sm:w-[10.25rem]"
          : "w-[11.5rem] p-3 sm:w-[13rem]"
      }`}
    >
      {comImagem ? (
        item.imagem_url ? (
          <div className="aspect-square w-full shrink-0 overflow-hidden rounded-lg bg-[var(--line)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imagem_url}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex aspect-square w-full shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--line)_70%,transparent)] text-[11px] text-[var(--muted)]">
            Sem foto
          </div>
        )
      ) : null}

      <div
        className={`flex min-h-0 flex-1 flex-col text-center ${
          comImagem ? "mt-2" : "items-center justify-center py-2"
        }`}
      >
        <h3
          className={`line-clamp-2 font-display font-semibold leading-snug tracking-tight text-[var(--ink)] ${
            comImagem ? "text-[13px] sm:text-sm" : "text-sm sm:text-[15px]"
          }`}
        >
          {item.nome}
        </h3>
        {item.descricao ? (
          <p
            className={`leading-relaxed text-[color-mix(in_srgb,var(--ink)_82%,var(--ink-soft))] ${
              comImagem
                ? "mt-1 line-clamp-2 text-[11px]"
                : "mt-1.5 line-clamp-3 text-[13px]"
            }`}
          >
            {item.descricao}
          </p>
        ) : null}
        <p
          className={`font-semibold tabular-nums text-[color-mix(in_srgb,var(--accent)_40%,var(--ink)_60%)] ${
            comImagem ? "mt-1.5 text-[13px]" : "mt-2 text-sm"
          }`}
        >
          {formatarPreco(item.preco)}
        </p>
      </div>
    </article>
  );
}
