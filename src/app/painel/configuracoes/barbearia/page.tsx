import { BarbeariaForm } from "@/components/configuracoes/barbearia-form";
import {
  podeGerirBarbearia,
  requireBarbeariaAtiva,
} from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { createClient } from "@/lib/supabase/server";
import type { Barbearia } from "@/lib/types";
import { redirect } from "next/navigation";

export default async function ConfigBarbeariaPage() {
  const usuario = await requireUsuario();

  if (!podeGerirBarbearia(usuario)) {
    redirect("/painel/configuracoes/adm");
  }

  const barbeariaId = await requireBarbeariaAtiva(usuario);
  await requirePagamentoAtivo(usuario);

  const supabase = await createClient();
  const { data } = await supabase
    .from("barbearias")
    .select("*")
    .eq("id", barbeariaId)
    .maybeSingle();

  const barbearia = data as Barbearia | null;
  if (!barbearia) {
    redirect(
      usuario.papel === "super_admin" ? "/painel/dashboard" : "/painel/home",
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <div className="text-center">
          <p className="eyebrow">Configurações</p>
          <h1 className="page-title mt-2">Dados da barbearia</h1>
          <p className="muted mx-auto mt-2 max-w-md text-[15px] leading-relaxed">
            Nome, contato, fotos e textos que o cliente vê.
          </p>
        </div>

        <section className="surface mt-8 p-6">
          <BarbeariaForm barbearia={barbearia} />
        </section>
      </div>
    </main>
  );
}
