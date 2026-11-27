import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import {
  getBarbeariaAtivaId,
  podeGerirBarbearia,
} from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { listarAgendamentosBarbearia } from "@/lib/agendamentos";
import { listarFuncionariosBarbearia } from "@/lib/equipe";
import { redirect } from "next/navigation";

/** Faturamento da loja (admin e super admin com barbearia selecionada). */
export default async function FaturamentoPage() {
  const usuario = await requireUsuario();

  if (!podeGerirBarbearia(usuario)) {
    redirect("/painel/dashboard");
  }

  if (usuario.papel === "admin") {
    redirect("/painel/dashboard");
  }

  const barbeariaId = await getBarbeariaAtivaId(usuario);
  if (!barbeariaId) {
    redirect("/painel/dashboard");
  }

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
