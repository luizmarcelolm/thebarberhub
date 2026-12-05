"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/app/login/actions";

type GuardaVoltarProps = {
  /** Tela inicial do perfil: o "voltar" do celular pergunta se quer sair. */
  ehRaiz: boolean;
  /** Para onde o "voltar" do celular leva nas demais telas. */
  paiHref: string | null;
  pathname: string;
};

/**
 * Controla o botão "voltar" do celular dentro do painel:
 * - tela inicial: abre o aviso "Sair do aplicativo?";
 * - demais telas: volta para a tela pai (não sai do app).
 * Só vale no layout de celular (< 1024px); no notebook o navegador segue normal.
 */
export function GuardaVoltar({ ehRaiz, paiHref, pathname }: GuardaVoltarProps) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(max-width: 1023px)").matches) return;

    // Entrada "sentinela": o botão voltar consome esta entrada, não a página.
    if (!window.history.state?.tbhGuarda) {
      window.history.pushState({ tbhGuarda: true }, "", window.location.href);
    }

    function aoVoltar(e: PopStateEvent) {
      // Avançar de volta para a sentinela não conta como "voltar".
      if (e.state?.tbhGuarda) return;
      if (ehRaiz) {
        setAberto(true);
        window.history.pushState({ tbhGuarda: true }, "", window.location.href);
      } else if (paiHref) {
        router.replace(paiHref);
      }
    }

    window.addEventListener("popstate", aoVoltar);
    return () => window.removeEventListener("popstate", aoVoltar);
  }, [ehRaiz, paiHref, pathname, router]);

  if (!aberto) return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sair-app-titulo"
      onClick={() => setAberto(false)}
    >
      <div
        className="animate-enter w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--paper-elevated)] p-6 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)] pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--accent)]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-7"
            aria-hidden
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>
        <h2
          id="sair-app-titulo"
          className="mt-4 font-display text-xl font-semibold tracking-tight text-[var(--ink)]"
        >
          Sair do aplicativo?
        </h2>
        <p className="muted mt-2 text-sm leading-relaxed">
          Você será desconectado e voltará para a tela de login.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            className="btn-primary w-full"
            onClick={() => setAberto(false)}
          >
            Continuar no app
          </button>
          <form action={logout}>
            <button type="submit" className="btn-ghost w-full">
              Sair
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/** Botão "Voltar" no topo das telas onde o usuário edita/salva (celular). */
export function BarraVoltar({ href }: { href: string }) {
  return (
    <div className="border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_92%,transparent)] px-2 backdrop-blur-md lg:hidden">
      <Link
        href={href}
        replace
        className="inline-flex items-center gap-1 rounded-lg px-2 py-2.5 text-sm font-semibold text-[var(--ink-soft)] transition hover:text-[var(--ink)]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden
        >
          <polyline points="14 6 8 12 14 18" />
        </svg>
        Voltar
      </Link>
    </div>
  );
}
