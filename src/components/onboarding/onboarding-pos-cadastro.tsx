"use client";

import { useEffect, useState, useTransition } from "react";
import { atualizarTemaMarcaOnboarding } from "@/app/convite/[token]/actions";
import { TemaMarcaCarousel } from "@/components/configuracoes/tema-marca-carousel";
import { GerarConviteFuncionario } from "@/components/convites/gerar-convite-funcionario";
import { ConfettiFinale } from "@/components/onboarding/confetti-finale";
import { estiloTemaMarca, type TemaMarcaId } from "@/lib/temas-marca";
import type { PapelUsuario } from "@/lib/types";

type Props = {
  papel: PapelUsuario;
};

export function OnboardingPosCadastro({ papel }: Props) {
  const isAdmin = papel === "admin";
  const [step, setStep] = useState<"tema" | "equipe" | "fim">(
    isAdmin ? "tema" : "fim",
  );
  const [temaMarca, setTemaMarca] = useState<TemaMarcaId>("classico");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const estilo = estiloTemaMarca(temaMarca);
    const alvos = [
      document.documentElement,
      document.querySelector<HTMLElement>("[data-tema-marca]"),
    ].filter(Boolean) as HTMLElement[];

    alvos.forEach((alvo) => {
      Object.entries(estilo).forEach(([chave, valor]) => {
        alvo.style.setProperty(chave, String(valor));
      });
    });
  }, [temaMarca]);

  function continuarTema() {
    startTransition(async () => {
      await atualizarTemaMarcaOnboarding(temaMarca);
      setStep("equipe");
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
      <p className="eyebrow">Identidade</p>
      <h1 className="page-title mt-2">Escolha o visual da barbearia</h1>
      <p className="muted mt-2 text-sm leading-relaxed">
        Define as cores do painel e da página que o cliente vê. Você pode mudar
        depois em Tema.
      </p>
      <div className="mt-6">
        <TemaMarcaCarousel value={temaMarca} onChange={setTemaMarca} />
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
