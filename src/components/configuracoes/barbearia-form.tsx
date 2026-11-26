"use client";

import { useActionState, useEffect, useState } from "react";
import { atualizarBarbearia, type FormState } from "@/app/painel/actions";
import { LogoUploadField } from "@/components/ui/logo-upload-field";
import type { Barbearia } from "@/lib/types";

const initial: FormState = { error: null, ok: false };

type BarbeariaFormProps = {
  barbearia: Barbearia;
};

export function BarbeariaForm({ barbearia }: BarbeariaFormProps) {
  const [state, formAction, pending] = useActionState(
    atualizarBarbearia,
    initial,
  );
  const [logo, setLogo] = useState<File | null>(null);

  useEffect(() => {
    if (state.ok) setLogo(null);
  }, [state.ok]);

  return (
    <form
      action={(fd) => {
        if (logo) fd.set("logo", logo);
        formAction(fd);
      }}
      className="space-y-4"
    >
      <Field name="nome" label="Nome" defaultValue={barbearia.nome} required />
      <Field
        name="nome_responsavel"
        label="Responsável"
        defaultValue={barbearia.nome_responsavel}
        required
      />
      <Field
        name="whatsapp"
        label="WhatsApp"
        defaultValue={barbearia.whatsapp ?? ""}
        required
      />
      <div>
        <label className="label">Sobre</label>
        <textarea
          name="sobre"
          className="input-field min-h-24"
          defaultValue={barbearia.sobre ?? ""}
        />
      </div>

      <LogoUploadField
        label="Logo"
        optional
        value={logo}
        onChange={setLogo}
        atualUrl={barbearia.logo_url}
      />

      {state.error ? (
        <p className="text-sm font-medium text-[var(--danger)]">{state.error}</p>
      ) : null}
      {state.ok ? (
        <p className="text-sm font-medium text-emerald-700">Barbearia salva.</p>
      ) : null}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Salvando…" : "Salvar barbearia"}
      </button>
    </form>
  );
}

function Field({
  name,
  label,
  defaultValue,
  required,
}: {
  name: string;
  label: string;
  defaultValue: string;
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
        defaultValue={defaultValue}
        required={required}
        className="input-field"
      />
    </div>
  );
}
