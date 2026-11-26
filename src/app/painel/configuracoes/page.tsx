import { requireUsuario } from "@/lib/auth/require-usuario";
import { redirect } from "next/navigation";

export default async function ConfiguracoesPage() {
  const usuario = await requireUsuario();

  if (usuario.papel === "super_admin") {
    redirect("/painel");
  }

  if (usuario.papel === "admin") {
    redirect("/painel/configuracoes/barbearia");
  }

  redirect("/painel/configuracoes/adm");
}
