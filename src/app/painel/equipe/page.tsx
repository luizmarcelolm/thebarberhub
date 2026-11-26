import { MembroCard } from "@/components/equipe/membro-card";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { listarEquipe } from "@/lib/equipe";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function EquipePage() {
  const usuario = await requireUsuario();

  if (usuario.papel === "super_admin") {
    redirect("/painel");
  }

  if (!usuario.barbearia_id) {
    redirect("/painel");
  }

  await requirePagamentoAtivo(usuario);

  const supabase = await createClient();
  const [membros, barbeariaRes] = await Promise.all([
    listarEquipe(usuario.barbearia_id),
    supabase
      .from("barbearias")
      .select("slug")
      .eq("id", usuario.barbearia_id)
      .maybeSingle(),
  ]);

  const barbeariaSlug = barbeariaRes.data?.slug ?? "";

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          Equipe
        </h1>

        {membros.length === 0 ? (
          <p className="muted mt-6 max-w-sm text-sm">
            Ninguém aparece na equipe ainda. No perfil, o admin pode marcar
            “aparecer na equipe”.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {membros.map((membro) => (
              <MembroCard
                key={membro.id}
                membro={membro}
                barbeariaSlug={barbeariaSlug}
                mostrarLinkPublico={
                  usuario.papel === "admin" ||
                  usuario.pode_ver_todos ||
                  membro.id === usuario.id
                }
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
