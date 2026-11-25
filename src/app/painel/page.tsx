import { GerarConviteAdmin } from "@/components/convites/gerar-convite-admin";
import { ListaConvites } from "@/components/convites/lista-convites";
import { PlanoBarbearias } from "@/components/pagamento/plano-barbearias";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { limparConvitesInvalidos, type Convite } from "@/lib/convites";
import { createClient } from "@/lib/supabase/server";
import type { Barbearia } from "@/lib/types";
import { logout } from "@/app/login/actions";
import { redirect } from "next/navigation";

export default async function PainelPage() {
  const usuario = await requireUsuario();

  if (usuario.papel === "admin" || usuario.papel === "funcionario") {
    if (usuario.barbearia_id) {
      await requirePagamentoAtivo(usuario);
      redirect("/painel/equipe");
    }

    return (
      <main className="mx-auto max-w-lg px-6 py-10">
        <p className="eyebrow">Atenção</p>
        <h1 className="page-title mt-2">Barbearia não vinculada</h1>
        <p className="muted mt-3 text-[15px] leading-relaxed">
          Seu login existe, mas não há `barbearia_id` no perfil. Veja a tabela
          `usuarios` no Supabase ou refaça o onboarding com um convite novo.
        </p>
        <form action={logout}>
          <button type="submit" className="btn-primary mt-6">
            Sair e ir ao login
          </button>
        </form>
      </main>
    );
  }

  await limparConvitesInvalidos();
  const supabase = await createClient();

  const [barbeariasRes, convitesRes] = await Promise.all([
    supabase
      .from("barbearias")
      .select("id, nome, nome_responsavel, slug, pago_ate, criado_em, atualizado_em, logo_url, foto_url, sobre, whatsapp")
      .order("nome", { ascending: true }),
    supabase
      .from("convites")
      .select("*")
      .is("usado_em", null)
      .order("criado_em", { ascending: false }),
  ]);

  const barbearias = (barbeariasRes.data ?? []) as Barbearia[];
  const convites = (convitesRes.data ?? []) as Convite[];

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="animate-enter">
        <p className="eyebrow">Plataforma</p>
        <h1 className="page-title mt-2">Olá, {usuario.nome.split(" ")[0]}</h1>
        <p className="muted mt-2 max-w-xl text-[15px] leading-relaxed">
          Gere convites para donos de barbearia e acompanhe a plataforma.
        </p>
      </div>

      <div className="animate-enter-delayed mt-8 grid gap-4 sm:grid-cols-2">
        <section className="surface p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Barbearias
          </h2>
          <p className="mt-6 font-display text-4xl font-semibold tracking-tight">
            {barbearias.length}
          </p>
          <p className="muted mt-1 text-sm">cadastradas</p>
        </section>
        <section className="surface p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Seu acesso
          </h2>
          <p className="muted mt-3 text-sm leading-relaxed">
            Super admin — visão de toda a plataforma.
          </p>
        </section>
      </div>

      <section className="surface animate-enter-delayed mt-6 p-6">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Plano das barbearias
        </h2>
        <p className="muted mt-2 text-sm leading-relaxed">
          Atualize `pago_ate` para liberar ou estender o acesso.
        </p>
        <div className="mt-5">
          <PlanoBarbearias barbearias={barbearias} />
        </div>
      </section>

      <section className="surface animate-enter-delayed mt-6 p-6">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Convites de admin
        </h2>
        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          <GerarConviteAdmin />
          <div>
            <h3 className="text-sm font-semibold">Convites ativos</h3>
            <div className="mt-3">
              <ListaConvites convites={convites} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
