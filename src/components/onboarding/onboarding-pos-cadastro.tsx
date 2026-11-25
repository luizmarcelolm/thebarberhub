"use client";

import { useState, useTransition } from "react";
import { atualizarTemaOnboarding } from "@/app/convite/[token]/actions";
import { GerarConviteFuncionario } from "@/components/convites/gerar-convite-funcionario";
import { ConfettiFinale } from "@/components/onboarding/confetti-finale";
import type { PapelUsuario } from "@/lib/types";

type Props = {
  papel: PapelUsuario;
};

export function OnboardingPosCadastro({ papel }: Props) {
  const isAdmin = papel === "admin";
  const [step, setStep] = useState<"tema" | "equipe" | "fim">("tema");
  const [tema, setTema] = useState<"light" | "dark">("light");
  const [pending, startTransition] = useTransition();

  function aplicarTema(novo: "light" | "dark") {
    setTema(novo);
    document.documentElement.classList.toggle("dark", novo === "dark");
  }

  function continuarTema() {
    startTransition(async () => {
      await atualizarTemaOnboarding(tema);
      setStep(isAdmin ? "equipe" : "fim");
    });
  }

  if (step === "fim") {
    return <ConfettiFinale />;
  }

  if (step === "equipe") {
    return (
      <div>
        <p className="eyebrow">Equipe</p>
        <h1 className="page-title mt-2">Convidar funcionarios</h1>
        <p className="muted mt-2 text-sm leading-relaxed">
          Pode convidar agora ou pular e fazer depois.
        </p>
        <div className="mt-6">
          <GerarConviteFuncionario />
        </div>
        <button
          type="button"
          className="btn-primary mt-6 w-full"
          onClick={() => setStep("fim")}
        >
          Concluir
        </button>
        <button
          type="button"
          className="btn-ghost mt-2 w-full"
          onClick={() => setStep("fim")}
        >
          Pular por enquanto
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="eyebrow">Tema</p>
      <h1 className="page-title mt-2">Escolha o visual</h1>
      <p className="muted mt-2 text-sm leading-relaxed">
        Você pode alterar depois pelo ícone no painel.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          className={`rounded-xl border p-4 text-left ${
            tema === "light" ? "border-[var(--ink)]" : "border-[var(--line)]"
          }`}
          onClick={() => aplicarTema("light")}
        >
          <span className="text-2xl" aria-hidden>
            ☀
          </span>
          <p className="mt-2 font-semibold">Light</p>
        </button>
        <button
          type="button"
          className={`rounded-xl border p-4 text-left ${
            tema === "dark" ? "border-[var(--ink)]" : "border-[var(--line)]"
          }`}
          onClick={() => aplicarTema("dark")}
        >
          <span className="text-2xl" aria-hidden>
            ☾
          </span>
          <p className="mt-2 font-semibold">Dark</p>
        </button>
      </div>
      <button
        type="button"
        className="btn-primary mt-6 w-full"
        disabled={pending}
        onClick={continuarTema}
      >
        Continuar
      </button>
    </div>
  );
}
