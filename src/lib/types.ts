import type { TemaCoresCustom } from "@/lib/temas-marca";

export type PapelUsuario = "super_admin" | "admin" | "funcionario";
export type TemaUsuario = "light" | "dark";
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

export type { TemaCoresCustom };

export type Usuario = {
  id: string;
  barbearia_id: string | null;
  papel: PapelUsuario;
  nome: string;
  slug: string | null;
  telefone: string | null;
  idade: number | null;
  resumo: string | null;
  foto_url: string | null;
  tema: TemaUsuario;
  pode_ver_todos: boolean;
  aparece_na_equipe: boolean;
  criado_em: string;
  atualizado_em: string;
};

export type Barbearia = {
  id: string;
  nome: string;
  nome_responsavel: string;
  slug: string;
  logo_url: string | null;
  foto_url: string | null;
  sobre: string | null;
  whatsapp: string | null;
  pago_ate: string | null;
  tema_marca: TemaMarcaId;
  tema_cores: TemaCoresCustom | null;
  /** Id do preset ou URL customizada. */
  fundo_painel: string | null;
  criado_em: string;
  atualizado_em: string;
};
