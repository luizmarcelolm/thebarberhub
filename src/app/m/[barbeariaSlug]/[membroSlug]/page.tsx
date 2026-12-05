import { BarbeariaContato } from "@/components/publico/barbearia-contato";
import { BarbeariaLogo } from "@/components/publico/barbearia-logo";
import { MembroPublicoCard } from "@/components/publico/membro-publico-card";
import { HomeAbas } from "@/components/servicos/home-abas";
import { whatsappLink } from "@/lib/app-url";
import { cssFundoPainel } from "@/lib/fundos-painel";
import { getMembroPublicoPorSlugs } from "@/lib/publico";
import { listarServicosPublico } from "@/lib/servicos";
import { estiloTemaMarca, parseTemaCores } from "@/lib/temas-marca";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ barbeariaSlug: string; membroSlug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { barbeariaSlug, membroSlug } = await params;
  const data = await getMembroPublicoPorSlugs(barbeariaSlug, membroSlug);
  if (!data) return { title: "Profissional" };
  return {
    title: `${data.membro.nome} · ${data.barbearia.nome}`,
    description: data.membro.resumo ?? data.membro.nome,
  };
}

export default async function MembroPublicoPage({ params }: Props) {
  const { barbeariaSlug, membroSlug } = await params;
  const data = await getMembroPublicoPorSlugs(barbeariaSlug, membroSlug);
  if (!data) notFound();

  const { membro, barbearia } = data;
  const servicos = await listarServicosPublico(barbearia.id);
  const cortes = servicos.filter((s) => s.categoria === "cortes");
  const produtos = servicos.filter((s) => s.categoria === "produtos");
  const wa = whatsappLink(barbearia.whatsapp);
  const cores = parseTemaCores(barbearia.tema_cores);
  const fundoCss = cssFundoPainel(barbearia.fundo_painel ?? "atelier");

  return (
    <main
      className="relative isolate min-h-screen text-[var(--ink)]"
      data-tema-marca={barbearia.tema_marca}
      style={{
        ...estiloTemaMarca(barbearia.tema_marca, cores),
        ["--painel-fundo" as string]: fundoCss,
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

      <div className="flex min-h-screen flex-col">
      <div className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 pb-6 sm:px-8 sm:py-12 lg:px-10">
        <div className="relative">
          <div className="pointer-events-none absolute left-0 top-0 z-20">
            <div className="pointer-events-auto">
              <BarbeariaLogo
                nome={barbearia.nome}
                logoUrl={barbearia.logo_url}
                moldura={barbearia.logo_moldura}
                imgClassName="h-auto max-h-40 w-auto max-w-[min(40vw,380px)] object-contain drop-shadow-sm sm:max-h-44"
              />
            </div>
          </div>

          <section className="relative z-10 mx-auto w-full max-w-6xl overflow-hidden rounded-2xl border border-[var(--line)] bg-transparent">
            <div className="relative isolate min-h-[220px] sm:min-h-[280px]">
              {barbearia.foto_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={barbearia.foto_url}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover opacity-30"
                />
              ) : null}

              <div className="relative z-10 flex min-h-[220px] flex-col items-center justify-center px-5 py-8 sm:min-h-[280px] sm:px-10 sm:py-10">
                <h1 className="max-w-xl text-center font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {barbearia.nome}
                </h1>

                {barbearia.sobre ? (
                  <p className="mt-4 w-full max-w-lg text-justify font-serif text-[15px] leading-[1.75] tracking-[0.03em] text-white/85 hyphens-auto sm:text-base">
                    {barbearia.sobre}
                  </p>
                ) : null}

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  {wa ? (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--on-accent)] transition hover:brightness-110"
                      style={{ background: "var(--accent)" }}
                    >
                      WhatsApp
                    </a>
                  ) : null}
                  <Link
                    href={`/b/${barbearia.slug}`}
                    className="inline-flex items-center justify-center rounded-full border border-white/35 bg-white/10 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    Ver barbearia
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>

        <HomeAbas
          labelSobre="Profissional"
          abasVisiveis={["sobre", "servicos", "produtos"]}
          sobre={
            <div className="mx-auto max-w-2xl">
              <MembroPublicoCard
                membro={membro}
                destaque
                whatsapp={barbearia.whatsapp}
              />
            </div>
          }
          cortes={cortes}
          produtos={produtos}
        />

      </div>
        <BarbeariaContato
          rodape
          endereco_rua={barbearia.endereco_rua}
          endereco_numero={barbearia.endereco_numero}
          endereco_bairro={barbearia.endereco_bairro}
          endereco_cidade={barbearia.endereco_cidade}
          email={barbearia.email}
          instagram={barbearia.instagram}
          facebook={barbearia.facebook}
          tiktok={barbearia.tiktok}
          youtube={barbearia.youtube}
        />
      </div>
    </main>
  );
}
