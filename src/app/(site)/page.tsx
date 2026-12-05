import Link from "next/link";

// Página estática: quem já está logado é redirecionado para /painel no middleware,
// assim a Home abre na hora (sem consultar sessão/banco a cada visita).
export default function HomePage() {
  return (
    <>
      <section className="site-hero relative flex items-center justify-center overflow-hidden">
        <div className="site-hero-media" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/hero.jpg"
            alt=""
            decoding="async"
            fetchPriority="high"
          />
        </div>
        <div className="site-hero-veil" aria-hidden />

        <div className="site-conteudo relative z-10 mx-auto max-w-5xl px-6 pb-20 pt-28 text-center sm:pb-24 sm:pt-52">
          <p className="site-kicker animate-enter">The Barber Hub</p>
          <h1 className="site-hero-title animate-enter mt-4 sm:mt-6">
            Sua barbearia no digital,{" "}
            <span className="text-[var(--site-gold)]">
              com a presença de um clássico
            </span>
          </h1>
          <p className="site-lead mx-auto mt-5 max-w-2xl animate-enter-delayed sm:mt-8">
            Organize sua barbearia, a equipe e a identidade do negócio em um só
            lugar — simples, elegante e feito para quem vive do ofício.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 animate-enter-delayed sm:mt-10">
            <Link href="/contato" className="site-btn-gold">
              Fale conosco
            </Link>
            <Link href="/login" className="site-btn-outline">
              Login
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
