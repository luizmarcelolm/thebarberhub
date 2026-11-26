import { PainelShell } from "@/components/layout/painel-shell";
import { PagamentoAlertaPopup } from "@/components/pagamento/pagamento-alerta-popup";
import { getPagamentoBarbearia } from "@/lib/auth/get-pagamento-barbearia";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { createClient } from "@/lib/supabase/server";
import { resolverFundoPainelUrl } from "@/lib/fundos-painel";
import { parseTemaCores, type TemaMarcaId } from "@/lib/temas-marca";

export default async function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const usuario = await requireUsuario();
  const pagamento = await getPagamentoBarbearia(usuario);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const showBarbeariaNav =
    (usuario.papel === "admin" || usuario.papel === "funcionario") &&
    Boolean(usuario.barbearia_id) &&
    pagamento.status !== "bloqueado";

  let temaMarca: TemaMarcaId | null = null;
  let temaCores = null as ReturnType<typeof parseTemaCores>;
  let fundoPainelUrl: string | null = resolverFundoPainelUrl("atelier");

  if (usuario.barbearia_id) {
    const { data } = await supabase
      .from("barbearias")
      .select("tema_marca, tema_cores, fundo_painel")
      .eq("id", usuario.barbearia_id)
      .maybeSingle();
    temaMarca = (data?.tema_marca as TemaMarcaId | undefined) ?? "classico";
    temaCores = parseTemaCores(data?.tema_cores);
    // null no banco = ainda não escolheu → atelier; "nenhum" = sem imagem
    fundoPainelUrl = data?.fundo_painel
      ? resolverFundoPainelUrl(data.fundo_painel)
      : resolverFundoPainelUrl("atelier");
  }

  return (
    <PainelShell
      userEmail={user?.email ?? ""}
      papel={usuario.papel}
      showBarbeariaNav={showBarbeariaNav}
      pagamentoStatus={pagamento.status}
      temaMarca={temaMarca}
      temaCores={temaCores}
      fundoPainelUrl={fundoPainelUrl}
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
