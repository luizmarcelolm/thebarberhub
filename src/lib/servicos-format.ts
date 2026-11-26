import type { CategoriaServico, Servico } from "@/lib/types";

export const CATEGORIAS_SERVICO: {
  id: CategoriaServico;
  label: string;
}[] = [
  { id: "cortes", label: "Cortes" },
  { id: "produtos", label: "Venda de produtos" },
];

export function labelCategoriaServico(id: CategoriaServico) {
  return CATEGORIAS_SERVICO.find((c) => c.id === id)?.label ?? id;
}

export function formatarPreco(preco: number | string) {
  const n = typeof preco === "string" ? Number(preco) : preco;
  if (!Number.isFinite(n)) return "R$ 0";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function agruparServicosPorCategoria(servicos: Servico[]) {
  return CATEGORIAS_SERVICO.map((cat) => ({
    ...cat,
    itens: servicos.filter((s) => s.categoria === cat.id),
  })).filter((g) => g.itens.length > 0);
}
