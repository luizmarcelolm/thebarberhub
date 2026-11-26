import type { CSSProperties } from "react";

export type TemaMarcaId =
  | "classico"
  | "navalha"
  | "couro"
  | "noite"
  | "limpo"
  | "madeira"
  | "carbono"
  | "areia"
  | "indigo"
  | "personalizado";

/** Cores que o admin escolhe à mão (o resto é derivado). */
export type TemaCoresCustom = {
  ink: string;
  paper: string;
  paperElevated: string;
  accent: string;
  onAccent: string;
};

export type TemaVars = {
  ink: string;
  inkSoft: string;
  paper: string;
  paperElevated: string;
  line: string;
  muted: string;
  accent: string;
  accentDeep: string;
  onAccent: string;
  glow: string;
};

export type TemaMarca = {
  id: Exclude<TemaMarcaId, "personalizado">;
  nome: string;
  descricao: string;
  vars: TemaVars;
};

/** Todos os temas prontos usam base escura — só o acento muda. */
export const TEMAS_MARCA: TemaMarca[] = [
  {
    id: "classico",
    nome: "Clássico",
    descricao: "Noite e ouro antigo",
    vars: {
      ink: "#f3ebe0",
      inkSoft: "#d4c4ae",
      paper: "#12100c",
      paperElevated: "#1c1812",
      line: "#3a3228",
      muted: "#9a8b78",
      accent: "#c4a035",
      accentDeep: "#9a7a1c",
      onAccent: "#1a1408",
      glow: "rgba(196, 160, 53, 0.28)",
    },
  },
  {
    id: "navalha",
    nome: "Navalha",
    descricao: "Grafite e ciano",
    vars: {
      ink: "#e8f4f8",
      inkSoft: "#b7d4de",
      paper: "#0a1218",
      paperElevated: "#121c24",
      line: "#243440",
      muted: "#7a96a4",
      accent: "#22d3ee",
      accentDeep: "#0891b2",
      onAccent: "#042f2e",
      glow: "rgba(34, 211, 238, 0.24)",
    },
  },
  {
    id: "couro",
    nome: "Couro",
    descricao: "Café e conhaque",
    vars: {
      ink: "#f5e6d8",
      inkSoft: "#d9b89a",
      paper: "#1a100c",
      paperElevated: "#261812",
      line: "#3f2a20",
      muted: "#a88870",
      accent: "#d97706",
      accentDeep: "#b45309",
      onAccent: "#1c0a02",
      glow: "rgba(217, 119, 6, 0.26)",
    },
  },
  {
    id: "noite",
    nome: "Noite",
    descricao: "Grafite e vinho",
    vars: {
      ink: "#f6efe8",
      inkSoft: "#d9d0c8",
      paper: "#121015",
      paperElevated: "#1c191c",
      line: "#2f2a2f",
      muted: "#9a908a",
      accent: "#e11d48",
      accentDeep: "#be123c",
      onAccent: "#ffffff",
      glow: "rgba(225, 29, 72, 0.22)",
    },
  },
  {
    id: "limpo",
    nome: "Limpo",
    descricao: "Floresta e musgo",
    vars: {
      ink: "#e8f5ec",
      inkSoft: "#b8d4c2",
      paper: "#0c1410",
      paperElevated: "#15201a",
      line: "#26362c",
      muted: "#84968a",
      accent: "#4ade80",
      accentDeep: "#16a34a",
      onAccent: "#052e16",
      glow: "rgba(74, 222, 128, 0.22)",
    },
  },
  {
    id: "madeira",
    nome: "Madeira",
    descricao: "Carvão e prata",
    vars: {
      ink: "#eceef1",
      inkSoft: "#c2c7ce",
      paper: "#111214",
      paperElevated: "#1a1c20",
      line: "#2e3238",
      muted: "#8b919a",
      accent: "#9ca3af",
      accentDeep: "#6b7280",
      onAccent: "#111214",
      glow: "rgba(156, 163, 175, 0.22)",
    },
  },
  {
    id: "carbono",
    nome: "Carbono",
    descricao: "Preto mate e limão",
    vars: {
      ink: "#e8ede9",
      inkSoft: "#b8c4bc",
      paper: "#0c0f0d",
      paperElevated: "#161a17",
      line: "#2a322c",
      muted: "#8a968e",
      accent: "#84cc16",
      accentDeep: "#65a30d",
      onAccent: "#0a0f08",
      glow: "rgba(132, 204, 22, 0.22)",
    },
  },
  {
    id: "areia",
    nome: "Areia",
    descricao: "Âmbar e fogo",
    vars: {
      ink: "#fff1e6",
      inkSoft: "#ffd4b0",
      paper: "#140e0a",
      paperElevated: "#1f1610",
      line: "#3a2a1c",
      muted: "#b08968",
      accent: "#fb923c",
      accentDeep: "#ea580c",
      onAccent: "#1c0a02",
      glow: "rgba(251, 146, 60, 0.26)",
    },
  },
  {
    id: "indigo",
    nome: "Índigo",
    descricao: "Roxo profundo e lilás",
    vars: {
      ink: "#f2ebf8",
      inkSoft: "#d4c4e6",
      paper: "#0a0610",
      paperElevated: "#120a1a",
      line: "#2a1838",
      muted: "#9a86ae",
      accent: "#a78bfa",
      accentDeep: "#7c3aed",
      onAccent: "#1a0b2e",
      glow: "rgba(167, 139, 250, 0.24)",
    },
  },
];

