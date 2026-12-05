import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import {
  DashboardAbas,
  type AbaDashboard,
} from "@/components/dashboard/dashboard-abas";
import { FuncionarioDashboard } from "@/components/dashboard/funcionario-dashboard";
import {
  listarAgendamentosBarbearia,
  listarAgendamentosMembro,
  listarAgendamentosPlataforma,
} from "@/lib/agendamentos";
import { listarHistoricoPagamentosPlataforma } from "@/app/painel/actions";
import { requireBarbeariaAtiva } from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { listarFuncionariosBarbearia } from "@/lib/equipe";
import { createClient } from "@/lib/supabase/server";
import type { Barbearia } from "@/lib/types";
import { redirect } from "next/navigation";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ aba?: string }>;
}) {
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

  const [barbeariasRes, agendamentos, historicoPagamentos] = await Promise.all([
    supabase
      .from("barbearias")
      .select(
        "id, nome, nome_responsavel, slug, pago_ate, mensalidade, criado_em, atualizado_em, logo_url, foto_url, sobre, whatsapp, email, endereco_rua, endereco_numero, endereco_bairro, endereco_cidade",
      )
      .order("nome", { ascending: true }),
    listarAgendamentosPlataforma(),
    listarHistoricoPagamentosPlataforma(),
  ]);

  const barbearias = ((barbeariasRes.data ?? []) as Barbearia[]).map((b) => ({
    ...b,
    mensalidade: Number(b.mensalidade ?? 99.9) || 99.9,
  }));

  const { aba } = await searchParams;
  const abaInicial: AbaDashboard =
    aba === "barbearias" || aba === "faturamento" ? aba : "convites";

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-6 sm:py-10">
      <div className="animate-enter">
        <p className="eyebrow">Plataforma</p>
        <h1 className="page-title mt-2">Olá, {usuario.nome.split(" ")[0]}</h1>
      </div>

      <DashboardAbas
        barbearias={barbearias}
        agendamentos={agendamentos}
        historicoPagamentos={historicoPagamentos}
        abaInicial={abaInicial}
      />
    </main>
  );
}
