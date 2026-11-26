import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { logout } from "@/app/login/actions";
import { redirect } from "next/navigation";

export default async function PainelPage() {
  const usuario = await requireUsuario();

  if (usuario.papel === "super_admin") {
    redirect("/painel/dashboard");
  }

  if (usuario.papel === "admin" || usuario.papel === "funcionario") {
    if (usuario.barbearia_id) {
      await requirePagamentoAtivo(usuario);
      redirect("/painel/home");
    }

    return (
      <main className="mx-auto max-w-lg px-6 py-10">
        <p className="eyebrow">Atenção</p>
        <h1 className="page-title mt-2">Barbearia não vinculada</h1>
        <p className="muted mt-3 text-[15px] leading-relaxed">
          Seu login existe, mas não há `barbearia_id` no perfil. Veja a tabela
          `usuarios` no Supabase ou refaça o onboarding com um convite novo.
        </p>
        <form action={logout}>
          <button type="submit" className="btn-primary mt-6">
            Sair e ir ao login
          </button>
        </form>
      </main>
    );
  }

  redirect("/login");
}
