import { BarbeariaContato } from "@/components/publico/barbearia-contato";
import { BarbeariaLogo } from "@/components/publico/barbearia-logo";
import { SobreBarbearia } from "@/components/publico/sobre-barbearia";
import { HomeAbas } from "@/components/servicos/home-abas";
import { cssFundoPainel } from "@/lib/fundos-painel";
import { getBarbeariaPublicaPorSlug } from "@/lib/publico";
import { listarServicosPublico } from "@/lib/servicos";
import { estiloTemaMarca, parseTemaCores } from "@/lib/temas-marca";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getBarbeariaPublicaPorSlug(slug);
  if (!data) return { title: "Barbearia" };
  return {
    title: `${data.barbearia.nome}`,
    description: data.barbearia.sobre ?? data.barbearia.nome,
  };
}

export default async function BarbeariaPublicaPage({ params }: Props) {
  const { slug } = await params;
  const data = await getBarbeariaPublicaPorSlug(slug);
  if (!data) notFound();

  const { barbearia, membros } = data;
  const servicos = await listarServicosPublico(barbearia.id);
  const cores = parseTemaCores(barbearia.tema_cores);
  const fundoCss = cssFundoPainel(barbearia.fundo_painel ?? "atelier");

  const cortes = servicos.filter((s) => s.categoria === "cortes");
  const produtos = servicos.filter((s) => s.categoria === "produtos");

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

      <div className="flex min-h-dvh flex-col">
        <div className="w-full flex-1 px-3 pb-6 pt-0 sm:px-4 sm:py-8 lg:px-5">
          <div className="mx-auto flex w-full max-w-6xl animate-enter flex-col items-center">
            <HomeAbas
              cabecalho={
                <BarbeariaLogo
                  nome={barbearia.nome}
                  logoUrl={barbearia.logo_url}
                  moldura={barbearia.logo_moldura}
                  compacto
                  className="max-sm:!p-1"
                  imgClassName="h-auto max-h-28 w-auto max-w-[min(85%,320px)] object-contain drop-shadow-sm sm:max-h-44 sm:max-w-[min(100%,380px)]"
                />
              }
              sobre={
                <SobreBarbearia
                  nome={barbearia.nome}
                  sobre={barbearia.sobre}
                  fotoUrl={barbearia.foto_url}
                  whatsapp={barbearia.whatsapp}
                  tituloAs="h1"
                />
              }
              cortes={cortes}
              produtos={produtos}
              equipe={{
                tipo: "publico",
                membros,
                whatsapp: barbearia.whatsapp,
                vazia: "Equipe em breve.",
              }}
            />
          </div>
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
