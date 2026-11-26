import { GerarConviteFuncionario } from "@/components/convites/gerar-convite-funcionario";
import { LinkCopiavel } from "@/components/publico/link-copiavel";
import { linkPublicoBarbearia } from "@/lib/app-url";
import {
  podeGerirBarbearia,
  requireBarbeariaAtiva,
} from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function LinksPage() {
  const usuario = await requireUsuario();

  if (!podeGerirBarbearia(usuario)) {
    redirect("/painel/home");
  }

  const barbeariaId = await requireBarbeariaAtiva(usuario);
  await requirePagamentoAtivo(usuario);

  const supabase = await createClient();
  const { data } = await supabase
    .from("barbearias")
    .select("slug")
    .eq("id", barbeariaId)
    .maybeSingle();

  const slug = data?.slug ?? "";
  const urlBarbearia = slug ? linkPublicoBarbearia(slug) : "";

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <div className="text-center">
          <p className="eyebrow">Compartilhar</p>
          <h1 className="page-title mt-2">Gerar link</h1>
          <p className="muted mx-auto mt-2 max-w-md text-[15px] leading-relaxed">
            Convide a equipe ou compartilhe a página da barbearia.
          </p>
        </div>

        <div className="mt-8 space-y-5">
          <section className="surface p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Cadastro de funcionário
            </h2>
            <p className="muted mt-1 text-sm leading-relaxed">
              Gere um link para o funcionário criar o próprio acesso.
            </p>
            <div className="mt-5">
              <GerarConviteFuncionario />
            </div>
          </section>

          <section className="surface p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Conhecer a barbearia
            </h2>
            <p className="muted mt-1 text-sm leading-relaxed">
              Envie para clientes ou conhecidos verem a página pública.
            </p>
            {urlBarbearia ? (
              <LinkCopiavel
                label="Link público da barbearia"
                link={urlBarbearia}
              />
            ) : (
              <p className="muted mt-4 text-sm">
                Cadastre o slug da barbearia para liberar o link.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
