import { TemaForm } from "@/components/configuracoes/tema-form";
import {
  podeGerirBarbearia,
  requireBarbeariaAtiva,
} from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { createClient } from "@/lib/supabase/server";
import { parseTemaCores, type TemaMarcaId } from "@/lib/temas-marca";
import { redirect } from "next/navigation";

export default async function TemaPage() {
  const usuario = await requireUsuario();

  if (!podeGerirBarbearia(usuario)) {
    redirect("/painel/home");
  }

  const barbeariaId = await requireBarbeariaAtiva(usuario);
  await requirePagamentoAtivo(usuario);

  const supabase = await createClient();
  const { data } = await supabase
    .from("barbearias")
    .select("tema_marca, tema_cores, fundo_painel")
    .eq("id", barbeariaId)
    .maybeSingle();

  const temaAtual = (data?.tema_marca as TemaMarcaId | undefined) ?? "classico";
  const coresAtuais = parseTemaCores(data?.tema_cores);
  const fundoAtual = data?.fundo_painel ?? "atelier";

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <div className="text-center">
          <p className="eyebrow">Identidade</p>
          <h1 className="page-title mt-2">Tema</h1>
        </div>

        <div className="mt-8">
          <TemaForm
            temaAtual={temaAtual}
            coresAtuais={coresAtuais}
            fundoAtual={fundoAtual}
          />
        </div>
      </div>
    </main>
  );
}
