"use client";

import { useActionState, useState } from "react";
import { atualizarPerfil, type FormState } from "@/app/painel/actions";
import { ImageCropField } from "@/components/ui/image-crop-field";
import type { Usuario } from "@/lib/types";

const initial: FormState = { error: null, ok: false };

type PerfilFormProps = {
  usuario: Usuario;
};

export function PerfilForm({ usuario }: PerfilFormProps) {
  const [state, formAction, pending] = useActionState(atualizarPerfil, initial);
  const [foto, setFoto] = useState<File | null>(null);

  return (
    <form
      action={(fd) => {
        if (foto) fd.set("foto", foto);
        formAction(fd);
      }}
      className="space-y-4"
    >
      <Field name="nome" label="Nome" defaultValue={usuario.nome} required />
      <Field
        name="telefone"
        label="Telefone"
        defaultValue={usuario.telefone ?? ""}
      />
      <Field
        name="idade"
        label="Idade"
        type="number"
        defaultValue={usuario.idade?.toString() ?? ""}
      />
      <div>
        <label className="label">Resumo</label>
        <textarea
          name="resumo"
          className="input-field min-h-24"
          defaultValue={usuario.resumo ?? ""}
        />
      </div>

      {usuario.foto_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={usuario.foto_url}
          alt=""
          className="size-16 rounded-md object-cover ring-1 ring-[var(--line)]"
        />
      ) : null}
      <ImageCropField label="Nova foto" optional value={foto} onChange={setFoto} />

      {usuario.papel === "admin" ? (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="aparece_na_equipe"
            defaultChecked={usuario.aparece_na_equipe}
            className="size-4"
          />
          Aparecer na equipe (cards / link público)
        </label>
      ) : null}

      {state.error ? (
        <p className="text-sm font-medium text-[var(--danger)]">{state.error}</p>
      ) : null}
      {state.ok ? (
        <p className="text-sm font-medium text-emerald-700">Perfil salvo.</p>
      ) : null}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Salvando…" : "Salvar perfil"}
      </button>
    </form>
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
