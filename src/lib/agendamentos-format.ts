import type { StatusAgendamento } from "@/lib/types";

export function formatarDataAgendamento(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatarHoraAgendamento(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function labelStatusAgendamento(status: StatusAgendamento) {
  if (status === "concluido") return "Concluído";
  if (status === "cancelado") return "Cancelado";
  return "Pendente";
}
