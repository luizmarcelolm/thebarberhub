"use client";

import { useMemo, useState } from "react";
import {
  formatarHoraCurta,
  listarHorariosLivresDoDia,
  toChaveDiaLocal,
} from "@/lib/horarios-disponiveis";
import { whatsappLink } from "@/lib/app-url";

type HorariosDisponiveisProps = {
  ocupadosIso: string[];
  membroNome: string;
  whatsappBarbearia?: string | null;
};

function addDias(base: Date, n: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

export function HorariosDisponiveis({
  ocupadosIso,
  membroNome,
  whatsappBarbearia,
}: HorariosDisponiveisProps) {
  const hoje = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [diaSelecionado, setDiaSelecionado] = useState(toChaveDiaLocal(hoje));
  const wa = whatsappLink(whatsappBarbearia);

  const dias = useMemo(
    () => Array.from({ length: 14 }, (_, i) => addDias(hoje, i)),
    [hoje],
  );

  const livres = useMemo(
    () => listarHorariosLivresDoDia(diaSelecionado, ocupadosIso),
    [diaSelecionado, ocupadosIso],
  );

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
        Horários disponíveis
      </h2>
      <p className="muted mt-2 max-w-xl text-sm">
        Veja os horários livres de {membroNome}. Os dados dos clientes
        agendados não são exibidos.
      </p>

      <div className="scrollbar-tema mt-5 flex gap-2 overflow-x-auto pb-2">
        {dias.map((dia) => {
          const chave = toChaveDiaLocal(dia);
          const ativo = chave === diaSelecionado;
          const label = dia.toLocaleDateString("pt-BR", {
            weekday: "short",
            day: "2-digit",
            month: "short",
          });
          return (
            <button
              key={chave}
              type="button"
              onClick={() => setDiaSelecionado(chave)}
              className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition ${
                ativo
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent)]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {livres.length === 0 ? (
        <p className="muted mt-6 rounded-xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm">
          Nenhum horário disponível neste dia.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
          {livres.map((slot) => {
            const hora = formatarHoraCurta(slot);
            const mensagem = encodeURIComponent(
              `Olá! Gostaria de agendar com ${membroNome} no dia ${new Date(
                `${diaSelecionado}T12:00:00`,
              ).toLocaleDateString("pt-BR")} às ${hora}.`,
            );
            const href = wa ? `${wa}?text=${mensagem}` : undefined;

            if (href) {
              return (
                <a
                  key={slot.toISOString()}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_55%,transparent)] px-3 py-2.5 text-sm font-semibold tabular-nums text-[var(--ink)] transition hover:border-[var(--accent)]"
                >
                  {hora}
                </a>
              );
            }

            return (
              <span
                key={slot.toISOString()}
                className="inline-flex items-center justify-center rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_55%,transparent)] px-3 py-2.5 text-sm font-semibold tabular-nums text-[var(--ink)]"
              >
                {hora}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
