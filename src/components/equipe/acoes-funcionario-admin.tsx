"use client";

import { useState, useTransition } from "react";
import {
  alternarPausaFuncionario,
  excluirFuncionario,
} from "@/app/painel/equipe/actions";
import type { Usuario } from "@/lib/types";

type AcoesFuncionarioAdminProps = {
  funcionario: Usuario;
  className?: string;
};

type ModalConfirmacao = {
  titulo: string;
  texto: string;
  confirmarLabel: string;
  perigo?: boolean;
  onConfirmar: () => void;
};

export function AcoesFuncionarioAdmin({
  funcionario,
  className,
}: AcoesFuncionarioAdminProps) {
  const [pending, start] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalConfirmacao | null>(null);

  function abrirPausa() {
    setErro(null);
    if (funcionario.pausado) {
      setModal({
        titulo: "Reativar funcionário",
        texto: `Reativar “${funcionario.nome}”? O acesso ao painel volta a funcionar e a pessoa pode aparecer na equipe de novo.`,
        confirmarLabel: "Sim, reativar",
        onConfirmar: () => {
          setModal(null);
          start(async () => {
            const res = await alternarPausaFuncionario(funcionario.id);
            if (res.error) setErro(res.error);
          });
        },
      });
      return;
    }

    setModal({
      titulo: "Pausar funcionário",
      texto: `Tem certeza que deseja pausar “${funcionario.nome}”? A pessoa sai da equipe pública e não consegue mais acessar o painel até ser reativada.`,
      confirmarLabel: "Sim, pausar",
      perigo: true,
      onConfirmar: () => {
        setModal(null);
        start(async () => {
          const res = await alternarPausaFuncionario(funcionario.id);
          if (res.error) setErro(res.error);
        });
      },
    });
  }

  function abrirExcluir() {
    setErro(null);
    setModal({
      titulo: "Excluir funcionário",
      texto: `Excluir permanentemente “${funcionario.nome}”? Esta ação não pode ser desfeita e remove o acesso à conta.`,
      confirmarLabel: "Sim, excluir",
      perigo: true,
      onConfirmar: () => {
        setModal(null);
        start(async () => {
          const res = await excluirFuncionario(funcionario.id);
          if (res.error) setErro(res.error);
        });
      },
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={abrirPausa}
        className={className}
      >
        {funcionario.pausado ? "Reativar" : "Pausar"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={abrirExcluir}
        className={`${className} border-red-500/50 text-red-400 hover:border-red-400`}
      >
        Excluir
      </button>
      {erro ? (
        <p className="w-full text-center text-sm text-[var(--danger)]">{erro}</p>
      ) : null}

      {modal ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-func-titulo"
        >
          <div className="surface animate-enter w-full max-w-md p-6 sm:p-8">
            <p className="eyebrow">Confirmação</p>
            <h2
              id="confirm-func-titulo"
              className="page-title mt-2 text-2xl"
            >
              {modal.titulo}
            </h2>
            <p className="muted mt-3 text-[15px] leading-relaxed">
              {modal.texto}
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={pending}
                className="btn-ghost"
                onClick={() => setModal(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={pending}
                className={
                  modal.perigo
                    ? "inline-flex items-center justify-center rounded-lg border border-red-500/40 bg-red-500/15 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/25"
                    : "btn-primary"
                }
                onClick={modal.onConfirmar}
              >
                {pending ? "Aguarde…" : modal.confirmarLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
