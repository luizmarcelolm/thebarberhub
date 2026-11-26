import { CopyLinkButton } from "@/components/convites/copy-link-button";
import { MembroCard } from "@/components/equipe/membro-card";
import { linkPublicoBarbearia, whatsappLink } from "@/lib/app-url";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { listarEquipe } from "@/lib/equipe";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function HomePainelPage() {
  const usuario = await requireUsuario();

  if (usuario.papel === "super_admin") {
    redirect("/painel");
  }

  if (!usuario.barbearia_id) {
    redirect("/painel");
  }

  await requirePagamentoAtivo(usuario);

  const supabase = await createClient();
  const [membros, barbeariaRes] = await Promise.all([
    listarEquipe(usuario.barbearia_id),
    supabase
      .from("barbearias")
      .select("nome, slug, logo_url, foto_url, sobre, whatsapp")
      .eq("id", usuario.barbearia_id)
      .maybeSingle(),
  ]);

  const barbearia = barbeariaRes.data;
  if (!barbearia) {
    redirect("/painel");
  }

  const urlBarbearia = barbearia.slug
    ? linkPublicoBarbearia(barbearia.slug)
    : "";
  const wa = whatsappLink(barbearia.whatsapp);
  const podeCopiarBarbearia =
    Boolean(urlBarbearia) && usuario.papel === "admin";

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      <section className="animate-enter overflow-hidden rounded-2xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_92%,transparent)] shadow-[0_20px_50px_-28px_color-mix(in_srgb,var(--ink)_35%,transparent)] backdrop-blur-[2px]">
        <div className="relative isolate min-h-[260px] sm:min-h-[300px]">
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
                  "linear-gradient(145deg, var(--ink) 0%, var(--brass-deep) 48%, var(--accent) 100%)",
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />

          <div className="relative z-10 flex min-h-[260px] flex-col items-center justify-end px-6 py-10 text-center sm:min-h-[300px] sm:px-10">
            {barbearia.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={barbearia.logo_url}
                alt=""
                className="mb-5 h-auto max-h-40 w-auto max-w-[min(100%,380px)] object-contain drop-shadow-sm sm:max-h-44"
              />
            ) : (
              <div
                className="mb-5 flex size-16 items-center justify-center rounded-2xl font-display text-2xl font-semibold text-[var(--on-accent)] ring-2 ring-white/25 sm:size-[4.5rem]"
                style={{ background: "var(--accent)" }}
              >
                {barbearia.nome.slice(0, 1).toUpperCase()}
              </div>
            )}

            <h2 className="max-w-xl font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {barbearia.nome}
            </h2>

            {barbearia.sobre ? (
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/80">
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

              {podeCopiarBarbearia ? (
                <CopyLinkButton
                  link={urlBarbearia}
                  className="inline-flex items-center justify-center rounded-full border border-white/35 bg-white/10 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition hover:bg-white/20"
                />
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="painel-moldura animate-enter-delayed mt-10 px-5 py-8 sm:px-8">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          Equipe
        </h2>

        {membros.length === 0 ? (
          <p className="muted mt-6 max-w-sm text-sm">
            Ninguém aparece na equipe ainda. No perfil, o admin pode marcar
            “aparecer na equipe”.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {membros.map((membro) => (
              <MembroCard
                key={membro.id}
                membro={membro}
                barbeariaSlug={barbearia.slug}
                mostrarLinkPublico={
                  usuario.papel === "admin" ||
                  usuario.pode_ver_todos ||
                  membro.id === usuario.id
                }
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
