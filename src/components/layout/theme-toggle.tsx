"use client";

import { useEffect, useState, useTransition } from "react";
import { atualizarTemaOnboarding } from "@/app/convite/[token]/actions";
import type { TemaUsuario } from "@/lib/types";

type ThemeToggleProps = {
  temaInicial: TemaUsuario;
};

export function ThemeToggle({ temaInicial }: ThemeToggleProps) {
  const [tema, setTema] = useState<TemaUsuario>(temaInicial);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", tema === "dark");
  }, [tema]);

  function trocar() {
    const novo: TemaUsuario = tema === "light" ? "dark" : "light";
    setTema(novo);
    startTransition(async () => {
      await atualizarTemaOnboarding(novo);
    });
  }

  return (
    <button
      type="button"
      onClick={trocar}
      disabled={pending}
      className="btn-ghost px-3"
      aria-label="Alternar tema"
      title={tema === "light" ? "Ativar dark" : "Ativar light"}
    >
      {tema === "light" ? "☾" : "☀"}
    </button>
  );
}
