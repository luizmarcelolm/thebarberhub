/** Slots padrão de atendimento (sem dados de clientes). */
export const HORA_INICIO = 9;
export const HORA_FIM = 19;
export const INTERVALO_MINUTOS = 30;

export function toChaveDiaLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatarHoraCurta(isoOuDate: string | Date) {
  const d = typeof isoOuDate === "string" ? new Date(isoOuDate) : isoOuDate;
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** Gera horários livres do dia, excluindo ocupados (pendentes) e horários passados. */
export function listarHorariosLivresDoDia(
  diaIso: string,
  ocupadosIso: string[],
  agora = new Date(),
): Date[] {
  const [y, m, d] = diaIso.split("-").map(Number);
  if (![y, m, d].every((n) => Number.isFinite(n))) return [];

  const ocupados = new Set(
    ocupadosIso.map((iso) => {
      const dt = new Date(iso);
      return `${toChaveDiaLocal(dt)} ${formatarHoraCurta(dt)}`;
    }),
  );

  const livres: Date[] = [];
  for (let h = HORA_INICIO; h < HORA_FIM; h++) {
    for (let min = 0; min < 60; min += INTERVALO_MINUTOS) {
      const slot = new Date(y, m - 1, d, h, min, 0, 0);
      if (slot.getTime() <= agora.getTime()) continue;
      const chave = `${toChaveDiaLocal(slot)} ${formatarHoraCurta(slot)}`;
      if (ocupados.has(chave)) continue;
      livres.push(slot);
    }
  }
  return livres;
}
