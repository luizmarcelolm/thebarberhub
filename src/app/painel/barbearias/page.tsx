import { BarbeariasPlanos } from "@/components/dashboard/barbearias-planos";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { createClient } from "@/lib/supabase/server";
import type { Barbearia } from "@/lib/types";
import { redirect } from "next/navigation";

/** Super admin: planos e acesso às barbearias. */
export default async function BarbeariasPage() {
  const usuario = await requireUsuario();
  if (usuario.papel !== "super_admin") redirect("/painel/home");

  const supabase = await createClient();
  const { data } = await supabase
    .from("barbearias")
    .select(
      "id, nome, nome_responsavel, slug, pago_ate, mensalidade, criado_em, atualizado_em, logo_url, foto_url, sobre, whatsapp, email, endereco_rua, endereco_numero, endereco_bairro, endereco_cidade",
    )
    .order("nome", { ascending: true });

  const barbearias = ((data ?? []) as Barbearia[]).map((b) => ({
    ...b,
    mensalidade: Number(b.mensalidade ?? 99.9) || 99.9,
  }));

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-6 sm:py-10">
      <div className="animate-enter">
        <p className="eyebrow">Plataforma</p>
        <h1 className="page-title mt-2">Barbearias</h1>
      </div>
      <div className="mt-6 animate-enter">
        <BarbeariasPlanos barbearias={barbearias} />
      </div>
    </main>
  );
}
