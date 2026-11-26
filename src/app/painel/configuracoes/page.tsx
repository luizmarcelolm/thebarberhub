import { podeGerirBarbearia } from "@/lib/auth/barbearia-contexto";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { redirect } from "next/navigation";

export default async function ConfiguracoesPage() {
  const usuario = await requireUsuario();

  if (podeGerirBarbearia(usuario)) {
    redirect("/painel/configuracoes/barbearia");
  }

  redirect("/painel/configuracoes/adm");
}
