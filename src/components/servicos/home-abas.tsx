"use client";

import { useState, type ReactNode } from "react";
import { MembroCard } from "@/components/equipe/membro-card";
import { MembroPublicoCard } from "@/components/publico/membro-publico-card";
import { ServicoCard } from "@/components/servicos/servico-card";
import { formatarPreco } from "@/lib/servicos-format";
import type { MembroPublico } from "@/lib/publico";
import type { Servico, Usuario } from "@/lib/types";

type AbaId = "sobre" | "servicos" | "produtos" | "equipe";

type EquipePainel = {
  tipo: "painel";
  membros: Usuario[];
  barbeariaSlug: string | null;
  /** ids que podem ver o botão de link público */
  linkPublicoIds: string[];
  /** ids com botão Agenda (admin vê todos; funcionário só o próprio) */
  agendaIds?: string[];
  vazia?: string;
};

type EquipePublica = {
  tipo: "publico";
  membros: MembroPublico[];
  whatsapp?: string | null;
  vazia?: string;
};

type HomeAbasProps = {
  sobre: ReactNode;
  cortes: Servico[];
  produtos: Servico[];
  equipe?: EquipePainel | EquipePublica | null;
  /** Quais abas mostrar. Padrão: todas. */
  abasVisiveis?: AbaId[];
  /** Rótulo da aba "sobre" (ex.: Profissional). */
  labelSobre?: string;
  abaInicial?: AbaId;
  /** Conteúdo fixo acima das abas (ex.: logo). No celular, cabeçalho e abas ficam presos no topo. */
  cabecalho?: ReactNode;
};

const ABAS_TODAS: { id: AbaId; label: string }[] = [
  { id: "sobre", label: "Sobre" },
  { id: "servicos", label: "Serviços" },
  { id: "produtos", label: "Produtos" },
  { id: "equipe", label: "Equipe" },
];

export function HomeAbas({
  sobre,
  cortes,
  produtos,
  equipe = null,
  abasVisiveis,
  labelSobre = "Sobre",
  abaInicial = "sobre",
  cabecalho,
}: HomeAbasProps) {
  const abas = ABAS_TODAS.filter((item) => {
    if (abasVisiveis && !abasVisiveis.includes(item.id)) return false;
    if (item.id === "equipe" && !equipe) return false;
    return true;
  }).map((item) =>
    item.id === "sobre" ? { ...item, label: labelSobre } : item,
  );

  const inicial = abas.some((a) => a.id === abaInicial)
    ? abaInicial
    : (abas[0]?.id ?? "sobre");
  const [aba, setAba] = useState<AbaId>(inicial);

  return (
    <div
      className={`mx-auto w-full max-w-6xl ${cabecalho ? "" : "mt-6 sm:mt-8"}`}
    >
      <div
        className={
          cabecalho
            ? "max-lg:sticky max-lg:top-0 max-lg:z-10 max-lg:-mx-3 max-lg:border-b max-lg:border-[var(--line)] max-lg:bg-[color-mix(in_srgb,var(--paper-elevated)_92%,transparent)] max-lg:px-3 max-lg:backdrop-blur-md sm:max-lg:-mx-4 sm:max-lg:px-4"
            : undefined
        }
      >
        {cabecalho ? (
          <div className="flex w-full justify-center pt-2 lg:pt-0">
            {cabecalho}
          </div>
        ) : null}
      <div
        className={`flex flex-nowrap items-center justify-center gap-1.5 border-b border-[var(--line)] pb-3 sm:flex-wrap sm:gap-2 ${
          cabecalho ? "mt-2 max-lg:border-b-0 max-lg:pb-2 lg:mt-6" : ""
        }`}
        role="tablist"
        aria-label="Seções"
      >
        {abas.map((item) => {
          const ativo = item.id === aba;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={ativo}
              onClick={() => setAba(item.id)}
              className={`min-w-0 flex-1 truncate rounded-full px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] transition sm:flex-none sm:px-5 sm:py-2.5 sm:text-xs sm:tracking-[0.14em] ${
                ativo
                  ? "text-[var(--on-accent)]"
                  : "border border-[var(--line)] text-[var(--ink)] hover:border-[color-mix(in_srgb,var(--accent)_50%,var(--line))]"
              }`}
              style={ativo ? { background: "var(--accent)" } : undefined}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      </div>

      <div className="mt-6" role="tabpanel">
        {aba === "sobre" ? sobre : null}
        {aba === "servicos" ? <ListaServicos itens={cortes} /> : null}
        {aba === "produtos" ? <GradeProdutos itens={produtos} /> : null}
        {aba === "equipe" && equipe ? <PainelEquipe equipe={equipe} /> : null}
      </div>
    </div>
  );
}

function PainelEquipe({ equipe }: { equipe: EquipePainel | EquipePublica }) {
  const vazia =
    equipe.vazia ??
    (equipe.tipo === "painel"
      ? "Ninguém aparece na equipe ainda. No perfil, o admin pode marcar “aparecer na equipe”."
      : "Equipe em breve.");

  if (equipe.membros.length === 0) {
    return (
      <p className="muted mx-auto max-w-sm text-center text-sm">{vazia}</p>
    );
  }

  if (equipe.tipo === "publico") {
    return (
      <div className="mx-auto grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {equipe.membros.map((membro) => (
          <MembroPublicoCard
            key={membro.id}
            membro={membro}
            whatsapp={equipe.whatsapp}
          />
        ))}
      </div>
    );
  }

  const podeVer = new Set(equipe.linkPublicoIds);
  const podeAgenda = new Set(equipe.agendaIds ?? []);

  return (
    <div className="mx-auto grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {equipe.membros.map((membro) => (
        <MembroCard
          key={membro.id}
          membro={membro}
          barbeariaSlug={equipe.barbeariaSlug}
          mostrarLinkPublico={podeVer.has(membro.id)}
          mostrarAgenda={podeAgenda.has(membro.id)}
        />
      ))}
    </div>
  );
}

function ListaServicos({ itens }: { itens: Servico[] }) {
  if (itens.length === 0) {
    return (
      <p className="muted mx-auto max-w-sm text-center text-sm">
        Nenhum serviço cadastrado ainda.
      </p>
    );
  }

  return (
    <ul className="mx-auto w-full max-w-xl">
      {itens.map((item, i) => (
        <li
          key={item.id}
          className={`flex items-baseline justify-between gap-4 py-3.5 text-[15px] sm:text-base ${
            i < itens.length - 1 ? "border-b border-[var(--line)]" : ""
          }`}
        >
          <span className="min-w-0 text-[var(--ink)]">{item.nome}</span>
          <span className="shrink-0 font-medium tabular-nums text-[color-mix(in_srgb,var(--accent)_40%,var(--ink)_60%)]">
            {formatarPreco(item.preco)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function GradeProdutos({ itens }: { itens: Servico[] }) {
  if (itens.length === 0) {
    return (
      <p className="muted mx-auto max-w-sm text-center text-sm">
        Nenhum produto cadastrado ainda.
      </p>
    );
  }

  return (
    <div className="mx-auto grid max-w-[52rem] grid-cols-2 justify-items-center gap-3 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4">
      {itens.map((item) => (
        <ServicoCard key={item.id} item={item} comImagem />
      ))}
    </div>
  );
}