const HEX = /^#[0-9a-fA-F]{6}$/;

export function isHexColor(value: string): boolean {
  return HEX.test(value);
}

export function getTemaMarca(id: string | null | undefined): TemaMarca {
  if (id === "personalizado") return TEMAS_MARCA[0];
  return TEMAS_MARCA.find((t) => t.id === id) ?? TEMAS_MARCA[0];
}

export function isTemaMarcaId(value: string): value is TemaMarcaId {
  return (
    value === "personalizado" || TEMAS_MARCA.some((t) => t.id === value)
  );
}

export function isTemaPresetId(
  value: string,
): value is Exclude<TemaMarcaId, "personalizado"> {
  return TEMAS_MARCA.some((t) => t.id === value);
}

export function coresFromVars(vars: TemaVars): TemaCoresCustom {
  return {
    ink: vars.ink,
    paper: vars.paper,
    paperElevated: vars.paperElevated,
    accent: vars.accent,
    onAccent: vars.onAccent,
  };
}

export function parseTemaCores(value: unknown): TemaCoresCustom | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const ink = String(raw.ink ?? "");
  const paper = String(raw.paper ?? "");
  const paperElevated = String(raw.paperElevated ?? "");
  const accent = String(raw.accent ?? "");
  const onAccent = String(raw.onAccent ?? "");
  if (
    ![ink, paper, paperElevated, accent, onAccent].every((c) => isHexColor(c))
  ) {
    return null;
  }
  return { ink, paper, paperElevated, accent, onAccent };
}

function hexToRgb(hex: string) {
  const n = Number.parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r: number, g: number, b: number) {
  const to = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(
    A.r + (B.r - A.r) * t,
    A.g + (B.g - A.g) * t,
    A.b + (B.b - A.b) * t,
  );
}

function darken(hex: string, amount: number) {
  return mix(hex, "#000000", amount);
}

export function varsFromCores(cores: TemaCoresCustom): TemaVars {
  const { ink, paper, paperElevated, accent, onAccent } = cores;
  const accentRgb = hexToRgb(accent);
  return {
    ink,
    inkSoft: mix(ink, paper, 0.28),
    paper,
    paperElevated,
    line: mix(paper, ink, 0.14),
    muted: mix(ink, paper, 0.45),
    accent,
    accentDeep: darken(accent, 0.22),
    onAccent,
    glow: `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.26)`,
  };
}

export function resolverTemaVars(
  id: string | null | undefined,
  cores: TemaCoresCustom | null | undefined,
): TemaVars {
  if (id === "personalizado" && cores) {
    return varsFromCores(cores);
  }
  return getTemaMarca(id).vars;
}

/** Style object para aplicar no wrapper da barbearia. */
export function estiloTemaMarca(
  id: string | null | undefined,
  cores?: TemaCoresCustom | null,
) {
  const t = resolverTemaVars(id, cores);
  return {
    "--ink": t.ink,
    "--ink-soft": t.inkSoft,
    "--paper": t.paper,
    "--paper-elevated": t.paperElevated,
    "--line": t.line,
    "--muted": t.muted,
    "--brass": t.accent,
    "--brass-deep": t.accentDeep,
    "--accent": t.accent,
    "--on-accent": t.onAccent,
    "--glow": t.glow,
  } as CSSProperties;
}

/** Paleta completa — usada em todos os itens do tema personalizado. */
export const PALETA_CORES_LIVRE: string[] = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#22c55e",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
  "#ffffff",
  "#e5e5e5",
  "#a3a3a3",
  "#737373",
  "#525252",
  "#404040",
  "#262626",
  "#171717",
  "#0a0a0a",
  "#000000",
  "#fef3c7",
  "#fde68a",
  "#fcd34d",
  "#78350f",
  "#451a03",
  "#ecfdf5",
  "#a7f3d0",
  "#064e3b",
  "#eff6ff",
  "#bfdbfe",
  "#1e3a8a",
];

export const CAMPOS_COR_PERSONALIZADA: {
  key: keyof TemaCoresCustom;
  label: string;
  ajuda: string;
}[] = [
  {
    key: "ink",
    label: "Texto",
    ajuda: "Cor principal dos textos",
  },
  {
    key: "paper",
    label: "Fundo",
    ajuda: "Cor de fundo das páginas",
  },
  {
    key: "paperElevated",
    label: "Cartões",
    ajuda: "Fundo de cards e painéis",
  },
  {
    key: "accent",
    label: "Destaque",
    ajuda: "Botões e detalhes de marca",
  },
  {
    key: "onAccent",
    label: "Texto no destaque",
    ajuda: "Texto sobre a cor de destaque",
  },
];
