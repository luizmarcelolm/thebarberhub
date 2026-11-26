import { AgendaManager } from "@/components/agenda/agenda-manager";
import { listarAgendamentosMembro } from "@/lib/agendamentos";
import {
  podeGerirBarbearia,
  requireBarbeariaAtiva,
} from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { listarFuncionariosBarbearia } from "@/lib/equipe";
import { listarServicos } from "@/lib/servicos";
import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<{ membro?: string }>;
};

export default async function AgendaPage({ searchParams }: Props) {
  const usuario = await requireUsuario();
  const barbeariaId = await requireBarbeariaAtiva(usuario);

  await requirePagamentoAtivo(usuario);

  const isAdmin = podeGerirBarbearia(usuario);
  const isSuperAdmin = usuario.papel === "super_admin";
  const params = await searchParams;
  const membroParam = params.membro?.trim() || "";

  if (!isAdmin && membroParam && membroParam !== usuario.id) {
    redirect("/painel/agenda");
  }

  const funcionarios = isAdmin
    ? await listarFuncionariosBarbearia(barbeariaId)
    : [];

  const opcoesAdmin = isAdmin
    ? [
        ...(isSuperAdmin
          ? []
          : [{ id: usuario.id, nome: `${usuario.nome} (você)` }]),
        ...funcionarios.map((f) => ({
          id: f.id,
          nome: f.pausado ? `${f.nome} (pausado)` : f.nome,
        })),
      ]
    : [];

  let membroId = usuario.id;
  let membroNome = usuario.nome;

  if (isAdmin) {
    if (membroParam) {
      const escolhido = opcoesAdmin.find((o) => o.id === membroParam);
      if (!escolhido) {
        redirect("/painel/agenda");
      }
      membroId = escolhido.id;
      membroNome =
        escolhido.id === usuario.id ? usuario.nome : escolhido.nome;
    } else if (isSuperAdmin) {
      const primeiro = opcoesAdmin[0];
      if (!primeiro) {
        return (
          <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
            <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
                Agenda
              </h1>
              <p className="muted mt-3 text-sm">
                Esta barbearia ainda não tem funcionários com agenda.
              </p>
            </div>
          </main>
        );
      }
      membroId = primeiro.id;
      membroNome = primeiro.nome;
    }
  }

  const [agendamentos, servicos] = await Promise.all([
    listarAgendamentosMembro(barbeariaId, membroId),
    listarServicos(barbeariaId),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <AgendaManager
          membroId={membroId}
          membroNome={membroNome}
          agendamentos={agendamentos}
          servicos={servicos}
          funcionarios={isAdmin ? opcoesAdmin : undefined}
          somenteLeitura={isAdmin && membroId !== usuario.id}
        />
      </div>
    </main>
  );
}
