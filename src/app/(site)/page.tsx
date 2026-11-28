import { getPagamentoBarbearia } from "@/lib/auth/get-pagamento-barbearia";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const jar = await cookies();
  const temSessao = jar
    .getAll()
    .some((c) => c.name.includes("auth-token") || c.name.startsWith("sb-"));

  // Visitante sem cookie: não chama Supabase (Home bem mais rápida).
  if (temSessao) {
    const usuario = await getUsuarioAtual();
    if (usuario) {
      if (usuario.papel === "super_admin") redirect("/painel/dashboard");
      const pagamento = await getPagamentoBarbearia(usuario);
      if (pagamento.status === "bloqueado") redirect("/painel/bloqueado");
      if (usuario.barbearia_id) redirect("/painel/equipe");
      redirect("/painel");
    }
  }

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

        <div className="site-conteudo relative z-10 mx-auto max-w-5xl px-6 pb-24 pt-44 text-center sm:pt-52">
          <p className="site-kicker animate-enter">The Barber Hub</p>
          <h1 className="site-hero-title animate-enter mt-6">
            Sua barbearia no digital,{" "}
            <span className="text-[var(--site-gold)]">
              com a presença de um clássico
            </span>
          </h1>
          <p className="site-lead mx-auto mt-8 max-w-2xl animate-enter-delayed">
            Organize sua barbearia, a equipe e a identidade do negócio em um só
            lugar — simples, elegante e feito para quem vive do ofício.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 animate-enter-delayed">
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
