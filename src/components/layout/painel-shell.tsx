"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { PagamentoBell } from "@/components/pagamento/pagamento-bell";
import { logout } from "@/app/login/actions";
import type { StatusPagamento } from "@/lib/pagamento";
import type { TemaUsuario } from "@/lib/types";

type PainelShellProps = {
  userName: string;
  papel: string;
  tema: TemaUsuario;
  showBarbeariaNav: boolean;
  pagamentoStatus?: StatusPagamento;
  children: React.ReactNode;
};

const navItems = [
  { href: "/painel/equipe", label: "Equipe" },
  { href: "/painel/configuracoes", label: "Configurações" },
];

export function PainelShell({
  userName,
  papel,
  tema,
  showBarbeariaNav,
  pagamentoStatus = "ok",
  children,
}: PainelShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen md:flex">
      {showBarbeariaNav ? (
        <aside className="border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_90%,transparent)] md:flex md:w-56 md:flex-col md:border-b-0 md:border-r">
          <div className="px-5 py-5">
            <Logo />
          </div>
          <nav className="flex gap-1 px-3 pb-3 md:flex-1 md:flex-col">
            {navItems.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-[var(--ink)] text-white"
                      : "text-[var(--ink-soft)] hover:bg-black/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden border-t border-[var(--line)] px-4 py-4 md:block">
            <p className="text-sm font-medium">{userName}</p>
            <p className="text-xs capitalize text-[var(--muted)]">
              {papel.replace("_", " ")}
            </p>
          </div>
        </aside>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_88%,transparent)] px-6 py-3 backdrop-blur-md">
          {!showBarbeariaNav ? (
            <Logo />
          ) : (
            <div className="md:hidden">
              <Logo />
            </div>
          )}
          <div className="ml-auto flex items-center gap-2">
            <PagamentoBell status={pagamentoStatus} />
            <ThemeToggle temaInicial={tema} />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{userName}</p>
              <p className="text-xs capitalize text-[var(--muted)]">
                {papel.replace("_", " ")}
              </p>
            </div>
            <form action={logout}>
              <button type="submit" className="btn-ghost">
                Sair
              </button>
            </form>
          </div>
        </header>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
