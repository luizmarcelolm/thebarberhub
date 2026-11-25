import { Logo } from "@/components/brand/logo";
import { MembroPublicoCard } from "@/components/publico/membro-publico-card";
import { whatsappLink } from "@/lib/app-url";
import { getBarbeariaPublicaPorSlug } from "@/lib/publico";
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
    title: `${data.barbearia.nome} · The Barber Hub`,
    description: data.barbearia.sobre ?? data.barbearia.nome,
  };
}

export default async function BarbeariaPublicaPage({ params }: Props) {
  const { slug } = await params;
  const data = await getBarbeariaPublicaPorSlug(slug);
  if (!data) notFound();

  const { barbearia, membros } = data;
  const wa = whatsappLink(barbearia.whatsapp);

  return (
    <main className="min-h-screen">
      <section className="relative isolate min-h-[70vh] overflow-hidden">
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
              background:
                "linear-gradient(135deg, #1a1612 0%, #3d3428 45%, #b8922a 140%)",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/25" />

        <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-5xl flex-col justify-end px-6 pb-12 pt-8">
          <div className="mb-auto">
            <Logo className="[&_.brand-word]:text-white [&_.brand-mark-dot]:bg-[var(--brass)]" />
          </div>

          <div className="animate-enter mt-16 max-w-2xl">
            {barbearia.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={barbearia.logo_url}
                alt=""
                className="mb-5 size-16 rounded-lg object-cover ring-1 ring-white/30"
              />
            ) : null}
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {barbearia.nome}
            </h1>
            {barbearia.sobre ? (
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/80">
                {barbearia.sobre}
              </p>
            ) : null}
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-8 inline-flex bg-white text-[var(--ink)] hover:bg-white/90"
              >
                WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14">
        <div className="animate-enter">
          <p className="eyebrow">Equipe</p>
          <h2 className="page-title mt-2">Quem atende</h2>
        </div>

        {membros.length === 0 ? (
          <p className="muted mt-8 text-sm">Equipe em breve.</p>
        ) : (
          <div className="animate-enter-delayed mt-8 grid gap-4 sm:grid-cols-2">
            {membros.map((membro) => (
              <MembroPublicoCard key={membro.id} membro={membro} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
