import { BrandLogo } from "@/components/marketing/brand-logo";
import Link from "next/link";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="site-marketing relative flex min-h-screen items-center justify-center px-6 py-16">
      <div className="site-page-media" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/hero.jpg" alt="" />
      </div>
      <div className="site-page-veil" aria-hidden />

      <div className="relative z-10 w-full max-w-md border border-white/15 bg-black/70 p-8 backdrop-blur-md sm:p-10 animate-enter">
        <div className="flex justify-center">
          <BrandLogo href="/" />
        </div>
        <p className="site-kicker mt-8 text-center">Acesso</p>
        <h1 className="site-section-title mt-2 text-center text-3xl">Entrar</h1>
        <div className="mt-6 [&_.label]:text-white/70 [&_.input-field]:mt-1.5 [&_.input-field]:border-white/20 [&_.input-field]:bg-black/50 [&_.input-field]:text-white [&_.btn-primary]:bg-[var(--site-gold)] [&_.btn-primary]:text-black [&_.btn-primary:hover]:bg-[var(--site-gold-bright)]">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-sm text-white/55">
          <Link
            href="/"
            className="underline underline-offset-4 hover:text-[var(--site-gold)]"
          >
            Voltar ao site
          </Link>
        </p>
      </div>
    </main>
  );
}
