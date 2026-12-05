import Link from "next/link";

export default function ContatoPage() {
  return (
    <main className="site-page">
      <div className="site-page-media" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/hero.jpg" alt="" />
      </div>
      <div className="site-page-veil" aria-hidden />

      <div className="site-conteudo relative z-10 mx-auto max-w-3xl px-6 pb-20 pt-36 sm:pb-24 sm:pt-52">
        <p className="site-kicker animate-enter">Contato</p>
        <h1 className="site-section-title animate-enter mt-4">
          Vamos falar do seu plano
        </h1>
        <p className="site-lead animate-enter-delayed mt-5 max-w-2xl">
          O pagamento e a liberação da barbearia são combinados direto com a
          gente. Depois disso, você recebe o link de convite e entra pelo Login.
        </p>

        <div className="animate-enter-delayed mt-10 space-y-4 border border-white/15 bg-black/40 p-6 backdrop-blur-sm sm:p-8">
          <p className="text-base uppercase tracking-[0.16em] text-[var(--site-gold)]">
            Canais
          </p>
          <p className="text-lg text-white/85">
            E-mail:{" "}
            <a
              className="underline decoration-[var(--site-gold)]/50 underline-offset-4 hover:text-[var(--site-gold)]"
              href="mailto:contato@thebarberhub.com"
            >
              contato@thebarberhub.com
            </a>
          </p>
          <p className="text-lg text-white/85">
            WhatsApp:{" "}
            <a
              className="underline decoration-[var(--site-gold)]/50 underline-offset-4 hover:text-[var(--site-gold)]"
              href="https://wa.me/5511999999999"
              target="_blank"
              rel="noopener noreferrer"
            >
              (11) 99999-9999
            </a>
          </p>
          <p className="pt-2 text-sm text-white/50">
            Troque e-mail e WhatsApp pelos dados reais quando quiser.
          </p>
        </div>

        <Link href="/login" className="site-btn-outline mt-8 inline-flex">
          Já sou cliente — Login
        </Link>
      </div>
    </main>
  );
}
