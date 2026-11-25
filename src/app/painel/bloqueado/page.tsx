import { PagamentoBloqueio } from "@/components/pagamento/pagamento-bloqueio";
import { getPagamentoBarbearia } from "@/lib/auth/get-pagamento-barbearia";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<{ from?: string }>;
};

export default async function PainelBloqueadoPage({ searchParams }: Props) {
  const usuario = await requireUsuario();
  const pagamento = await getPagamentoBarbearia(usuario);
  const params = await searchParams;

  if (usuario.papel === "super_admin" || pagamento.status !== "bloqueado") {
    redirect("/painel");
  }

  return (
    <PagamentoBloqueio
      mostrarModalLogin={params.from === "login"}
      barbeariaNome={pagamento.barbeariaNome}
    />
  );
}
