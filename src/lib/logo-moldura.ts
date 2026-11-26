/** 0 = sem moldura; 1–100 = opacidade da moldura clara. */
export function normalizarLogoMoldura(valor: unknown): number {
  const n = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}
