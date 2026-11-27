"use client";

import { useActionState } from "react";
import {
  gerarConviteFuncionario,
  type GerarConviteState,
} from "@/app/painel/convites/actions";
import { CopyLinkButton } from "./copy-link-button";

const initial: GerarConviteState = { error: null, link: null };

export function GerarConviteFuncionario() {
  const [state, formAction, pending] = useActionState(
    gerarConviteFuncionario,
    initial,
  );

  return (
    <form action={formAction} className="space-y-4">
      <p className="muted text-sm leading-relaxed">
        Gera um link de 24 horas para o funcionario criar o acesso (uso único).
      </p>

      <label className="flex items-center gap-2 text-sm text-[var(--ink)]">
        <input
          type="checkbox"
          name="pode_ver_todos"
          className="size-4 rounded border-[var(--line)]"
        />
        Pode ver todos da equipe
      </label>

      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Gerando…" : "Gerar convite de funcionario"}
      </button>

      {state.error ? (
        <p className="text-sm font-medium text-[var(--danger)]">{state.error}</p>
      ) : null}

      {state.link ? (
        <div className="rounded-lg border border-[var(--line)] bg-[var(--paper-elevated)] p-3">
          <p className="text-xs font-medium text-[var(--muted)]">Link gerado</p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <code className="flex-1 break-all text-xs text-[var(--ink)]">
              {state.link}
            </code>
            <CopyLinkButton link={state.link} />
          </div>
        </div>
      ) : null}
    </form>
  );
}
