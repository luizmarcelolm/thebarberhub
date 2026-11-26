import { MembroPublicoCard } from "@/components/publico/membro-publico-card";
import { whatsappLink } from "@/lib/app-url";
import { getMembroPublicoPorSlugs } from "@/lib/publico";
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
  const wa = whatsappLink(barbearia.whatsapp);
  const cores = parseTemaCores(barbearia.tema_cores);

  return (
    <main
      className="min-h-screen bg-[var(--paper)] text-[var(--ink)]"
      data-tema-marca={barbearia.tema_marca}
      style={estiloTemaMarca(barbearia.tema_marca, cores)}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 py-10 sm:px-8">
        <div className="flex flex-col items-center text-center">
          {barbearia.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={barbearia.logo_url}
              alt=""
              className="size-12 rounded-xl object-cover ring-1 ring-[var(--line)]"
            />
          ) : null}
          <p className="mt-3 font-display text-sm font-semibold tracking-tight">
            {barbearia.nome}
          </p>
        </div>

        <div className="animate-enter mt-10 text-center">
          <p className="eyebrow">Profissional</p>
          <h1 className="page-title mt-2">{membro.nome}</h1>
        </div>

        <div className="animate-enter-delayed mt-8">
          <MembroPublicoCard membro={membro} destaque />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              WhatsApp da barbearia
            </a>
          ) : null}
          <Link href={`/b/${barbearia.slug}`} className="btn-ghost">
            Ver barbearia
          </Link>
        </div>
      </div>
    </main>
  );
}
