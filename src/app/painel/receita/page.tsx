import { SuperAdminFaturamento } from "@/components/dashboard/super-admin-faturamento";
import { listarHistoricoPagamentosPlataforma } from "@/app/painel/actions";
import { listarAgendamentosPlataforma } from "@/lib/agendamentos";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { createClient } from "@/lib/supabase/server";
import type { Barbearia } from "@/lib/types";
import { redirect } from "next/navigation";

/** Super admin: faturamento da plataforma e das barbearias. */
export default async function ReceitaPage() {
  const usuario = await requireUsuario();
  if (usuario.papel !== "super_admin") redirect("/painel/home");

  const supabase = await createClient();
  const [barbeariasRes, agendamentos, historicoPagamentos] = await Promise.all([
    supabase
      .from("barbearias")
      .select("id, nome, slug, pago_ate, mensalidade")
      .order("nome", { ascending: true }),
    listarAgendamentosPlataforma(),
    listarHistoricoPagamentosPlataforma(),
  ]);

  const barbearias = ((barbeariasRes.data ?? []) as Barbearia[]).map((b) => ({
    ...b,
    mensalidade: Number(b.mensalidade ?? 99.9) || 99.9,
  }));

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-6 sm:py-10">
      <div className="animate-enter">
        <p className="eyebrow">Plataforma</p>
        <h1 className="page-title mt-2">Faturamento</h1>
      </div>
      <SuperAdminFaturamento
        barbearias={barbearias}
        agendamentos={agendamentos}
        historicoPagamentos={historicoPagamentos}
      />
    </main>
  );
}
