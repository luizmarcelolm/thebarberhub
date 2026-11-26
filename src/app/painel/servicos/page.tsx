import { ServicosManager } from "@/components/servicos/servicos-manager";
import {
  podeGerirBarbearia,
  requireBarbeariaAtiva,
} from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { listarServicos } from "@/lib/servicos";
import { redirect } from "next/navigation";

export default async function ServicosPage() {
  const usuario = await requireUsuario();

  if (!podeGerirBarbearia(usuario)) {
    redirect("/painel/home");
  }

  const barbeariaId = await requireBarbeariaAtiva(usuario);
  await requirePagamentoAtivo(usuario);

  const servicos = await listarServicos(barbeariaId);

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          Serviços
        </h1>
        <p className="muted mt-2 max-w-md text-sm">
          Organize cortes e produtos. Só o administrador pode editar.
        </p>

        <div className="mt-8">
          <ServicosManager servicos={servicos} />
        </div>
      </div>
    </main>
  );
}
