"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/marketing/brand-logo";

const nav = [
  { href: "/", label: "Home" },
  { href: "/quem-somos", label: "Quem somos" },
  { href: "/contato", label: "Contato" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 pb-4 pt-6 sm:px-8 sm:pt-8">
        <div className="relative z-10 shrink-0">
          <BrandLogo priority />
        </div>

        <nav className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-7 md:flex lg:gap-9">
          {nav.map((item) => {
            const ativo =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.16em] transition lg:text-[15px] ${
                  ativo
                    ? "text-[var(--site-gold)]"
                    : "text-white/85 hover:text-[var(--site-gold)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Espaço simétrico à logo, para o menu ficar no centro */}
        <div className="invisible hidden w-[168px] shrink-0 sm:w-[200px] md:block lg:w-[220px]" aria-hidden />

        <button
          type="button"
          className="relative z-10 flex h-11 w-11 items-center justify-center text-white md:hidden"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberto}
          onClick={() => setAberto((v) => !v)}
        >
          <span className="text-xl">{aberto ? "✕" : "☰"}</span>
        </button>
      </div>

      {aberto ? (
        <div className="border-t border-white/10 bg-black/90 px-5 py-5 backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-4">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setAberto(false)}
                className="text-base font-semibold uppercase tracking-[0.16em] text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
