"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/marketing/brand-logo";
import { BarbeariaAtivaBanner } from "@/components/layout/barbearia-ativa-banner";
import { BarraVoltar, GuardaVoltar } from "@/components/layout/voltar-app";
import { PagamentoBell } from "@/components/pagamento/pagamento-bell";
import { PainelSkeleton } from "@/components/ui/painel-skeleton";
import { logout } from "@/app/login/actions";
import type { StatusPagamento } from "@/lib/pagamento";
import { cssFundoPainel } from "@/lib/fundos-painel";
import { estiloTemaMarca, type TemaCoresCustom } from "@/lib/temas-marca";
import type { TemaMarcaId } from "@/lib/types";

const MENU_STORAGE_KEY = "painel-menu-recolhido";

/** Telas da plataforma (super admin), fora do contexto de uma barbearia. */
const ROTAS_PLATAFORMA = [
  "/painel/dashboard",
  "/painel/aparencia",
];

/** Telas onde o usuário edita/salva: ganham o botão "Voltar" no topo (celular). */
const ROTAS_COM_VOLTAR = [
  "/painel/tema",
  "/painel/aparencia",
  "/painel/configuracoes",
  "/painel/servicos",
  "/painel/links",
  "/painel/equipe",
  "/painel/agenda", // inclui /painel/agenda/avulso
];

type PainelShellProps = {
  userEmail: string;
  papel: string;
  showBarbeariaNav: boolean;
  pagamentoStatus?: StatusPagamento;
  temaMarca?: TemaMarcaId | null;
  temaCores?: TemaCoresCustom | null;
  fundoPainelUrl?: string | null;
  barbeariaSelecionadaId?: string | null;
  barbeariaSelecionadaNome?: string | null;
  children: React.ReactNode;
};

type NavIconName =
  | "dashboard"
  | "home"
  | "equipe"
  | "servicos"
  | "tema"
  | "config"
  | "links"
  | "agenda"
  | "barbearias"
  | "receita";

type NavItem = {
  href: string;
  label: string;
  icon: NavIconName;
  /** Barra de baixo: o item fica ativo em qualquer uma destas rotas. */
  grupo?: string[];
};

type NavSubItem = {
  href: string;
  label: string;
};

