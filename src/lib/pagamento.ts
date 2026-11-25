export type StatusPagamento = "ok" | "alerta" | "bloqueado";

const MSG_ALERTA =
  "O plano da barbearia venceu. Pague ou fale com o admin da aplicação para renovar. Você ainda tem algumas horas de acesso.";

const MSG_BLOQUEIO =
  "O plano da barbearia está vencido. O painel fica bloqueado até o admin da aplicação atualizar o pagamento.";

export const MENSAGEM_PAGAMENTO = {
  alerta: MSG_ALERTA,
  bloqueado: MSG_BLOQUEIO,
} as const;

/** Fim do dia de `pago_ate` (YYYY-MM-DD), horário local. */
export function fimDoDiaPagoAte(pagoAte: string): Date {
  const [y, m, d] = pagoAte.split("-").map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

/**
 * - até o fim de `pago_ate`: ok
 * - nas 24h seguintes: alerta (ainda usa)
 * - depois: bloqueado
 */
export function statusPagamento(
  pagoAte: string | null | undefined,
  agora: Date = new Date(),
): StatusPagamento {
  if (!pagoAte) return "bloqueado";

  const fim = fimDoDiaPagoAte(pagoAte);
  if (agora.getTime() <= fim.getTime()) return "ok";

  const limiteAlerta = new Date(fim.getTime() + 24 * 60 * 60 * 1000);
  if (agora.getTime() <= limiteAlerta.getTime()) return "alerta";

  return "bloqueado";
}

export function chaveAlertaVisto(barbeariaId: string, pagoAte: string) {
  return `tbh_pago_alerta:${barbeariaId}:${pagoAte}`;
}
