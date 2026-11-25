import { Logo } from "@/components/brand/logo";
import { MembroPublicoCard } from "@/components/publico/membro-publico-card";
import { whatsappLink } from "@/lib/app-url";
import { getMembroPublicoPorSlugs } from "@/lib/publico";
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

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col px-6 py-10">
      <Logo />

      <div className="animate-enter mt-10">
        <p className="eyebrow">{barbearia.nome}</p>
        <h1 className="page-title mt-2">Profissional</h1>
      </div>

      <div className="animate-enter-delayed mt-8">
        <MembroPublicoCard membro={membro} destaque />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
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
    </main>
  );
}
