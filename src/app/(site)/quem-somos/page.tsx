import Link from "next/link";

export default function QuemSomosPage() {
  return (
    <main className="site-page">
      <div className="site-page-media" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/hero.jpg" alt="" />
      </div>
      <div className="site-page-veil" aria-hidden />

      <div className="site-conteudo relative z-10 mx-auto max-w-3xl px-6 pb-20 pt-36 sm:pb-24 sm:pt-52">
        <p className="site-kicker animate-enter">Quem somos</p>
        <h1 className="site-section-title animate-enter mt-4">
          O hub da barbearia moderna
        </h1>
        <div className="site-lead animate-enter-delayed mt-8 space-y-5">
          <p>
            The Barber Hub nasceu para organizar o dia a dia de barbearias:
            equipe, perfis, convites e a vitrine pública que o cliente vê no
            celular.
          </p>
          <p>
            O dono recebe o acesso, monta a identidade da casa, convida a equipe
            e compartilha links limpos — da barbearia ou de cada profissional.
          </p>
          <p>
            Sem complicação de ferramenta genérica: o foco é o corte, o visual e
            o relacionamento com quem senta na cadeira.
          </p>
        </div>
        <Link href="/contato" className="site-btn-gold mt-10 inline-flex">
          Quero conhecer
        </Link>
      </div>
    </main>
  );
}