export function PainelShell({
  userEmail,
  papel,
  showBarbeariaNav,
  pagamentoStatus = "ok",
  temaMarca,
  temaCores = null,
  fundoPainelUrl = null,
  barbeariaSelecionadaId = null,
  barbeariaSelecionadaNome = null,
  children,
}: PainelShellProps) {
  const pathname = usePathname();
  const isSuperAdmin = papel === "super_admin";
  const isAdmin = papel === "admin" || isSuperAdmin;
  const isFuncionario = papel === "funcionario";
  // Preferência do usuário (salva no navegador). Só vale em telas >= 1024px;
  // abaixo disso o menu é uma gaveta (sempre expandida).
  const [recolhidoPref, setRecolhidoPref] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const recolhido = recolhidoPref && isDesktop;
  const [navPendente, setNavPendente] = useState(false);
  const configAbertaPorRota = pathname.startsWith("/painel/configuracoes");
  const agendaAbertaPorRota = pathname.startsWith("/painel/agenda");
  const [configAberta, setConfigAberta] = useState(configAbertaPorRota);
  const [agendaAberta, setAgendaAberta] = useState(agendaAbertaPorRota);

  useEffect(() => {
    if (configAbertaPorRota) setConfigAberta(true);
  }, [configAbertaPorRota]);

  useEffect(() => {
    if (agendaAbertaPorRota) setAgendaAberta(true);
  }, [agendaAbertaPorRota]);

  useEffect(() => {
    setNavPendente(false);
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const atualizar = () => setIsDesktop(mq.matches);
    atualizar();
    mq.addEventListener("change", atualizar);
    return () => mq.removeEventListener("change", atualizar);
  }, []);

  useEffect(() => {
    const estilo = estiloTemaMarca(temaMarca, temaCores);
    const root = document.documentElement;
    Object.entries(estilo).forEach(([chave, valor]) => {
      root.style.setProperty(chave, String(valor));
    });
    root.style.setProperty(
      "--painel-fundo",
      fundoPainelUrl ? `url("${fundoPainelUrl}")` : "none",
    );
    return () => {
      Object.keys(estilo).forEach((chave) => {
        root.style.removeProperty(chave);
      });
    };
  }, [temaMarca, temaCores, fundoPainelUrl]);

  useEffect(() => {
    try {
      setRecolhidoPref(localStorage.getItem(MENU_STORAGE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  function persistirRecolhido(proximo: boolean) {
    try {
      localStorage.setItem(MENU_STORAGE_KEY, proximo ? "1" : "0");
    } catch {
      /* ignore */
    }
  }

  function alternarMenu() {
    setRecolhidoPref((atual) => {
      const proximo = !atual;
      persistirRecolhido(proximo);
      return proximo;
    });
  }

  function marcarNavPendente(href: string) {
    if (href !== pathname) setNavPendente(true);
  }

  function abrirConfiguracoesNoMenu() {
    setRecolhidoPref(false);
    persistirRecolhido(false);
    setConfigAberta(true);
  }

  function abrirAgendaNoMenu() {
    setRecolhidoPref(false);
    persistirRecolhido(false);
    setAgendaAberta(true);
  }

  const temBarbeariaSelecionada = Boolean(barbeariaSelecionadaId);

  const navItensLoja: NavItem[] = [
    { href: "/painel/home", label: "Home", icon: "home" },
    { href: "/painel/equipe", label: "Equipe", icon: "equipe" },
    { href: "/painel/agenda", label: "Agenda", icon: "agenda" },
    { href: "/painel/servicos", label: "Serviços", icon: "servicos" },
    { href: "/painel/tema", label: "Tema", icon: "tema" },
    { href: "/painel/links", label: "Gerar link", icon: "links" },
  ];

  const agendaSubs: NavSubItem[] = isFuncionario
    ? [
        { href: "/painel/agenda", label: "Com agendamento" },
        { href: "/painel/agenda/avulso", label: "Sem agendamento" },
      ]
    : [];

  // Super admin: "plataforma" (padrão) ou "loja" (operando uma barbearia).
  const modoLoja =
    isSuperAdmin &&
    temBarbeariaSelecionada &&
    !ROTAS_PLATAFORMA.some((r) => pathname.startsWith(r));

  const navItems: NavItem[] = isSuperAdmin
    ? modoLoja
      ? [
          {
            href: "/painel/faturamento",
            label: "Faturamento",
            icon: "receita",
          },
          ...navItensLoja,
        ]
      : [
          { href: "/painel/dashboard", label: "Dashboard", icon: "dashboard" },
          { href: "/painel/aparencia", label: "Tema", icon: "tema" },
        ]
    : isAdmin
      ? [
          {
            href: "/painel/dashboard",
            label: "Dashboard",
            icon: "dashboard",
          },
          ...navItensLoja,
        ]
      : isFuncionario
        ? [
            {
              href: "/painel/dashboard",
              label: "Dashboard",
              icon: "dashboard",
            },
            { href: "/painel/home", label: "Home", icon: "home" },
            { href: "/painel/equipe", label: "Equipe", icon: "equipe" },
            {
              href: "/painel/configuracoes/adm",
              label: "Meu perfil",
              icon: "config",
            },
          ]
        : [];


  const mostrarConfigLoja =
    (isAdmin && !isSuperAdmin) || modoLoja;

  const configSubs: NavSubItem[] = mostrarConfigLoja
    ? [
        {
          href: "/painel/configuracoes/barbearia",
          label: "Dados da barbearia",
        },
        {
          href: "/painel/configuracoes/adm",
          label: isSuperAdmin
            ? "Meu perfil"
            : "Dados do administrador",
        },
      ]
    : isSuperAdmin
      ? [
          {
            href: "/painel/configuracoes/adm",
            label: "Meu perfil",
          },
        ]
      : [];

  // Barra inferior (celular): todas as telas ficam aqui, sem menu lateral.
  const itemConfig: NavItem[] =
    isAdmin && configSubs.length > 0
      ? [
          {
            href: configSubs[0].href,
            label: mostrarConfigLoja ? "Config." : "Perfil",
            icon: "config",
          },
        ]
      : [];

  // Admin (e super admin dentro de uma barbearia): barra com poucos itens;
  // Equipe/Agenda/Serviços e Config/Gerar link/Tema viram abas dentro da tela.
  const barraAgrupada = (isAdmin && !isSuperAdmin) || modoLoja;
  const ROTAS_GRUPO_SERVICOS = [
    "/painel/equipe",
    "/painel/agenda",
    "/painel/servicos",
  ];
  const ROTAS_GRUPO_CONFIG = [
    "/painel/configuracoes",
    "/painel/links",
    "/painel/tema",
  ];
  // Funcionário: só o que ele acessa (agenda própria, atendimento avulso e equipe).
  const ROTAS_GRUPO_FUNC_AGENDA = ["/painel/agenda", "/painel/equipe"];
  const abasFuncAgenda: NavSubItem[] = [
    { href: "/painel/agenda", label: "Agenda" },
    { href: "/painel/agenda/avulso", label: "Sem agendamento" },
    { href: "/painel/equipe", label: "Equipe" },
  ];
  const abasServicos: NavSubItem[] = [
    { href: "/painel/equipe", label: "Equipe" },
    { href: "/painel/agenda", label: "Agenda" },
    { href: "/painel/servicos", label: "Serviços" },
  ];
  const abasConfig: NavSubItem[] = [
    { href: "/painel/configuracoes/barbearia", label: "Barbearia" },
    { href: "/painel/configuracoes/adm", label: "Admin" },
    { href: "/painel/links", label: "Gerar link" },
    { href: "/painel/tema", label: "Tema" },
  ];

  const navBarra: NavItem[] = barraAgrupada
    ? [
        { href: "/painel/home", label: "Home", icon: "home" },
        modoLoja
          ? {
              href: "/painel/faturamento",
              label: "Faturamento",
              icon: "receita",
            }
          : {
              href: "/painel/dashboard",
              label: "Dashboard",
              icon: "dashboard",
            },
        {
          href: "/painel/servicos",
          label: "Serviços",
          icon: "servicos",
          grupo: ROTAS_GRUPO_SERVICOS,
        },
        {
          href: "/painel/configuracoes/barbearia",
          label: "Config.",
          icon: "config",
          grupo: ROTAS_GRUPO_CONFIG,
        },
      ]
    : isFuncionario
    ? [
        { href: "/painel/home", label: "Home", icon: "home" },
        { href: "/painel/dashboard", label: "Dashboard", icon: "dashboard" },
        {
          href: "/painel/agenda",
          label: "Agenda",
          icon: "agenda",
          grupo: ROTAS_GRUPO_FUNC_AGENDA,
        },
        { href: "/painel/configuracoes/adm", label: "Perfil", icon: "config" },
      ]
    : [...navItems, ...itemConfig];

  const subAbasMobile: NavSubItem[] = barraAgrupada
    ? ROTAS_GRUPO_SERVICOS.some((r) => pathname.startsWith(r))
      ? abasServicos
      : ROTAS_GRUPO_CONFIG.some((r) => pathname.startsWith(r))
        ? abasConfig
        : []
    : pathname.startsWith("/painel/configuracoes") && mostrarConfigLoja
      ? configSubs
      : isFuncionario &&
          ROTAS_GRUPO_FUNC_AGENDA.some((r) => pathname.startsWith(r))
        ? abasFuncAgenda
        : [];

  // Navegação "voltar" do celular: tela inicial do perfil pergunta se quer sair;
  // as demais voltam para a tela pai.
  const telaInicial = isSuperAdmin
    ? modoLoja
      ? "/painel/home"
      : "/painel/dashboard"
    : "/painel/home";
  const ehRaiz = pathname === telaInicial;
  const paiHref = ehRaiz
    ? null
    : pathname.startsWith("/painel/agenda/avulso")
      ? "/painel/agenda"
      : telaInicial;
  const mostrarVoltar =
    showBarbeariaNav &&
    paiHref !== null &&
    ROTAS_COM_VOLTAR.some((r) => pathname.startsWith(r));

  const homeHref = isAdmin || isFuncionario ? "/painel/dashboard" : "/painel/home";

  const fundoCss = cssFundoPainel(
    fundoPainelUrl ? fundoPainelUrl : "nenhum",
  );

  const navWidth = !showBarbeariaNav
    ? "0px"
    : recolhido
      ? "4.75rem"
      : "17.5rem";

  return (
    <div
      className="relative isolate flex h-dvh flex-col overflow-hidden text-[var(--ink)] lg:flex-row"
      data-tema-marca={temaMarca ?? "classico"}
      style={{
        ...estiloTemaMarca(temaMarca, temaCores),
        ["--painel-fundo" as string]: fundoCss,
        ["--painel-nav-w" as string]: navWidth,
      }}
    >
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[var(--paper)]"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat brightness-[0.48] contrast-[1.08] saturate-[0.92]"
        style={{ backgroundImage: "var(--painel-fundo)" }}
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-black/35"
        aria-hidden
      />

      {showBarbeariaNav ? (
        <aside
          id="painel-menu"
          className={`relative z-20 hidden h-full shrink-0 flex-col overflow-visible border-r border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_58%,transparent)] transition-[width] duration-200 lg:flex ${
            recolhido ? "w-[4.75rem]" : "w-[17.5rem]"
          }`}
          style={{ backdropFilter: "blur(2px)" }}
        >
          <div
            className={`flex items-center ${
              recolhido ? "justify-center px-2 py-4" : "justify-start px-4 pb-2 pt-4"
            }`}
          >
            {recolhido ? (
              <Link
                href={homeHref}
                onClick={() => marcarNavPendente(homeHref)}
                className="hidden items-center justify-center lg:flex"
                aria-label="The Barber Hub"
                title="The Barber Hub"
              >
                <Image
                  src="/brand/logo-emblema.png"
                  alt="The Barber Hub"
                  width={160}
                  height={160}
                  className="size-11 object-contain"
                  priority
                />
              </Link>
            ) : (
              <BrandLogo
                href={homeHref}
                className="h-[5.75rem] w-auto max-w-[260px] object-contain"
                priority
              />
            )}
          </div>

          <button
            type="button"
            onClick={alternarMenu}
            className="absolute top-16 z-30 hidden size-7 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--paper-elevated)] text-[var(--muted)] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition hover:border-[var(--ink-soft)] hover:text-[var(--ink)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.12)] lg:inline-flex"
            style={{ right: "-0.875rem" }}
            aria-label={recolhido ? "Expandir menu" : "Recolher menu"}
            title={recolhido ? "Expandir menu" : "Recolher menu"}
          >
            <ChevronIcon direction={recolhido ? "right" : "left"} />
          </button>

          <nav
            className={`flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overflow-x-visible pb-3 ${
              recolhido ? "items-center px-2" : "px-3"
            }`}
          >
            {navItems.map((item) => {
              const active =
                item.href === "/painel/home" || item.href === "/painel/dashboard"
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => marcarNavPendente(item.href)}
                  className={navClass(active, recolhido)}
                >
                  <NavIcon name={item.icon} />
                  <span className={recolhido ? "hidden" : ""}>
                    {item.label}
                  </span>
                </Link>
              );
            })}

            {isFuncionario && agendaSubs.length > 0 ? (
              <div className={recolhido ? "flex w-full justify-center" : ""}>
                {recolhido ? (
                  <button
                    type="button"
                    onClick={abrirAgendaNoMenu}
                    title="Agenda"
                    aria-label="Abrir Agenda"
                    className={navClass(agendaAbertaPorRota, true)}
                  >
                    <NavIcon name="agenda" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setAgendaAberta((v) => !v)}
                      className={`${navClass(agendaAbertaPorRota, false)} w-full`}
                      aria-expanded={agendaAberta}
                    >
                      <NavIcon name="agenda" />
                      <span className="flex-1 text-left">Agenda</span>
                      <span
                        className={`transition ${agendaAberta ? "rotate-90" : ""}`}
                      >
                        <ChevronIcon direction="right" />
                      </span>
                    </button>
                    {agendaAberta ? (
                      <div className="mt-1 ml-4 space-y-1 border-l border-[var(--line)] pl-3">
                        {agendaSubs.map((sub) => {
                          const ativo =
                            sub.href === "/painel/agenda"
                              ? pathname === "/painel/agenda"
                              : pathname.startsWith(sub.href);
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              onClick={() => marcarNavPendente(sub.href)}
                              className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                                ativo
                                  ? "bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--ink)]"
                                  : "text-[var(--ink-soft)] hover:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] hover:text-[var(--ink)]"
                              }`}
                            >
                              {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}

            {isAdmin && configSubs.length > 0 ? (
              <div className={recolhido ? "flex w-full justify-center" : ""}>
                {recolhido ? (
                  <button
                    type="button"
                    onClick={abrirConfiguracoesNoMenu}
                    title="Configurações"
                    aria-label="Abrir Configurações"
                    className={navClass(configAbertaPorRota, true)}
                  >
                    <NavIcon name="config" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setConfigAberta((v) => !v)}
                      className={`${navClass(configAbertaPorRota, false)} w-full`}
                      aria-expanded={configAberta}
                    >
                      <NavIcon name="config" />
                      <span className="flex-1 text-left">Configurações</span>
                      <span
                        className={`transition ${configAberta ? "rotate-90" : ""}`}
                      >
                        <ChevronIcon direction="right" />
                      </span>
                    </button>
                    {configAberta ? (
                      <div className="mt-1 space-y-1 border-l border-[var(--line)] ml-4 pl-3">
                        {configSubs.map((sub) => {
                          const ativo = pathname.startsWith(sub.href);
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              onClick={() => marcarNavPendente(sub.href)}
                              className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                                ativo
                                  ? "bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--ink)]"
                                  : "text-[var(--ink-soft)] hover:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] hover:text-[var(--ink)]"
                              }`}
                            >
                              {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}
          </nav>

          <div
            className={`mt-auto flex items-center gap-2 border-t border-[var(--line)] py-3 ${
              recolhido ? "justify-center px-2" : "px-3"
            }`}
          >
            {!recolhido ? (
              <p
                className="min-w-0 flex-1 truncate text-center text-[13px] font-medium leading-snug text-[var(--muted)]"
                title={userEmail}
              >
                {userEmail}
              </p>
            ) : null}
            <PagamentoBell status={pagamentoStatus} />
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-[var(--ink-soft)] transition hover:bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] hover:text-[var(--ink)]"
                aria-label="Sair"
                title="Sair"
              >
                <LogoutIcon />
              </button>
            </form>
          </div>
        </aside>
      ) : null}

      <div
        className={`relative z-0 flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain bg-transparent ${
          showBarbeariaNav
            ? "max-lg:pb-[calc(4.25rem+env(safe-area-inset-bottom))] max-lg:pt-[env(safe-area-inset-top)]"
            : ""
        }`}
      >
        {!showBarbeariaNav ? (
          <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_90%,transparent)] px-5 backdrop-blur-md sm:px-8">
            <BrandLogo href="/" className="h-8 w-auto" />
            <div className="ml-auto flex items-center gap-2">
              <PagamentoBell status={pagamentoStatus} />
              <form action={logout}>
                <button
                  type="submit"
                  className="inline-flex size-9 items-center justify-center rounded-xl text-[var(--ink-soft)] transition hover:bg-[color-mix(in_srgb,var(--accent)_14%,transparent)]"
                  aria-label="Sair"
                  title="Sair"
                >
                  <LogoutIcon />
                </button>
              </form>
            </div>
          </header>
        ) : null}
        {(modoLoja && barbeariaSelecionadaNome) ||
        mostrarVoltar ||
        subAbasMobile.length > 1 ? (
          <div className="sticky top-0 z-20">
            {mostrarVoltar && paiHref ? <BarraVoltar href={paiHref} /> : null}
            {modoLoja && barbeariaSelecionadaNome ? (
              <BarbeariaAtivaBanner nome={barbeariaSelecionadaNome} />
            ) : null}
            {subAbasMobile.length > 1 ? (
              <div
                role="tablist"
                className="flex gap-1 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_92%,transparent)] px-3 backdrop-blur-md lg:hidden"
              >
                {subAbasMobile.map((sub) => {
                  const ativo =
                    sub.href === "/painel/agenda" && isFuncionario
                      ? pathname === "/painel/agenda"
                      : pathname.startsWith(sub.href);
                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      replace
                      role="tab"
                      aria-selected={ativo}
                      onClick={() => marcarNavPendente(sub.href)}
                      className={`-mb-px min-w-0 flex-1 truncate border-b-2 px-1.5 py-2.5 text-center text-[13px] font-semibold transition sm:px-3 sm:text-sm ${
                        ativo
                          ? "border-[var(--accent)] text-[var(--ink)]"
                          : "border-transparent text-[var(--muted)]"
                      }`}
                    >
                      {sub.label}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="flex-1">
          {navPendente ? <PainelSkeleton /> : children}
        </div>
      </div>

      {showBarbeariaNav ? (
        <GuardaVoltar ehRaiz={ehRaiz} paiHref={paiHref} pathname={pathname} />
      ) : null}

      {showBarbeariaNav ? (
        <nav
          aria-label="Navegação principal"
          className="fixed inset-x-0 bottom-0 z-30 flex items-stretch overflow-x-auto border-t border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_94%,transparent)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
        >
          {navBarra.map((item) => {
            const active = item.grupo
              ? item.grupo.some((r) => pathname.startsWith(r))
              : item.href.startsWith("/painel/configuracoes")
              ? pathname.startsWith("/painel/configuracoes")
              : item.href === "/painel/home" ||
                  item.href === "/painel/dashboard"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                replace
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                onClick={() => marcarNavPendente(item.href)}
                className={navMobileClass(active)}
              >
                <NavIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div className="flex shrink-0 items-center">
            <PagamentoBell status={pagamentoStatus} />
          </div>
          <form action={logout} className="flex">
            <button
              type="submit"
              aria-label="Sair"
              className={navMobileClass(false)}
            >
              <LogoutIcon />
              <span>Sair</span>
            </button>
          </form>
        </nav>
      ) : null}
    </div>
  );
}

function navMobileClass(active: boolean) {
  return `flex min-w-[3.75rem] shrink-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-2 text-[11px] font-medium transition ${
    active ? "text-[var(--accent)]" : "text-[var(--ink-soft)]"
  }`;
}

function navClass(active: boolean, recolhido: boolean) {
  return `inline-flex items-center gap-3 rounded-xl text-[15px] font-medium transition ${
    recolhido
      ? "size-11 justify-center p-0"
      : "px-3 py-2.5"
  } ${
    active
      ? "bg-[var(--accent)] text-[var(--on-accent)] shadow-[0_8px_20px_-12px_var(--accent)]"
      : "text-[var(--ink-soft)] hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] hover:text-[var(--ink)]"
  }`;
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5"
      aria-hidden
    >
      {direction === "left" ? (
        <polyline points="14 6 8 12 14 18" />
      ) : (
        <polyline points="10 6 16 12 10 18" />
      )}
    </svg>
  );
}

function NavIcon({ name }: { name: NavIconName }) {
  const common = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "size-5 shrink-0",
    "aria-hidden": true,
  };

  if (name === "dashboard") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </svg>
    );
  }
  if (name === "home") {
    return (
      <svg {...common}>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
      </svg>
    );
  }
  if (name === "equipe") {
    return (
      <svg {...common}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (name === "servicos") {
    return (
      <svg {...common}>
        <path d="M8 6h13" />
        <path d="M8 12h13" />
        <path d="M8 18h13" />
        <path d="M3 6h.01" />
        <path d="M3 12h.01" />
        <path d="M3 18h.01" />
      </svg>
    );
  }
  if (name === "tema") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    );
  }
  if (name === "links") {
    return (
      <svg {...common}>
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    );
  }
  if (name === "barbearias") {
    return (
      <svg {...common}>
        <path d="M3 9.5 4.5 4h15L21 9.5" />
        <path d="M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
        <path d="M5 12.5V20h14v-7.5" />
        <path d="M10 20v-4h4v4" />
      </svg>
    );
  }
  if (name === "receita") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M14.8 9.2c-.4-.8-1.4-1.2-2.8-1.2-1.6 0-2.7.7-2.7 1.9 0 2.7 5.6 1.3 5.6 4 0 1.2-1.2 2-2.9 2-1.5 0-2.6-.5-3-1.5" />
        <path d="M12 6.5V8M12 16v1.5" />
      </svg>
    );
  }
  if (name === "agenda") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18" />
        <path d="M8 3v4" />
        <path d="M16 3v4" />
        <path d="M8 14h.01" />
        <path d="M12 14h.01" />
        <path d="M16 14h.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
