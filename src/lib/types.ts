import type { TemaCoresCustom } from "@/lib/temas-marca";

export type PapelUsuario = "super_admin" | "admin" | "funcionario";
export type TemaUsuario = "light" | "dark";
export type CategoriaServico = "cortes" | "produtos";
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
  /** Se true, some da equipe e não acessa o painel. */
  pausado: boolean;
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
  endereco_rua: string | null;
  endereco_numero: string | null;
  endereco_bairro: string | null;
  endereco_cidade: string | null;
  email: string | null;
  instagram: string | null;
  facebook: string | null;
  tiktok: string | null;
  youtube: string | null;
  outras_redes: string | null;
  pago_ate: string | null;
  /** Valor mensal cobrado pela plataforma. */
  mensalidade: number;
  tema_marca: TemaMarcaId;
  tema_cores: TemaCoresCustom | null;
  /** Id do preset ou URL customizada. */
  fundo_painel: string | null;
  /** 0–100: opacidade da moldura clara atrás da logo. */
  logo_moldura: number;
  criado_em: string;
  atualizado_em: string;
};

export type Servico = {
  id: string;
  barbearia_id: string;
  categoria: CategoriaServico;
  nome: string;
  descricao: string | null;
  preco: number;
  imagem_url: string | null;
  ordem: number;
  criado_em: string;
  atualizado_em: string;
};

export type StatusAgendamento = "pendente" | "concluido" | "cancelado";

export type Agendamento = {
  id: string;
  barbearia_id: string;
  membro_id: string;
  cliente_nome: string;
  cliente_telefone: string | null;
  data_hora: string;
  servico_id: string | null;
  servico_nome: string | null;
  /** Valor cobrado (serviço ou avulso). */
  valor: number | null;
  /** true = cliente sem horário marcado (walk-in). */
  sem_agendamento: boolean;
  status: StatusAgendamento;
  criado_em: string;
  atualizado_em: string;
};
