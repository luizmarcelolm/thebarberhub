import { getPagamentoBarbearia } from "@/lib/auth/get-pagamento-barbearia";
import type { Usuario } from "@/lib/types";
import { redirect } from "next/navigation";

export async function requirePagamentoAtivo(usuario: Usuario) {
  const pagamento = await getPagamentoBarbearia(usuario);
  if (pagamento.status === "bloqueado") {
    redirect("/painel/bloqueado");
  }
  return pagamento;
}
