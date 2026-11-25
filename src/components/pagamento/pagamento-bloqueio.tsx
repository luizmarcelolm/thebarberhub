"use client";

import { useEffect, useState } from "react";
import { logout } from "@/app/login/actions";
import { MENSAGEM_PAGAMENTO } from "@/lib/pagamento";

type PagamentoBloqueioProps = {
  mostrarModalLogin?: boolean;
  barbeariaNome?: string | null;
};

export function PagamentoBloqueio({
  mostrarModalLogin = false,
  barbeariaNome,
}: PagamentoBloqueioProps) {
  const [modalAberto, setModalAberto] = useState(mostrarModalLogin);

  useEffect(() => {
    if (mostrarModalLogin) setModalAberto(true);
  }, [mostrarModalLogin]);

  return (
    <>
      {modalAberto ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 px-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pagamento-bloqueio-titulo"
        >
          <div className="surface animate-enter w-full max-w-md p-6 sm:p-8">
            <p className="eyebrow">Pagamento</p>
            <h2
              id="pagamento-bloqueio-titulo"
              className="page-title mt-2 text-2xl"
            >
              Acesso suspenso
            </h2>
            <p className="muted mt-3 text-[15px] leading-relaxed">
              {MENSAGEM_PAGAMENTO.bloqueado}
            </p>
            <button
              type="button"
              className="btn-primary mt-6 w-full"
              onClick={() => setModalAberto(false)}
            >
              Continuar
            </button>
          </div>
        </div>
      ) : null}

      <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col justify-center px-6 py-16">
        <p className="eyebrow">Plano</p>
        <h1 className="page-title mt-2">Painel bloqueado</h1>
        {barbeariaNome ? (
          <p className="mt-2 text-sm font-medium text-[var(--ink-soft)]">
            {barbeariaNome}
          </p>
        ) : null}
        <p className="muted mt-4 text-[15px] leading-relaxed">
          {MENSAGEM_PAGAMENTO.bloqueado}
        </p>
        <form action={logout} className="mt-8">
          <button type="submit" className="btn-primary">
            Sair
          </button>
        </form>
      </main>
    </>
  );
}
