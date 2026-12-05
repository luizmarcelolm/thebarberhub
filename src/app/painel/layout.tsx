import { PainelShell } from "@/components/layout/painel-shell";
import { PagamentoAlertaPopup } from "@/components/pagamento/pagamento-alerta-popup";
import { getBarbeariaAtivaId } from "@/lib/auth/barbearia-contexto";
import { getPagamentoBarbearia } from "@/lib/auth/get-pagamento-barbearia";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { createClient } from "@/lib/supabase/server";
import {
  FUNDO_SUPER_ADMIN,
  resolverFundoPainelUrl,
} from "@/lib/fundos-painel";
import {
  TEMA_PLATAFORMA_COOKIE,
  parseTemaPlataforma,
} from "@/lib/tema-plataforma";
import { parseTemaCores, type TemaMarcaId } from "@/lib/temas-marca";
import { cookies } from "next/headers";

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

  const barbeariaAtivaId = await getBarbeariaAtivaId(usuario);
  const isSuperAdmin = usuario.papel === "super_admin";

  const showBarbeariaNav =
    isSuperAdmin ||
    ((usuario.papel === "admin" || usuario.papel === "funcionario") &&
      Boolean(usuario.barbearia_id) &&
      pagamento.status !== "bloqueado");

  let temaMarca: TemaMarcaId | null = null;
  let temaCores = null as ReturnType<typeof parseTemaCores>;
  // Super admin: aparência própria da plataforma (não herda a da loja).
  let fundoPainelUrl: string | null = isSuperAdmin
    ? FUNDO_SUPER_ADMIN
    : resolverFundoPainelUrl("atelier");

  if (isSuperAdmin) {
    const jar = await cookies();
    const tema = parseTemaPlataforma(jar.get(TEMA_PLATAFORMA_COOKIE)?.value);
    temaMarca = tema.tema_marca;
    temaCores = tema.tema_cores;
    fundoPainelUrl = resolverFundoPainelUrl(tema.fundo);
  }
  let barbeariaSelecionadaNome: string | null = null;

  if (isSuperAdmin && barbeariaAtivaId) {
    const { data } = await supabase
      .from("barbearias")
      .select("nome")
      .eq("id", barbeariaAtivaId)
      .maybeSingle();
    barbeariaSelecionadaNome = data?.nome ?? null;
  }

  if (barbeariaAtivaId && !isSuperAdmin) {
    const { data } = await supabase
      .from("barbearias")
      .select("tema_marca, tema_cores, fundo_painel")
      .eq("id", barbeariaAtivaId)
      .maybeSingle();
    temaMarca = (data?.tema_marca as TemaMarcaId | undefined) ?? "classico";
    temaCores = parseTemaCores(data?.tema_cores);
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
      barbeariaSelecionadaId={isSuperAdmin ? barbeariaAtivaId : null}
      barbeariaSelecionadaNome={barbeariaSelecionadaNome}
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
