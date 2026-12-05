"use client";

import { useActionState, useEffect, useState } from "react";
import {
  atualizarFundoPainel,
  atualizarTemaMarca,
  type FormState,
} from "@/app/painel/actions";
import { FundoPainelPicker } from "@/components/configuracoes/fundo-painel-picker";
import { TemaMarcaPicker } from "@/components/configuracoes/tema-marca-picker";
import { TemaPersonalizar } from "@/components/configuracoes/tema-personalizar";
import { cssFundoPainel } from "@/lib/fundos-painel";
import {
  coresFromVars,
  estiloTemaMarca,
  getTemaMarca,
  type TemaCoresCustom,
  type TemaMarca,
  type TemaMarcaId,
} from "@/lib/temas-marca";

const initial: FormState = { error: null, ok: false };

type TemaFormProps = {
  temaAtual: TemaMarcaId;
  coresAtuais: TemaCoresCustom | null;
  fundoAtual?: string | null;
  /** Por padrão salva na barbearia; o super admin passa as ações da plataforma. */
  acaoTema?: (prev: FormState, fd: FormData) => Promise<FormState>;
  acaoFundo?: (prev: FormState, fd: FormData) => Promise<FormState>;
  /** Quando definido, desliga o envio de imagem e oferece este fundo como padrão. */
  fundoPadrao?: string;
};

type Aba = "prontos" | "personalizar" | "fundo";
type TemaPresetId = TemaMarca["id"];

async function redimensionarFundo(file: File, maxLado = 1920): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const maior = Math.max(bitmap.width, bitmap.height);
  const escala = maior > maxLado ? maxLado / maior : 1;
  const width = Math.max(1, Math.round(bitmap.width * escala));
  const height = Math.max(1, Math.round(bitmap.height * escala));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.88),
  );
  if (!blob) return file;
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", {
    type: "image/jpeg",
  });
}

