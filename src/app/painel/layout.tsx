import { PainelShell } from "@/components/layout/painel-shell";
import { PagamentoAlertaPopup } from "@/components/pagamento/pagamento-alerta-popup";
import { getPagamentoBarbearia } from "@/lib/auth/get-pagamento-barbearia";
import { requireUsuario } from "@/lib/auth/require-usuario";

export default async function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const usuario = await requireUsuario();
  const pagamento = await getPagamentoBarbearia(usuario);

  const showBarbeariaNav =
    (usuario.papel === "admin" || usuario.papel === "funcionario") &&
    Boolean(usuario.barbearia_id) &&
    pagamento.status !== "bloqueado";

  return (
    <PainelShell
      userName={usuario.nome}
      papel={usuario.papel}
      tema={usuario.tema}
      showBarbeariaNav={showBarbeariaNav}
      pagamentoStatus={pagamento.status}
    >
      {pagamento.status === "alerta" &&
      pagamento.barbeariaId &&
      pagamento.pagoAte ? (
        <PagamentoAlertaPopup
          barbeariaId={pagamento.barbeariaId}
          pagoAte={pagamento.pagoAte}
        />
      ) : null}
      {children}
    </PainelShell>
  );
}
