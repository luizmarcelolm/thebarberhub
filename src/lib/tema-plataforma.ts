import {
  FUNDO_NENHUM,
  FUNDO_SUPER_ADMIN,
  isFundoPainelPresetId,
} from "@/lib/fundos-painel";
import {
  isTemaMarcaId,
  parseTemaCores,
  type TemaCoresCustom,
} from "@/lib/temas-marca";
import type { TemaMarcaId } from "@/lib/types";

/** Aparência do painel do super admin (guardada em cookie, por aparelho). */
export const TEMA_PLATAFORMA_COOKIE = "painel_tema_plataforma";

export type TemaPlataforma = {
  tema_marca: TemaMarcaId;
  tema_cores: TemaCoresCustom | null;
  fundo: string;
};

export const TEMA_PLATAFORMA_PADRAO: TemaPlataforma = {
  tema_marca: "classico",
  tema_cores: null,
  fundo: FUNDO_SUPER_ADMIN,
};

export function fundoPlataformaValido(valor: string): boolean {
  return (
    valor === FUNDO_NENHUM ||
    valor === FUNDO_SUPER_ADMIN ||
    isFundoPainelPresetId(valor)
  );
}

export function parseTemaPlataforma(raw: string | undefined): TemaPlataforma {
  if (!raw) return TEMA_PLATAFORMA_PADRAO;
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    const marca = String(obj.tema_marca ?? "");
    const tema_marca: TemaMarcaId = isTemaMarcaId(marca) ? marca : "classico";
    const cores = parseTemaCores(obj.tema_cores);
    const fundo = String(obj.fundo ?? "");
    return {
      tema_marca: tema_marca === "personalizado" && !cores ? "classico" : tema_marca,
      tema_cores: tema_marca === "personalizado" ? cores : null,
      fundo: fundoPlataformaValido(fundo) ? fundo : FUNDO_SUPER_ADMIN,
    };
  } catch {
    return TEMA_PLATAFORMA_PADRAO;
  }
}
