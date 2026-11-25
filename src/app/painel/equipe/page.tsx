import { MembroCard } from "@/components/equipe/membro-card";
import { LinkCopiavel } from "@/components/publico/link-copiavel";
import { linkPublicoBarbearia } from "@/lib/app-url";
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

  // requirePagamentoAtivo usa cache do layout — sem query extra
  await requirePagamentoAtivo(usuario);

  const membros = await listarEquipe(usuario.barbearia_id);

  const supabase = await createClient();
  const { data: barbearia } = await supabase
    .from("barbearias")
    .select("slug")
    .eq("id", usuario.barbearia_id)
    .maybeSingle();
  const barbeariaSlug = barbearia?.slug ?? "";
  const urlBarbearia =
    usuario.papel === "admin" && barbeariaSlug
      ? linkPublicoBarbearia(barbeariaSlug)
      : "";

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="animate-enter">
        <p className="eyebrow">Menu</p>
        <h1 className="page-title mt-2">Equipe</h1>
        <p className="muted mt-2 text-[15px] leading-relaxed">
          {usuario.papel === "admin" || usuario.pode_ver_todos
            ? "Membros da barbearia."
            : "Seu perfil na equipe."}
        </p>
        {urlBarbearia ? (
          <LinkCopiavel
            label="Link público da barbearia"
            link={urlBarbearia}
          />
        ) : null}
      </div>

      {membros.length === 0 ? (
        <p className="muted mt-8 text-sm">
          Ninguém aparece na equipe ainda. No perfil, o admin pode marcar
          “aparecer na equipe”.
        </p>
      ) : (
        <div className="animate-enter-delayed mt-8 grid gap-4 sm:grid-cols-2">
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
    </main>
  );
}
