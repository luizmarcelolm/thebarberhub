import { AtendimentoAvulsoForm } from "@/components/agenda/atendimento-avulso-form";
import { requireBarbeariaAtiva } from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { listarServicos } from "@/lib/servicos";
import { redirect } from "next/navigation";

export default async function AgendaAvulsoPage() {
  const usuario = await requireUsuario();

  if (usuario.papel !== "funcionario" && usuario.papel !== "admin") {
    redirect("/painel/dashboard");
  }

  const barbeariaId = await requireBarbeariaAtiva(usuario);
  await requirePagamentoAtivo(usuario);

  const servicos = await listarServicos(barbeariaId);

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <div className="text-center">
          <p className="eyebrow">Agenda</p>
          <h1 className="page-title mt-2">Sem agendamento</h1>
          <p className="muted mx-auto mt-2 max-w-md text-[15px] leading-relaxed">
            Registre um cliente que chegou na hora, sem horário marcado.
          </p>
        </div>

        <div className="mt-8">
          <AtendimentoAvulsoForm servicos={servicos} />
        </div>
      </div>
    </main>
  );
}
