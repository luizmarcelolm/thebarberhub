export const FUNDO_NENHUM = "nenhum";

/** Fundo fixo do painel do super admin (só plataforma). */
export const FUNDO_SUPER_ADMIN = "/brand/fundo-super-admin.jpg";

export type FundoPainelPresetId =
  | "atelier"
  | "corte"
  | "salao"
  | "fade"
  | "tesoura"
  | "navalha"
  | "cadeira"
  | "ferramentas"
  | "poste";

export type FundoPainelPreset = {
  id: FundoPainelPresetId;
  nome: string;
  src: string;
};

/** 9 exemplos prontos de barbearia. */
export const FUNDOS_PAINEL: FundoPainelPreset[] = [
  {
    id: "atelier",
    nome: "Atelier",
    src: "/brand/fundos/atelier.jpg",
  },
  {
    id: "corte",
    nome: "Corte",
    src: "/brand/fundos/corte.jpg",
  },
  {
    id: "salao",
    nome: "Salão",
    src: "/brand/fundos/salao.jpg",
  },
  {
    id: "fade",
    nome: "Fade",
    src: "/brand/fundos/fade.jpg",
  },
  {
    id: "tesoura",
    nome: "Tesoura",
    src: "/brand/fundos/tesoura.jpg",
  },
  {
    id: "navalha",
    nome: "Navalha",
    src: "/brand/fundos/navalha.jpg",
  },
  {
    id: "cadeira",
    nome: "Cadeira",
    src: "/brand/fundos/cadeira.jpg",
  },
  {
    id: "ferramentas",
    nome: "Ferramentas",
    src: "/brand/fundos/ferramentas.jpg",
  },
  {
    id: "poste",
    nome: "Poste",
    src: "/brand/fundos/poste.jpg",
  },
];

const PRESET_IDS = new Set(FUNDOS_PAINEL.map((f) => f.id));

export function isFundoPainelPresetId(
  value: string,
): value is FundoPainelPresetId {
  return PRESET_IDS.has(value as FundoPainelPresetId);
}

export function isFundoPainelNenhum(valor: string | null | undefined): boolean {
  return !valor || valor === FUNDO_NENHUM;
}

/** CSS value for --painel-fundo */
export function cssFundoPainel(valor: string | null | undefined): string {
  const url = resolverFundoPainelUrl(valor);
  return url ? `url("${url}")` : "none";
}

/** URL da imagem, ou null se sem fundo. */
export function resolverFundoPainelUrl(
  valor: string | null | undefined,
): string | null {
  if (isFundoPainelNenhum(valor) || !valor) return null;
  if (isFundoPainelPresetId(valor)) {
    return FUNDOS_PAINEL.find((f) => f.id === valor)?.src ?? null;
  }
  if (
    valor.startsWith("http://") ||
    valor.startsWith("https://") ||
    valor.startsWith("/") ||
    valor.startsWith("blob:")
  ) {
    return valor;
  }
  return null;
}

export function fundoPainelEhCustom(valor: string | null | undefined): boolean {
  if (!valor || isFundoPainelNenhum(valor) || isFundoPainelPresetId(valor)) {
    return false;
  }
  return true;
}