export function TemaForm({
  temaAtual,
  coresAtuais,
  fundoAtual = null,
  acaoTema = atualizarTemaMarca,
  acaoFundo = atualizarFundoPainel,
  fundoPadrao,
}: TemaFormProps) {
  const [stateTema, formActionTema, pendingTema] = useActionState(
    acaoTema,
    initial,
  );
  const [stateFundo, formActionFundo, pendingFundo] = useActionState(
    acaoFundo,
    initial,
  );

  const seed =
    temaAtual === "personalizado" && coresAtuais
      ? coresAtuais
      : coresFromVars(
          getTemaMarca(
            temaAtual === "personalizado" ? "classico" : temaAtual,
          ).vars,
        );

  const [aba, setAba] = useState<Aba>(
    temaAtual === "personalizado" ? "personalizar" : "prontos",
  );
  const [temaMarca, setTemaMarca] = useState<TemaPresetId>(
    temaAtual === "personalizado" ? "classico" : temaAtual,
  );
  const [cores, setCores] = useState<TemaCoresCustom>(seed);
  const [fundoValor, setFundoValor] = useState(fundoAtual || "atelier");
  const [fundoArquivo, setFundoArquivo] = useState<File | null>(null);
  /** Tema de cores realmente ativo no painel (só muda de verdade ao salvar / preview da aba). */
  const [temaSalvoPreview, setTemaSalvoPreview] = useState<TemaMarcaId>(temaAtual);

  useEffect(() => {
    // Preview de cores:
    // - Temas prontos: mostra o preset selecionado
    // - Meu tema: preview só das cores custom (não troca o preset salvo até Salvar)
    // - Fundo: mantém o último preview de cores
    if (aba === "fundo") return;

    const idPreview: TemaMarcaId =
      aba === "personalizar" ? "personalizado" : temaMarca;
    const estilo = estiloTemaMarca(
      idPreview,
      aba === "personalizar" ? cores : null,
    );
    const alvos = [
      document.documentElement,
      document.querySelector<HTMLElement>("[data-tema-marca]"),
    ].filter(Boolean) as HTMLElement[];

    alvos.forEach((alvo) => {
      Object.entries(estilo).forEach(([chave, valor]) => {
        alvo.style.setProperty(chave, String(valor));
      });
      if (alvo.dataset) alvo.dataset.temaMarca = idPreview;
    });
  }, [
    aba,
    temaMarca,
    cores.ink,
    cores.paper,
    cores.paperElevated,
    cores.accent,
    cores.onAccent,
  ]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--painel-fundo",
      cssFundoPainel(fundoValor),
    );
  }, [fundoValor]);

  function irParaProntos() {
    setAba("prontos");
  }

  function irParaPersonalizar() {
    // Sempre parte do tema pronto selecionado — não reaproveita
    // tema_cores antigo do banco quando o tema salvo é um preset.
    if (aba === "prontos") {
      setCores(coresFromVars(getTemaMarca(temaMarca).vars));
    } else if (
      aba !== "personalizar" &&
      temaSalvoPreview === "personalizado" &&
      coresAtuais
    ) {
      setCores(coresAtuais);
    }
    setAba("personalizar");
  }

  const abas: { id: Aba; label: string; onClick: () => void }[] = [
    { id: "prontos", label: "Temas prontos", onClick: irParaProntos },
    { id: "personalizar", label: "Personalizar tema", onClick: irParaPersonalizar },
    {
      id: "fundo",
      label: "Imagem de fundo",
      onClick: () => setAba("fundo"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="mx-auto flex max-w-xl flex-col gap-1 rounded-2xl border border-[color-mix(in_srgb,var(--line)_55%,transparent)] bg-[color-mix(in_srgb,var(--paper-elevated)_40%,transparent)] p-1 backdrop-blur-md sm:flex-row">
        {abas.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              aba === item.id
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {aba === "prontos" ? (
        <form
          action={(fd) => {
            fd.set("tema_marca", temaMarca);
            setTemaSalvoPreview(temaMarca);
            formActionTema(fd);
          }}
          className="space-y-6"
        >
          <TemaMarcaPicker value={temaMarca} onChange={setTemaMarca} />

          {stateTema.error ? (
            <p className="text-center text-sm font-medium text-[var(--danger)]">
              {stateTema.error}
            </p>
          ) : null}
          {stateTema.ok ? (
            <p className="text-center text-sm font-medium text-emerald-700">
              Tema salvo.
            </p>
          ) : null}

          <div className="flex justify-center pb-2">
            <button
              type="submit"
              className="btn-primary min-w-40"
              disabled={pendingTema}
            >
              {pendingTema ? "Salvando…" : "Salvar"}
            </button>
          </div>
        </form>
      ) : null}

      {aba === "personalizar" ? (
        <form
          action={(fd) => {
            fd.set("tema_marca", "personalizado");
            fd.set("tema_cores", JSON.stringify(cores));
            setTemaSalvoPreview("personalizado");
            formActionTema(fd);
          }}
          className="space-y-6"
        >
          <TemaPersonalizar value={cores} onChange={setCores} />

          {stateTema.error ? (
            <p className="text-center text-sm font-medium text-[var(--danger)]">
              {stateTema.error}
            </p>
          ) : null}
          {stateTema.ok ? (
            <p className="text-center text-sm font-medium text-emerald-700">
              Tema salvo.
            </p>
          ) : null}

          <div className="flex justify-center pb-2">
            <button
              type="submit"
              className="btn-primary min-w-40"
              disabled={pendingTema}
            >
              {pendingTema ? "Salvando…" : "Salvar"}
            </button>
          </div>
        </form>
      ) : null}

      {aba === "fundo" ? (
        <form
          action={async (fd) => {
            if (fundoArquivo) {
              const preparado = await redimensionarFundo(fundoArquivo);
              fd.set("fundo_arquivo", preparado);
              fd.set("fundo_painel", "custom");
            } else {
              fd.set("fundo_painel", fundoValor);
            }
            formActionFundo(fd);
          }}
          className="space-y-6"
        >
          <FundoPainelPicker
            value={fundoValor}
            onChange={setFundoValor}
            onFileChange={setFundoArquivo}
            fundoPadrao={fundoPadrao}
          />

          {stateFundo.error ? (
            <p className="text-center text-sm font-medium text-[var(--danger)]">
              {stateFundo.error}
            </p>
          ) : null}
          {stateFundo.ok ? (
            <p className="text-center text-sm font-medium text-emerald-700">
              Imagem de fundo salva.
            </p>
          ) : null}

          <div className="flex justify-center pb-2">
            <button
              type="submit"
              className="btn-primary min-w-40"
              disabled={pendingFundo}
            >
              {pendingFundo ? "Salvando…" : "Salvar"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
