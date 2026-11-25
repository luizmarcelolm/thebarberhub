import { createClient } from "@/lib/supabase/server";
import {
  statusPagamento,
  type StatusPagamento,
} from "@/lib/pagamento";
import type { Usuario } from "@/lib/types";

export type PagamentoBarbearia = {
  status: StatusPagamento;
  pagoAte: string | null;
  barbeariaId: string | null;
  barbeariaNome: string | null;
};

export async function getPagamentoBarbearia(
  usuario: Usuario,
): Promise<PagamentoBarbearia> {
  if (usuario.papel === "super_admin" || !usuario.barbearia_id) {
    return {
      status: "ok",
      pagoAte: null,
      barbeariaId: null,
      barbeariaNome: null,
    };
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("barbearias")
    .select("id, nome, pago_ate")
    .eq("id", usuario.barbearia_id)
    .maybeSingle();

  const pagoAte = data?.pago_ate ?? null;

  return {
    status: statusPagamento(pagoAte),
    pagoAte,
    barbeariaId: data?.id ?? usuario.barbearia_id,
    barbeariaNome: data?.nome ?? null,
  };
}
