"use client";

import { useActionState, useEffect, useState } from "react";
import { PasswordInput } from "@/components/ui/password-input";
import { login, type LoginState } from "./actions";

const initialState: LoginState = { error: null, pausado: false };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);
  const [modalPausado, setModalPausado] = useState(false);

  useEffect(() => {
    if (state.pausado) setModalPausado(true);
  }, [state.pausado]);

  return (
    <>
      <form action={formAction} className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className="label">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="password" className="label">
            Senha
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </div>

        {state.error ? (
          <p className="text-sm font-medium text-[var(--danger)]" role="alert">
            {state.error}
          </p>
        ) : null}

        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending ? "Entrando…" : "Entrar"}
        </button>
      </form>

      {modalPausado ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 px-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-pausado-titulo"
        >
          <div className="w-full max-w-md border border-white/15 bg-black/90 p-6 backdrop-blur-md sm:p-8 animate-enter">
            <p className="site-kicker">Acesso</p>
            <h2
              id="login-pausado-titulo"
              className="mt-2 font-display text-2xl font-semibold text-white"
            >
              Conta pausada
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/70">
              Seu acesso está pausado. Entre em contato com o administrador da
              barbearia para reativar sua conta.
            </p>
            <button
              type="button"
              className="mt-6 w-full rounded-lg bg-[var(--site-gold)] px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-[var(--site-gold-bright)]"
              onClick={() => setModalPausado(false)}
            >
              Entendi
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
