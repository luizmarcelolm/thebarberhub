import { BarbeariaForm } from "@/components/configuracoes/barbearia-form";
import { PerfilForm } from "@/components/configuracoes/perfil-form";
import { GerarConviteFuncionario } from "@/components/convites/gerar-convite-funcionario";
import { ListaConvites } from "@/components/convites/lista-convites";
import { LinkCopiavel } from "@/components/publico/link-copiavel";
import { linkPublicoBarbearia, linkPublicoMembro } from "@/lib/app-url";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { type Convite } from "@/lib/convites";
import { createClient } from "@/lib/supabase/server";
import type { Barbearia } from "@/lib/types";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function ConfiguracoesPage() {
  const usuario = await requireUsuario();

  if (usuario.papel === "super_admin") {
    redirect("/painel");
  }

  await requirePagamentoAtivo(usuario);

  const supabase = await createClient();
  let barbearia: Barbearia | null = null;
  let convites: Convite[] = [];
  let urlBarbearia = "";
  let urlMembro = "";

  if (usuario.barbearia_id) {
    const precisaConvites = usuario.papel === "admin";
    const [barbeariaRes, convitesRes] = await Promise.all([
      supabase
        .from("barbearias")
        .select("*")
        .eq("id", usuario.barbearia_id)
        .maybeSingle(),
      precisaConvites
        ? supabase
            .from("convites")
            .select("*")
            .eq("barbearia_id", usuario.barbearia_id)
            .is("usado_em", null)
            .gt("expira_em", new Date().toISOString())
            .order("criado_em", { ascending: false })
        : Promise.resolve({ data: null }),
    ]);

    barbearia = barbeariaRes.data as Barbearia | null;
    if (precisaConvites) {
      convites = (convitesRes.data ?? []) as Convite[];
    }

    if (barbearia) {
      urlBarbearia = linkPublicoBarbearia(barbearia.slug);
      const aparece =
        usuario.papel === "funcionario" || usuario.aparece_na_equipe;
      if (aparece && usuario.slug) {
        urlMembro = linkPublicoMembro(barbearia.slug, usuario.slug);
      }
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="animate-enter">
        <p className="eyebrow">Menu</p>
        <h1 className="page-title mt-2">Configurações</h1>
      </div>

      <div className="mt-8 space-y-6">
        {usuario.papel === "admin" && barbearia ? (
          <section className="surface animate-enter-delayed p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Dados da barbearia
            </h2>
            <div className="mt-4">
              <BarbeariaForm barbearia={barbearia} />
            </div>
            <LinkCopiavel
              label="Link público da barbearia"
              link={urlBarbearia}
            />
          </section>
        ) : null}

        <section className="surface animate-enter-delayed p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Perfil
          </h2>
          <div className="mt-4">
            <PerfilForm usuario={usuario} />
          </div>
          {urlMembro ? (
            <LinkCopiavel label="Seu link público" link={urlMembro} />
          ) : usuario.papel === "admin" ? (
            <p className="muted mt-4 text-xs">
              Marque “aparecer na equipe” para gerar seu link público.
            </p>
          ) : null}
        </section>

        {usuario.papel === "admin" ? (
          <section className="surface animate-enter-delayed p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Convite de funcionario
            </h2>
            <div className="mt-4 grid gap-6 lg:grid-cols-2">
              <GerarConviteFuncionario />
              <div>
                <h3 className="text-sm font-semibold">Convites ativos</h3>
                <div className="mt-3">
                  <ListaConvites convites={convites} />
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <p className="text-sm">
          <Link href="/painel/equipe" className="underline">
            Voltar para Equipe
          </Link>
        </p>
      </div>
    </main>
  );
}
