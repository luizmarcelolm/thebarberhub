"use client";

import { useActionState, useEffect, useState } from "react";
import {
  atualizarFuncionarioAdmin,
  type EquipeFormState,
} from "@/app/painel/equipe/actions";
import type { Usuario } from "@/lib/types";

const initial: EquipeFormState = { error: null, ok: false };

type GerenciarFuncionarioProps = {
  funcionario: Usuario;
  className?: string;
};

const btnPadrao =
  "inline-flex h-9 min-w-0 flex-1 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--paper)] px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink)] transition hover:border-[var(--accent)]";

export function GerenciarFuncionario({
  funcionario,
  className = btnPadrao,
}: GerenciarFuncionarioProps) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setAberto(true)} className={className}>
        Gerenciar
      </button>
      {aberto ? (
        <ModalFuncionario
          funcionario={funcionario}
          onFechar={() => setAberto(false)}
        />
      ) : null}
    </>
  );
}

function ModalFuncionario({
  funcionario,
  onFechar,
}: {
  funcionario: Usuario;
  onFechar: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    atualizarFuncionarioAdmin,
    initial,
  );

  useEffect(() => {
    if (!state.ok) return;
    onFechar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.ok]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6">
      <div className="surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-5 scrollbar-tema">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-lg font-semibold text-[var(--ink)]">
              Gerenciar funcionário
            </p>
            <p className="muted mt-1 text-sm">{funcionario.nome}</p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg border border-[var(--line)] px-2.5 py-1 text-xs text-[var(--ink-soft)]"
          >
            Fechar
          </button>
        </div>

        <form action={formAction} className="mt-5 space-y-4">
          <input type="hidden" name="id" value={funcionario.id} />

          <div className="flex items-center gap-3">
            {funcionario.foto_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={funcionario.foto_url}
                alt=""
                className="size-14 rounded-xl object-cover ring-1 ring-[var(--line)]"
              />
            ) : (
              <div
                className="flex size-14 items-center justify-center rounded-xl font-display text-xl font-semibold text-[var(--on-accent)]"
                style={{ background: "var(--accent)" }}
              >
                {funcionario.nome.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 text-sm text-[var(--muted)]">
              <p>ID interno (somente leitura)</p>
              <p className="truncate font-mono text-xs text-[var(--ink-soft)]">
                {funcionario.id}
              </p>
            </div>
          </div>

          <Field
            name="nome"
            label="Nome"
            defaultValue={funcionario.nome}
            required
          />
          <Field
            name="telefone"
            label="Telefone"
            defaultValue={funcionario.telefone ?? ""}
          />
          <Field
            name="idade"
            label="Idade"
            type="number"
            defaultValue={funcionario.idade?.toString() ?? ""}
          />
          <div>
            <label className="label" htmlFor={`resumo-${funcionario.id}`}>
              Resumo
            </label>
            <textarea
              id={`resumo-${funcionario.id}`}
              name="resumo"
              className="input-field min-h-24"
              defaultValue={funcionario.resumo ?? ""}
            />
          </div>

          {funcionario.pausado ? (
            <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
              Conta pausada — sem acesso ao painel e fora da equipe pública.
              Use Reativar na lista para liberar de novo.
            </p>
          ) : null}

          <div className="rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_45%,transparent)] p-4">
            <p className="text-sm font-semibold text-[var(--ink)]">
              Permissões
            </p>
            <div className="mt-3 space-y-3">
              <label className="flex items-start gap-2 text-sm text-[var(--ink)]">
                <input
                  type="checkbox"
                  name="pode_ver_todos"
                  defaultChecked={funcionario.pode_ver_todos}
                  disabled={funcionario.pausado}
                  className="mt-0.5 size-4 rounded border-[var(--line)]"
                />
                <span>
                  <span className="font-medium">Pode ver toda a equipe</span>
                  <span className="mt-0.5 block text-xs text-[var(--muted)]">
                    Libera ver os cards e dados dos outros profissionais no
                    painel.
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2 text-sm text-[var(--ink)]">
                <input
                  type="checkbox"
                  name="aparece_na_equipe"
                  defaultChecked={funcionario.aparece_na_equipe}
                  disabled={funcionario.pausado}
                  className="mt-0.5 size-4 rounded border-[var(--line)]"
                />
                <span>
                  <span className="font-medium">Aparece na equipe</span>
                  <span className="mt-0.5 block text-xs text-[var(--muted)]">
                    Mostra o profissional na Home e no link público da
                    barbearia.
                  </span>
                </span>
              </label>
            </div>
          </div>

          {state.error ? (
            <p className="text-sm text-[var(--danger)]">{state.error}</p>
          ) : null}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onFechar}
              className="rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={pending}>
              {pending ? "Salvando…" : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  name,
  label,
  defaultValue,
  type = "text",
  required,
}: {
  name: string;
  label: string;
  defaultValue: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        className="input-field"
      />
    </div>
  );
}
