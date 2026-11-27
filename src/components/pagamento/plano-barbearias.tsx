"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  atualizarPagoAte,
  listarHistoricoPagamento,
  listarMembrosBarbeariaSuperAdmin,
  type HistoricoPagamento,
  type MembroBarbeariaResumo,
} from "@/app/painel/actions";
import { linkPublicoBarbearia, linkPublicoMembro } from "@/lib/app-url";
import {
  statusPagamento,
  type StatusPagamento,
} from "@/lib/pagamento";
import { formatarPreco } from "@/lib/servicos-format";
import type { Barbearia } from "@/lib/types";

type PlanoBarbeariasProps = {
  barbearias: Barbearia[];
  selecionadaId?: string | null;
  onSelecionar?: (id: string | null) => void;
};

export function PlanoBarbearias({
  barbearias,
  selecionadaId = null,
  onSelecionar,
}: PlanoBarbeariasProps) {
  const selecionada =
    selecionadaId == null
      ? null
      : (barbearias.find((b) => b.id === selecionadaId) ?? null);

  if (selecionada) {
    return (
      <DetalheBarbearia
        barbearia={selecionada}
        onVoltar={() => onSelecionar?.(null)}
      />
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {barbearias.map((b) => (
        <PlanoCard
          key={b.id}
          barbearia={b}
          onAbrir={() => onSelecionar?.(b.id)}
        />
      ))}
    </ul>
  );
}

function labelStatusPlano(status: StatusPagamento) {
  if (status === "ok") return "Ok";
  if (status === "alerta") return "Vencido";
  return "Pausado";
}

function corTextoStatus(status: StatusPagamento) {
  if (status === "ok") return "text-emerald-400";
  if (status === "alerta") return "text-amber-300";
  return "text-rose-400";
}

function formatarDataBr(iso: string | null | undefined) {
  if (!iso) return "—";
  const soData = iso.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(soData)) {
    const [y, m, d] = soData.split("-");
    return `${d}/${m}/${y}`;
  }
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

function PlanoCard({
  barbearia,
  onAbrir,
}: {
  barbearia: Barbearia;
  onAbrir: () => void;
}) {
  const status = statusPagamento(barbearia.pago_ate);

  return (
    <li>
      <button
        type="button"
        onClick={onAbrir}
        className="flex w-full flex-col rounded-xl border border-[var(--line)] bg-[var(--paper)]/50 p-4 text-left transition hover:border-[var(--accent)]"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate font-display text-base font-semibold tracking-tight text-[var(--ink)]">
            {barbearia.nome}
          </p>
          <span
            className={`shrink-0 text-xs font-semibold uppercase tracking-[0.12em] ${corTextoStatus(status)}`}
          >
            {labelStatusPlano(status)}
          </span>
        </div>
        <p className="muted mt-3 text-xs">
          Pago até {formatarDataBr(barbearia.pago_ate)}
        </p>
      </button>
    </li>
  );
}

function CardRecolhivel({
  titulo,
  abertoInicial = true,
  extraHeader,
  children,
}: {
  titulo: string;
  abertoInicial?: boolean;
  extraHeader?: ReactNode;
  children: ReactNode;
}) {
  const [aberto, setAberto] = useState(abertoInicial);

  return (
    <section className="rounded-xl border border-[var(--line)] bg-[var(--paper)]/40">
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
          aria-expanded={aberto}
        >
          <h4 className="font-display text-base font-semibold tracking-tight text-[var(--ink)]">
            {titulo}
          </h4>
          <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
            {aberto ? "Recolher" : "Expandir"}
          </span>
        </button>
        {extraHeader}
      </div>
      {aberto ? (
        <div className="border-t border-[var(--line)] px-4 py-4">{children}</div>
      ) : null}
    </section>
  );
}

function DetalheBarbearia({
  barbearia,
  onVoltar,
}: {
  barbearia: Barbearia;
  onVoltar: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [pagoAte, setPagoAte] = useState(barbearia.pago_ate ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const [historico, setHistorico] = useState<HistoricoPagamento[]>([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(true);
  const [erroHistorico, setErroHistorico] = useState<string | null>(null);
  const [membros, setMembros] = useState<MembroBarbeariaResumo[]>([]);
  const [carregandoMembros, setCarregandoMembros] = useState(true);
  const [erroMembros, setErroMembros] = useState<string | null>(null);

  const status = statusPagamento(pagoAte || null);
  const linkPublico = barbearia.slug
    ? linkPublicoBarbearia(barbearia.slug)
    : "";

  useEffect(() => {
    let ativo = true;
    setCarregandoHistorico(true);
    setErroHistorico(null);
    listarHistoricoPagamento(barbearia.id).then((res) => {
      if (!ativo) return;
      setCarregandoHistorico(false);
      if (res.error) {
        setErroHistorico(res.error);
        setHistorico([]);
        return;
      }
      setHistorico(res.itens);
    });
    return () => {
      ativo = false;
    };
  }, [barbearia.id, barbearia.pago_ate]);

  useEffect(() => {
    let ativo = true;
    setCarregandoMembros(true);
    setErroMembros(null);
    listarMembrosBarbeariaSuperAdmin(barbearia.id).then((res) => {
      if (!ativo) return;
      setCarregandoMembros(false);
      if (res.error) {
        setErroMembros(res.error);
        setMembros([]);
        return;
      }
      setMembros(res.itens);
    });
    return () => {
      ativo = false;
    };
  }, [barbearia.id]);

  function salvar() {
    setMsg(null);
    startTransition(async () => {
      const result = await atualizarPagoAte(barbearia.id, pagoAte);
      setMsg(result.error ?? "Salvo.");
      if (!result.error) {
        const hist = await listarHistoricoPagamento(barbearia.id);
        if (!hist.error) setHistorico(hist.itens);
        router.refresh();
      }
    });
  }

  const info: { label: string; valor: string }[] = [
    { label: "Responsável", valor: barbearia.nome_responsavel || "—" },
    { label: "Slug", valor: barbearia.slug || "—" },
    { label: "WhatsApp", valor: barbearia.whatsapp || "—" },
    { label: "E-mail", valor: barbearia.email || "—" },
    {
      label: "Cadastrada em",
      valor: formatarDataBr(barbearia.criado_em),
    },
    {
      label: "Atualizada em",
      valor: formatarDataBr(barbearia.atualizado_em),
    },
  ];

  return (
    <div className="space-y-5 animate-enter">
      <button
        type="button"
        onClick={onVoltar}
        className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-soft)] transition hover:border-[var(--accent)] hover:text-[var(--ink)]"
      >
        ← Voltar
      </button>

      <CardRecolhivel
        titulo={barbearia.nome}
        abertoInicial={false}
        extraHeader={
          <span
            className={`shrink-0 text-xs font-semibold uppercase tracking-[0.12em] ${corTextoStatus(status)}`}
          >
            {labelStatusPlano(status)}
          </span>
        }
      >
        <div className="flex flex-wrap items-start gap-4">
          {barbearia.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={barbearia.logo_url}
              alt=""
              className="h-16 w-auto max-w-[140px] object-contain"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            {linkPublico ? (
              <a
                href={linkPublico}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block break-all text-sm text-[var(--accent)] hover:underline"
              >
                {linkPublico}
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Informações
          </p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {info.map((item) => (
              <div key={item.label}>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                  {item.label}
                </dt>
                <dd className="mt-1 text-sm text-[var(--ink)]">{item.valor}</dd>
              </div>
            ))}
          </dl>
          {barbearia.sobre ? (
            <p className="muted mt-4 text-sm leading-relaxed">{barbearia.sobre}</p>
          ) : null}
        </div>

        <div className="mt-6 border-t border-[var(--line)] pt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Plano · Pago até
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label className="label" htmlFor={`pago-detalhe-${barbearia.id}`}>
                Pago até
              </label>
              <input
                id={`pago-detalhe-${barbearia.id}`}
                type="date"
                className="input-field mt-1.5 w-full"
                value={pagoAte}
                onChange={(e) => setPagoAte(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn-primary sm:w-auto"
              disabled={pending || !pagoAte}
              onClick={salvar}
            >
              {pending ? "…" : "Salvar"}
            </button>
          </div>
          {msg ? <p className="mt-2 text-xs text-[var(--muted)]">{msg}</p> : null}
        </div>
      </CardRecolhivel>

      <CardRecolhivel titulo="Histórico de pagamento" abertoInicial={false}>
        {carregandoHistorico ? (
          <p className="muted text-sm">Carregando…</p>
        ) : erroHistorico ? (
          <p className="text-sm text-[var(--danger)]">{erroHistorico}</p>
        ) : historico.length === 0 ? (
          <p className="muted text-sm">
            Nenhum registro ainda. Ao salvar uma nova data de plano, o histórico
            aparece aqui.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {historico.map((h) => (
              <li key={h.id} className="py-3 text-sm">
                <p className="text-[var(--ink)]">
                  {formatarDataBr(h.pago_ate_anterior)} →{" "}
                  <span className="font-semibold">
                    {formatarDataBr(h.pago_ate_novo)}
                  </span>
                  {h.valor != null && Number.isFinite(h.valor) ? (
                    <span className="ml-2 font-semibold text-[var(--accent)]">
                      {formatarPreco(h.valor)}
                    </span>
                  ) : null}
                </p>
                <p className="muted text-xs">
                  Alterado em {formatarDataBr(h.criado_em)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardRecolhivel>

      <CardRecolhivel titulo="Funcionários" abertoInicial>
        {carregandoMembros ? (
          <p className="muted text-sm">Carregando…</p>
        ) : erroMembros ? (
          <p className="text-sm text-[var(--danger)]">{erroMembros}</p>
        ) : membros.length === 0 ? (
          <p className="muted text-sm">Nenhum usuário nesta barbearia.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {membros.map((m) => {
              const linkMembro =
                barbearia.slug && m.slug
                  ? linkPublicoMembro(barbearia.slug, m.slug)
                  : null;
              return (
                <li
                  key={m.id}
                  className="rounded-xl border border-[var(--line)] bg-[var(--paper)]/50 px-4 py-3"
                >
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div className="min-w-[10rem] flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-display text-base font-semibold tracking-tight text-[var(--ink)]">
                          {m.nome}
                        </p>
                        {m.pausado ? (
                          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.1em] text-rose-400">
                            Pausado
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="min-w-[7rem]">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                        Papel
                      </p>
                      <p className="mt-0.5 text-sm capitalize text-[var(--ink)]">
                        {m.papel}
                        {m.papel === "funcionario" && m.pode_ver_todos
                          ? " · ver todos"
                          : ""}
                      </p>
                    </div>
                    <div className="min-w-[7rem]">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                        Telefone
                      </p>
                      <p className="mt-0.5 text-sm text-[var(--ink)]">
                        {m.telefone || "—"}
                      </p>
                    </div>
                    <div className="min-w-[5rem]">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                        Na equipe
                      </p>
                      <p className="mt-0.5 text-sm text-[var(--ink)]">
                        {m.aparece_na_equipe ? "Sim" : "Não"}
                      </p>
                    </div>
                    <div className="min-w-[6rem]">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                        Cadastro
                      </p>
                      <p className="mt-0.5 text-sm text-[var(--ink)]">
                        {formatarDataBr(m.criado_em)}
                      </p>
                    </div>
                    {linkMembro ? (
                      <a
                        href={linkMembro}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto text-xs font-semibold uppercase tracking-[0.1em] text-[var(--accent)] hover:underline"
                      >
                        Link público
                      </a>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardRecolhivel>
    </div>
  );
}
