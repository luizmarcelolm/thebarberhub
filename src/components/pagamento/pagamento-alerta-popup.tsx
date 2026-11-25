"use client";

import { useEffect, useState } from "react";
import {
  chaveAlertaVisto,
  MENSAGEM_PAGAMENTO,
} from "@/lib/pagamento";

type PagamentoAlertaPopupProps = {
  barbeariaId: string;
  pagoAte: string;
};

export function PagamentoAlertaPopup({
  barbeariaId,
  pagoAte,
}: PagamentoAlertaPopupProps) {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const key = chaveAlertaVisto(barbeariaId, pagoAte);
    try {
      if (localStorage.getItem(key)) return;
      setAberto(true);
    } catch {
      setAberto(true);
    }
  }, [barbeariaId, pagoAte]);

  function fechar() {
    const key = chaveAlertaVisto(barbeariaId, pagoAte);
    try {
      localStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
    setAberto(false);
  }

  if (!aberto) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 px-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pagamento-alerta-titulo"
    >
      <div className="surface animate-enter w-full max-w-md p-6 sm:p-8">
        <p className="eyebrow">Atenção</p>
        <h2
          id="pagamento-alerta-titulo"
          className="page-title mt-2 text-2xl"
        >
          Plano vencido
        </h2>
        <p className="muted mt-3 text-[15px] leading-relaxed">
          {MENSAGEM_PAGAMENTO.alerta}
        </p>
        <button type="button" className="btn-primary mt-6 w-full" onClick={fechar}>
          Entendi
        </button>
      </div>
    </div>
  );
}
