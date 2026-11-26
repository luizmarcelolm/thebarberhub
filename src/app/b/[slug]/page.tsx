import { MembroPublicoCard } from "@/components/publico/membro-publico-card";
import { whatsappLink } from "@/lib/app-url";
import { getBarbeariaPublicaPorSlug } from "@/lib/publico";
import {
  estiloTemaMarca,
  parseTemaCores,
  resolverTemaVars,
} from "@/lib/temas-marca";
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
  const wa = whatsappLink(barbearia.whatsapp);
  const cores = parseTemaCores(barbearia.tema_cores);
  const vars = resolverTemaVars(barbearia.tema_marca, cores);

  return (
    <main
      className="min-h-screen bg-[var(--paper)] text-[var(--ink)]"
      data-tema-marca={barbearia.tema_marca}
      style={estiloTemaMarca(barbearia.tema_marca, cores)}
    >
      <section className="relative isolate min-h-[78vh] overflow-hidden">
        {barbearia.foto_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={barbearia.foto_url}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(145deg, ${vars.ink} 0%, ${vars.accentDeep} 48%, ${vars.accent} 100%)`,
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />

        <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-3xl flex-col items-center justify-end px-6 pb-14 pt-12 text-center">
          <div className="animate-enter flex w-full flex-col items-center">
            {barbearia.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={barbearia.logo_url}
                alt=""
                className="mb-6 h-auto max-h-40 w-auto max-w-[min(100%,400px)] object-contain drop-shadow-sm sm:max-h-48"
              />
            ) : null}
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {barbearia.nome}
            </h1>
            {barbearia.sobre ? (
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/80 sm:text-base">
                {barbearia.sobre}
              </p>
            ) : null}
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-semibold uppercase tracking-[0.14em] transition hover:brightness-110"
                style={{
                  background: vars.accent,
                  color: vars.onAccent,
                }}
              >
                WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <div className="animate-enter">
            <p className="eyebrow">Equipe</p>
            <h2 className="page-title mt-2">Quem atende</h2>
          </div>

          {membros.length === 0 ? (
            <p className="muted mt-8 text-sm">Equipe em breve.</p>
          ) : (
            <div className="animate-enter-delayed mt-10 grid gap-4 text-left sm:grid-cols-2">
              {membros.map((membro) => (
                <MembroPublicoCard key={membro.id} membro={membro} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
