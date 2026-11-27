"use client";

import { useState, useTransition } from "react";
import { gerarConviteAdmin } from "@/app/painel/convites/actions";
import { CopyLinkButton } from "./copy-link-button";

export function GerarConviteAdmin() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  function gerar() {
    setError(null);
    startTransition(async () => {
      const result = await gerarConviteAdmin();
      if (result.error) {
        setError(result.error);
        setLink(null);
        return;
      }
      setLink(result.link);
    });
  }

  return (
    <div className="space-y-4">
      <p className="muted text-sm leading-relaxed">
        Gera um link de 24 horas para o dono criar a barbearia e o próprio
        acesso (uso único).
      </p>

      <button
        type="button"
        onClick={gerar}
        disabled={pending}
        className="btn-primary"
      >
        {pending ? "Gerando…" : "Gerar convite de admin"}
      </button>

      {error ? (
        <p className="text-sm font-medium text-[var(--danger)]">{error}</p>
      ) : null}

      {link ? (
        <div className="rounded-lg border border-[var(--line)] bg-[var(--paper-elevated)] p-3">
          <p className="text-xs font-medium text-[var(--muted)]">Link gerado</p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <code className="flex-1 break-all text-xs text-[var(--ink)]">
              {link}
            </code>
            <CopyLinkButton link={link} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
