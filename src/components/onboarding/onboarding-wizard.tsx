"use client";

import { useState, useTransition } from "react";
import {
  concluirOnboardingAdmin,
  concluirOnboardingFuncionario,
  type OnboardingState,
} from "@/app/convite/[token]/actions";
import { ImageCropField } from "@/components/ui/image-crop-field";
import { LogoUploadField } from "@/components/ui/logo-upload-field";
import { PasswordInput } from "@/components/ui/password-input";
import type { PapelUsuario } from "@/lib/types";

type OnboardingWizardProps = {
  token: string;
  papel: PapelUsuario;
};

const initial: OnboardingState = { error: null, ok: false };

export function OnboardingWizard({ token, papel }: OnboardingWizardProps) {
  const isAdmin = papel === "admin";
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [idade, setIdade] = useState("");
  const [resumo, setResumo] = useState("");
  const [foto, setFoto] = useState<File | null>(null);

  const [barbeariaNome, setBarbeariaNome] = useState("");
  const [sobre, setSobre] = useState("");
  const [logo, setLogo] = useState<File | null>(null);
  const [fotoBarbearia, setFotoBarbearia] = useState<File | null>(null);

  function submit() {
    setError(null);
    const formData = new FormData();
    formData.set("nome", nome);
    formData.set("telefone", whatsapp);
    formData.set("email", email);
    formData.set("senha", senha);
    formData.set("tema", "light");

    if (isAdmin) {
      formData.set("barbearia_nome", barbeariaNome);
      formData.set("nome_responsavel", nome);
      formData.set("sobre", sobre);
      formData.set("whatsapp", whatsapp);
      if (logo) formData.set("logo", logo);
      if (fotoBarbearia) formData.set("foto", fotoBarbearia);

      startTransition(async () => {
        const result = await concluirOnboardingAdmin(token, initial, formData);
        if (result?.error) setError(result.error);
      });
      return;
    }

    formData.set("idade", idade);
    formData.set("resumo", resumo);
    if (foto) formData.set("foto", foto);

    startTransition(async () => {
      const result = await concluirOnboardingFuncionario(token, initial, formData);
      if (result?.error) setError(result.error);
    });
  }

  const podeEnviar = isAdmin
    ? Boolean(nome && whatsapp && email && senha.length >= 6 && barbeariaNome)
    : Boolean(nome && email && senha.length >= 6);

  return (
    <div>
      <p className="eyebrow">Onboarding</p>
      <h1 className="page-title mt-2">
        {isAdmin ? "Criar sua barbearia" : "Criar seu acesso"}
      </h1>
      <p className="muted mt-2 text-sm leading-relaxed">
        {isAdmin
          ? "Preencha seus dados e os da barbearia em uma única etapa."
          : "Preencha seu perfil para entrar na equipe."}
      </p>

      {error ? (
        <p className="mt-4 text-sm font-medium text-[var(--danger)]">{error}</p>
      ) : null}

      <div className="mt-6 space-y-4">
        <Field label="Seu nome" value={nome} onChange={setNome} required />
        <Field
          label={isAdmin ? "WhatsApp" : "Telefone / WhatsApp"}
          value={whatsapp}
          onChange={setWhatsapp}
          required={isAdmin}
        />
        <Field
          label="E-mail"
          value={email}
          onChange={setEmail}
          type="email"
          required
        />
        <div>
          <label className="label" htmlFor="onboarding-senha">
            Senha *
          </label>
          <PasswordInput
            id="onboarding-senha"
            name="senha"
            value={senha}
            onChange={setSenha}
            autoComplete="new-password"
            required
          />
        </div>

        {isAdmin ? (
          <>
            <div className="border-t border-[var(--line)] pt-4">
              <p className="text-sm font-semibold text-[var(--ink)]">
                Dados da barbearia
              </p>
            </div>
            <Field
              label="Nome da barbearia"
              value={barbeariaNome}
              onChange={setBarbeariaNome}
              required
            />
            <div>
              <label className="label">Sobre</label>
              <textarea
                className="input-field min-h-20"
                value={sobre}
                onChange={(e) => setSobre(e.target.value)}
              />
            </div>
            <LogoUploadField label="Logo" value={logo} onChange={setLogo} />
            <ImageCropField
              label="Foto do Sobre"
              optional
              value={fotoBarbearia}
              onChange={setFotoBarbearia}
              formatoPadrao="vertical"
              formatosPermitidos={["vertical"]}
            />
          </>
        ) : (
          <>
            <Field
              label="Idade"
              value={idade}
              onChange={setIdade}
              type="number"
            />
            <div>
              <label className="label">Resumo</label>
              <textarea
                className="input-field min-h-20"
                value={resumo}
                onChange={(e) => setResumo(e.target.value)}
              />
            </div>
            <ImageCropField label="Foto" value={foto} onChange={setFoto} />
          </>
        )}

        <button
          type="button"
          className="btn-primary w-full"
          disabled={pending || !podeEnviar}
          onClick={submit}
        >
          {pending ? "Salvando…" : "Continuar"}
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="label">
        {label}
        {required ? " *" : ""}
      </label>
      <input
        className="input-field"
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
