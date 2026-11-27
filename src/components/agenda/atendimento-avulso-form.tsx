"use client";

import { useActionState, useEffect, useState } from "react";
import {
  criarAtendimentoAvulso,
  type AgendaFormState,
} from "@/app/painel/agenda/actions";
import { formatarPreco } from "@/lib/servicos-format";
import type { Servico } from "@/lib/types";

const initial: AgendaFormState = { error: null, ok: false };

type AtendimentoAvulsoFormProps = {
  servicos: Servico[];
};

export function AtendimentoAvulsoForm({
  servicos,
}: AtendimentoAvulsoFormProps) {
  const [state, formAction, pending] = useActionState(
    criarAtendimentoAvulso,
    initial,
  );
  const [servicoId, setServicoId] = useState("");
  const [valor, setValor] = useState("");

  useEffect(() => {
    if (!state.ok) return;
    setServicoId("");
    setValor("");
  }, [state.ok]);

  function onServicoChange(id: string) {
    setServicoId(id);
    const s = servicos.find((x) => x.id === id);
    if (s) setValor(String(s.preco));
  }

  const cortes = servicos.filter((s) => s.categoria === "cortes");

  return (
    <form action={formAction} className="mx-auto max-w-md space-y-4">
      <div>
        <label htmlFor="cliente_nome" className="label">
          Nome do cliente
        </label>
        <input
          id="cliente_nome"
          name="cliente_nome"
          required
          className="input-field mt-1.5"
          placeholder="Nome"
          key={state.ok ? "ok-nome" : "nome"}
        />
      </div>

      <div>
        <label htmlFor="cliente_telefone" className="label">
          Telefone (opcional)
        </label>
        <input
          id="cliente_telefone"
          name="cliente_telefone"
          className="input-field mt-1.5"
          placeholder="WhatsApp"
          key={state.ok ? "ok-tel" : "tel"}
        />
      </div>

      <div>
        <label htmlFor="servico_id" className="label">
          Serviço
        </label>
        <select
          id="servico_id"
          name="servico_id"
          className="input-field mt-1.5"
          value={servicoId}
          onChange={(e) => onServicoChange(e.target.value)}
        >
          <option value="">Selecione…</option>
          {cortes.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome} · {formatarPreco(s.preco)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="valor" className="label">
          Valor
        </label>
        <input
          id="valor"
          name="valor"
          required
          className="input-field mt-1.5"
          inputMode="decimal"
          placeholder="0,00"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />
      </div>

      {state.error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.ok ? (
        <p className="text-sm text-emerald-400">Atendimento registrado.</p>
      ) : null}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Salvando…" : "Registrar atendimento"}
      </button>
    </form>
  );
}
