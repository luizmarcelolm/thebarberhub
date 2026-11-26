import { PerfilForm } from "@/components/configuracoes/perfil-form";
import { LinkCopiavel } from "@/components/publico/link-copiavel";
import { linkPublicoMembro } from "@/lib/app-url";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { createClient } from "@/lib/supabase/server";

export default async function ConfigAdmPage() {
  const usuario = await requireUsuario();

  await requirePagamentoAtivo(usuario);

  let urlMembro = "";
  if (usuario.barbearia_id) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("barbearias")
      .select("slug")
      .eq("id", usuario.barbearia_id)
      .maybeSingle();

    const aparece =
      usuario.papel === "funcionario" || usuario.aparece_na_equipe;
    if (aparece && usuario.slug && data?.slug) {
      urlMembro = linkPublicoMembro(data.slug, usuario.slug);
    }
  }

  const titulo =
    usuario.papel === "admin"
      ? "Dados do administrador"
      : "Meu perfil";

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <div className="text-center">
          <p className="eyebrow">Configurações</p>
          <h1 className="page-title mt-2">{titulo}</h1>
          <p className="muted mx-auto mt-2 max-w-md text-[15px] leading-relaxed">
            {usuario.papel === "admin"
              ? "Dados do dono da barbearia."
              : usuario.papel === "super_admin"
                ? "Seus dados de acesso à plataforma."
                : "Seus dados na equipe."}
          </p>
        </div>

        <section className="surface mt-8 p-6">
          <PerfilForm usuario={usuario} />
          {urlMembro ? (
            <LinkCopiavel label="Seu link público" link={urlMembro} />
          ) : usuario.papel === "admin" ? (
            <p className="muted mt-4 text-xs">
              Marque “aparecer na equipe” para gerar seu link público.
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
