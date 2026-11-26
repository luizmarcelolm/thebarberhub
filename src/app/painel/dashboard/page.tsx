import { DashboardAbas } from "@/components/dashboard/dashboard-abas";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { type Convite } from "@/lib/convites";
import { createClient } from "@/lib/supabase/server";
import type { Barbearia } from "@/lib/types";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const usuario = await requireUsuario();

  if (usuario.papel !== "super_admin") {
    redirect("/painel/home");
  }

  const supabase = await createClient();

  const [barbeariasRes, convitesRes] = await Promise.all([
    supabase
      .from("barbearias")
      .select(
        "id, nome, nome_responsavel, slug, pago_ate, criado_em, atualizado_em, logo_url, foto_url, sobre, whatsapp",
      )
      .order("nome", { ascending: true }),
    supabase
      .from("convites")
      .select("*")
      .is("usado_em", null)
      .gt("expira_em", new Date().toISOString())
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
          Selecione uma barbearia no menu para gerenciar a loja.
        </p>
      </div>

      <DashboardAbas barbearias={barbearias} convites={convites} />
    </main>
  );
}
