import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { GerarConviteAdmin } from "@/components/convites/gerar-convite-admin";
import { FuncionarioDashboard } from "@/components/dashboard/funcionario-dashboard";
import {
  listarAgendamentosBarbearia,
  listarAgendamentosMembro,
} from "@/lib/agendamentos";
import { requireBarbeariaAtiva } from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { listarFuncionariosBarbearia } from "@/lib/equipe";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const usuario = await requireUsuario();

  if (usuario.papel === "funcionario") {
    const barbeariaId = await requireBarbeariaAtiva(usuario);
    await requirePagamentoAtivo(usuario);
    const agendamentos = await listarAgendamentosMembro(
      barbeariaId,
      usuario.id,
    );
    return (
      <FuncionarioDashboard
        agendamentos={agendamentos}
        nome={usuario.nome}
      />
    );
  }

  if (usuario.papel === "admin") {
    const barbeariaId = await requireBarbeariaAtiva(usuario);
    await requirePagamentoAtivo(usuario);
    const [agendamentos, funcionarios] = await Promise.all([
      listarAgendamentosBarbearia(barbeariaId),
      listarFuncionariosBarbearia(barbeariaId),
    ]);
    return (
      <AdminDashboard
        agendamentos={agendamentos}
        funcionarios={funcionarios}
        nomeAdmin={usuario.nome}
      />
    );
  }

  if (usuario.papel !== "super_admin") {
    redirect("/painel/home");
  }

  const supabase = await createClient();
  const { count } = await supabase
    .from("barbearias")
    .select("id", { count: "exact", head: true });

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-6 sm:py-10">
      <div className="animate-enter">
        <p className="eyebrow">Plataforma</p>
        <h1 className="page-title mt-2">Olá, {usuario.nome.split(" ")[0]}</h1>
      </div>

      <div className="mt-6 space-y-6 animate-enter">
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="surface p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Barbearias
            </h2>
            <p className="mt-6 font-display text-4xl font-semibold tracking-tight">
              {count ?? 0}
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

        <section className="surface p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Convites de admin
          </h2>
          <div className="mt-5">
            <GerarConviteAdmin />
          </div>
        </section>
      </div>
    </main>
  );
}
