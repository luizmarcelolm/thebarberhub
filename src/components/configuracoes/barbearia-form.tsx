"use client";

import { useActionState, useEffect, useState } from "react";
import { atualizarBarbearia, type FormState } from "@/app/painel/actions";
import { ImageCropField } from "@/components/ui/image-crop-field";
import { LogoUploadField } from "@/components/ui/logo-upload-field";
import { normalizarLogoMoldura } from "@/lib/logo-moldura";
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
  const [fotoSobre, setFotoSobre] = useState<File | null>(null);
  const [removerFotoSobre, setRemoverFotoSobre] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoMoldura, setLogoMoldura] = useState(
    normalizarLogoMoldura(barbearia.logo_moldura),
  );

  useEffect(() => {
    if (state.ok) {
      setLogo(null);
      setFotoSobre(null);
      setRemoverFotoSobre(false);
    }
  }, [state.ok]);

  useEffect(() => {
    if (!logo) {
      setLogoPreview(null);
      return;
    }
    const url = URL.createObjectURL(logo);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logo]);

  return (
    <form
      action={(fd) => {
        if (logo) fd.set("logo", logo);
        if (fotoSobre) fd.set("foto_sobre", fotoSobre);
        if (removerFotoSobre) fd.set("remover_foto_sobre", "1");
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

      <div className="rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_55%,transparent)] p-4">
        <p className="text-sm font-semibold text-[var(--ink)]">
          Foto do Sobre{" "}
          <span className="font-normal text-[var(--muted)]">(opcional)</span>
        </p>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Retângulo em pé. Aparece na aba Sobre, ao lado do nome e do texto.
        </p>
        {barbearia.foto_url && !removerFotoSobre && !fotoSobre ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={barbearia.foto_url}
            alt=""
            className="mt-3 aspect-[4/5] w-full max-w-[200px] rounded-xl object-cover ring-1 ring-[var(--line)]"
          />
        ) : null}
        <div className="mt-3">
          <ImageCropField
            label={barbearia.foto_url ? "Trocar foto" : "Escolher foto"}
            optional
            value={fotoSobre}
            onChange={(file) => {
              setFotoSobre(file);
              if (file) setRemoverFotoSobre(false);
            }}
            formatoPadrao="vertical"
            formatosPermitidos={["vertical"]}
          />
        </div>
        {barbearia.foto_url ? (
          <label className="mt-3 flex items-center gap-2 text-sm text-[var(--ink-soft)]">
            <input
              type="checkbox"
              checked={removerFotoSobre}
              onChange={(e) => {
                setRemoverFotoSobre(e.target.checked);
                if (e.target.checked) setFotoSobre(null);
              }}
            />
            Remover foto atual
          </label>
        ) : null}
      </div>

      <div className="border-t border-[var(--line)] pt-4">
        <p className="text-sm font-semibold text-[var(--ink)]">
          Endereço{" "}
          <span className="font-normal text-[var(--muted)]">(opcional)</span>
        </p>
        <div className="mt-3 space-y-4">
          <Field
            name="endereco_rua"
            label="Rua ou avenida"
            defaultValue={barbearia.endereco_rua ?? ""}
          />
          <Field
            name="endereco_numero"
            label="Número"
            defaultValue={barbearia.endereco_numero ?? ""}
            placeholder="123"
          />
          <Field
            name="endereco_bairro"
            label="Bairro"
            defaultValue={barbearia.endereco_bairro ?? ""}
          />
          <Field
            name="endereco_cidade"
            label="Cidade"
            defaultValue={barbearia.endereco_cidade ?? ""}
          />
        </div>
      </div>

      <div className="border-t border-[var(--line)] pt-4">
        <p className="text-sm font-semibold text-[var(--ink)]">
          Contato e redes{" "}
          <span className="font-normal text-[var(--muted)]">(opcional)</span>
        </p>
        <div className="mt-3 space-y-4">
          <Field
            name="email"
            label="E-mail"
            defaultValue={barbearia.email ?? ""}
            type="email"
          />
          <Field
            name="instagram"
            label="Instagram"
            defaultValue={barbearia.instagram ?? ""}
            placeholder="@usuario ou link"
          />
          <Field
            name="facebook"
            label="Facebook"
            defaultValue={barbearia.facebook ?? ""}
            placeholder="usuario ou link"
          />
          <Field
            name="tiktok"
            label="TikTok"
            defaultValue={barbearia.tiktok ?? ""}
            placeholder="@usuario ou link"
          />
          <Field
            name="youtube"
            label="YouTube"
            defaultValue={barbearia.youtube ?? ""}
            placeholder="@canal ou link"
          />
        </div>
      </div>

      <LogoUploadField
        label="Logo"
        optional
        value={logo}
        onChange={setLogo}
        atualUrl={barbearia.logo_url}
      />

      <div className="rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_55%,transparent)] p-4">
        <div className="flex items-center justify-between gap-3">
          <label
            className="text-sm font-semibold text-[var(--ink)]"
            htmlFor="logo-moldura"
          >
            Moldura da logo
          </label>
          <span className="text-sm tabular-nums text-[var(--ink-soft)]">
            {logoMoldura}%
          </span>
        </div>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Fundo claro atrás da logo. Use se o texto da logo for escuro e sumir
          no fundo. 0 = sem moldura.
        </p>
        <input
          id="logo-moldura"
          name="logo_moldura"
          type="range"
          min={0}
          max={100}
          step={1}
          value={logoMoldura}
          onChange={(e) => setLogoMoldura(Number(e.target.value))}
          className="mt-3 w-full accent-[var(--accent)]"
        />
        <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wider text-[var(--muted)]">
          <span>Sem moldura</span>
          <span>Opaca</span>
        </div>
        <div className="mt-4 flex justify-center">
          <div
            className="inline-flex items-center justify-center rounded-2xl p-3"
            style={{
              background: `rgba(255, 255, 255, ${logoMoldura / 100})`,
            }}
          >
            {logoPreview || barbearia.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoPreview || barbearia.logo_url || ""}
                alt=""
                className="h-auto max-h-24 w-auto max-w-[180px] object-contain"
              />
            ) : (
              <span className="px-4 py-6 text-xs text-[var(--muted)]">
                Preview da moldura
              </span>
            )}
          </div>
        </div>
      </div>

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
  type = "text",
  placeholder,
}: {
  name: string;
  label: string;
  defaultValue: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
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
        placeholder={placeholder}
        className="input-field"
      />
    </div>
  );
}
