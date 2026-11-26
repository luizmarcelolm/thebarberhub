import {
  agruparServicosPorCategoria,
  formatarPreco,
} from "@/lib/servicos-format";
import type { Servico } from "@/lib/types";

type ServicosMenuProps = {
  servicos: Servico[];
  titulo?: string;
};

/** Cardápio: nome à esquerda, preço à direita, divisores — cores do tema. */
export function ServicosMenu({
  servicos,
  titulo = "Serviços",
}: ServicosMenuProps) {
  const grupos = agruparServicosPorCategoria(servicos);
  if (grupos.length === 0) return null;

  return (
    <section className="painel-moldura animate-enter-delayed mt-10 px-5 py-8 sm:px-8">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
        {titulo}
      </h2>

      <div className="mt-8 space-y-10">
        {grupos.map((grupo) => (
          <div key={grupo.id}>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              {grupo.label}
            </h3>
            <ul>
              {grupo.itens.map((item, i) => (
                <li
                  key={item.id}
                  className={`flex items-baseline justify-between gap-4 py-3.5 text-[15px] sm:text-base ${
                    i < grupo.itens.length - 1
                      ? "border-b border-[var(--line)]"
                      : ""
                  }`}
                >
                  <span className="min-w-0 text-[var(--ink)]">{item.nome}</span>
                  <span className="shrink-0 font-medium tabular-nums text-[var(--ink-soft)]">
                    {formatarPreco(item.preco)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
