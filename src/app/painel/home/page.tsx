import { CopyLinkButton } from "@/components/convites/copy-link-button";
import { BarbeariaContato } from "@/components/publico/barbearia-contato";
import { BarbeariaLogo } from "@/components/publico/barbearia-logo";
import { SobreBarbearia } from "@/components/publico/sobre-barbearia";
import { HomeAbas } from "@/components/servicos/home-abas";
import { linkPublicoBarbearia } from "@/lib/app-url";
import {
  podeGerirBarbearia,
  requireBarbeariaAtiva,
} from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { listarEquipe } from "@/lib/equipe";
import { listarServicos } from "@/lib/servicos";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function HomePainelPage() {
  const usuario = await requireUsuario();
  const barbeariaId = await requireBarbeariaAtiva(usuario);

  await requirePagamentoAtivo(usuario);

  const gestor = podeGerirBarbearia(usuario);
  const supabase = await createClient();
  const [membros, barbeariaRes, servicos] = await Promise.all([
    listarEquipe(barbeariaId),
    supabase
      .from("barbearias")
      .select(
        "nome, slug, logo_url, logo_moldura, foto_url, sobre, whatsapp, endereco_rua, endereco_numero, endereco_bairro, endereco_cidade, email, instagram, facebook, tiktok, youtube",
      )
      .eq("id", barbeariaId)
      .maybeSingle(),
    listarServicos(barbeariaId),
  ]);

  const barbearia = barbeariaRes.data;
  if (!barbearia) {
    redirect(
      usuario.papel === "super_admin" ? "/painel/dashboard" : "/painel",
    );
  }

  const urlBarbearia = barbearia.slug
    ? linkPublicoBarbearia(barbearia.slug)
    : "";
  const podeCopiarBarbearia = Boolean(urlBarbearia) && gestor;

  const cortes = servicos.filter((s) => s.categoria === "cortes");
  const produtos = servicos.filter((s) => s.categoria === "produtos");

  return (
    <main className="flex min-h-[calc(100dvh-4.25rem-env(safe-area-inset-bottom)-env(safe-area-inset-top))] w-full flex-col lg:min-h-dvh">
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
              tituloAs="h2"
              acoesExtra={
                podeCopiarBarbearia ? (
                  <CopyLinkButton
                    link={urlBarbearia}
                    className="inline-flex items-center justify-center rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_70%,transparent)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)] transition hover:border-[var(--accent)]"
                  />
                ) : null
              }
            />
          }
          cortes={cortes}
          produtos={produtos}
          equipe={{
            tipo: "painel",
            membros,
            barbeariaSlug: barbearia.slug,
            linkPublicoIds: membros
              .filter(
                (membro) =>
                  gestor ||
                  usuario.pode_ver_todos ||
                  membro.id === usuario.id,
              )
              .map((membro) => membro.id),
            agendaIds: membros
              .filter(
                (membro) => gestor || membro.id === usuario.id,
              )
              .map((membro) => membro.id),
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
    </main>
  );
}
