import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

/** Tudo que os testes criam leva este prefixo (para limpar só o que é nosso). */
export const PREFIXO = "TESTE_AUTO";
export const PREFIXO_TOKEN = "teste_auto_";
export const PASTA_STORAGE = "testes-auto";

export type Chave = "SUPER_ADMIN" | "ADMIN_A" | "FUNC_A" | "ADMIN_B" | "FUNC_B";
export const CHAVES: Chave[] = [
  "SUPER_ADMIN",
  "ADMIN_A",
  "FUNC_A",
  "ADMIN_B",
  "FUNC_B",
];

function lerEnvArquivo(arquivo: string): Record<string, string> {
  const caminho = path.join(process.cwd(), arquivo);
  if (!fs.existsSync(caminho)) return {};
  const out: Record<string, string> = {};
  for (const linha of fs.readFileSync(caminho, "utf8").split(/\r?\n/)) {
    const m = linha.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

export const env: Record<string, string> = {
  ...lerEnvArquivo(".env.local"),
  ...lerEnvArquivo(".env.test"),
};

function exigir(nome: string): string {
  const v = env[nome];
  if (!v) {
    throw new Error(
      `Variável ${nome} ausente. Confira .env.local e .env.test na raiz do projeto.`,
    );
  }
  return v;
}

const URL_SUPABASE = () => exigir("NEXT_PUBLIC_SUPABASE_URL");
const ANON = () => exigir("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const SERVICE = () => exigir("SUPABASE_SERVICE_ROLE_KEY");

// Os testes não usam realtime. No Node < 22 não existe WebSocket nativo e o
// supabase-js reclama ao criar o cliente; este transporte vazio resolve.
class SemRealtime {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(..._args: any[]) {
    void _args;
  }
  close() {}
  send() {}
}

const OPCOES = {
  auth: { persistSession: false, autoRefreshToken: false },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  realtime: { transport: SemRealtime as any },
};

/** Cliente com service role: só para preparar/conferir/restaurar o estado. */
export function servico(): SupabaseClient {
  return createClient(URL_SUPABASE(), SERVICE(), OPCOES);
}

/** Cliente sem login (visitante). */
export function anonimo(): SupabaseClient {
  return createClient(URL_SUPABASE(), ANON(), OPCOES);
}

export type Sessao = { db: SupabaseClient; id: string };
const cacheSessao = new Map<Chave, Sessao>();

/** Login real (e-mail/senha do .env.test) com a chave anon, como o app faz. */
export async function logar(chave: Chave): Promise<Sessao> {
  const existente = cacheSessao.get(chave);
  if (existente) return existente;

  const db = createClient(URL_SUPABASE(), ANON(), OPCOES);
  const { data, error } = await db.auth.signInWithPassword({
    email: exigir(`TEST_${chave}_EMAIL`),
    password: exigir(`TEST_${chave}_SENHA`),
  });
  if (error || !data.user) {
    throw new Error(`Login de teste falhou para ${chave}: ${error?.message}`);
  }
  const sessao = { db, id: data.user.id };
  cacheSessao.set(chave, sessao);
  return sessao;
}

export type Contexto = {
  ids: Record<Chave, string>;
  barbA: string;
  barbB: string;
};

let contextoCache: Contexto | null = null;

/**
 * Descobre IDs e barbearias dos 5 usuários de teste e VALIDA o ambiente.
 * Se algo não bater (papel errado, mesma barbearia em A e B...), aborta antes
 * de qualquer teste mexer no banco.
 */
export async function contexto(): Promise<Contexto> {
  if (contextoCache) return contextoCache;

  const svc = servico();
  const ids = {} as Record<Chave, string>;
  for (const c of CHAVES) ids[c] = (await logar(c)).id;

  const { data: linhas, error } = await svc
    .from("usuarios")
    .select("id, papel, barbearia_id")
    .in("id", Object.values(ids));
  if (error || !linhas) {
    throw new Error(`Não consegui ler usuarios de teste: ${error?.message}`);
  }
  const por = (c: Chave) => linhas.find((l) => l.id === ids[c]);

  const esperado: Record<Chave, string> = {
    SUPER_ADMIN: "super_admin",
    ADMIN_A: "admin",
    FUNC_A: "funcionario",
    ADMIN_B: "admin",
    FUNC_B: "funcionario",
  };
  // Baseline: o ambiente precisa estar íntegro antes de começar.
  for (const c of CHAVES) {
    const l = por(c);
    if (!l) throw new Error(`Usuário de teste ${c} sem linha em 'usuarios'.`);
    if (l.papel !== esperado[c]) {
      throw new Error(
        `Ambiente inválido: ${c} deveria ser ${esperado[c]} e está ${l.papel}. ` +
          `(Se um teste anterior travou, rode de novo: o setup restaura o estado.)`,
      );
    }
  }

  const barbA = por("ADMIN_A")!.barbearia_id as string | null;
  const barbB = por("ADMIN_B")!.barbearia_id as string | null;
  if (!barbA || !barbB || barbA === barbB) {
    throw new Error("Ambiente inválido: admins A e B precisam de barbearias diferentes.");
  }
  if (por("FUNC_A")!.barbearia_id !== barbA || por("FUNC_B")!.barbearia_id !== barbB) {
    throw new Error("Ambiente inválido: cada funcionário deve estar na barbearia do seu admin.");
  }
  if (por("SUPER_ADMIN")!.barbearia_id !== null) {
    throw new Error("Ambiente inválido: super admin não pode ter barbearia.");
  }

  contextoCache = { ids, barbA, barbB };
  return contextoCache;
}

/** Ignora o resultado: o que vale é conferir o estado real no banco depois. */
export async function tentar(operacao: PromiseLike<unknown>): Promise<void> {
  try {
    await operacao;
  } catch {
    /* erro esperado em tentativas bloqueadas */
  }
}

export async function lerUsuario(id: string) {
  const { data } = await servico().from("usuarios").select("*").eq("id", id).maybeSingle();
  return data as Record<string, unknown> | null;
}

export async function lerBarbearia(id: string) {
  const { data } = await servico().from("barbearias").select("*").eq("id", id).maybeSingle();
  return data as Record<string, unknown> | null;
}

/** Data (YYYY-MM-DD) no fuso de São Paulo, com deslocamento em dias. */
export function dataSP(deslocamentoDias = 0): string {
  const base = new Date(Date.now() + deslocamentoDias * 24 * 60 * 60 * 1000);
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(base);
  return partes; // en-CA => YYYY-MM-DD
}

export function aleatorio(): string {
  return Math.random().toString(36).slice(2, 10);
}

export async function definirPagoAte(barbeariaId: string, pagoAte: string | null) {
  const { error } = await servico()
    .from("barbearias")
    .update({ pago_ate: pagoAte })
    .eq("id", barbeariaId);
  if (error) throw new Error(`Falha ao definir pago_ate: ${error.message}`);
}

/* ---------- fixtures (criadas com service role, marcadas com PREFIXO) ---------- */

export async function criarServicoFixture(barbeariaId: string, nome = "fixture") {
  const { data, error } = await servico()
    .from("servicos")
    .insert({
      barbearia_id: barbeariaId,
      categoria: "cortes",
      nome: `${PREFIXO} ${nome} ${aleatorio()}`,
      preco: 10,
      ordem: 0,
    })
    .select("id, nome")
    .single();
  if (error || !data) throw new Error(`Fixture de serviço falhou: ${error?.message}`);
  return data as { id: string; nome: string };
}

export async function criarAgendamentoFixture(barbeariaId: string, membroId: string, nome = "fixture") {
  const { data, error } = await servico()
    .from("agendamentos")
    .insert({
      barbearia_id: barbeariaId,
      membro_id: membroId,
      cliente_nome: `${PREFIXO} ${nome} ${aleatorio()}`,
      data_hora: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      status: "pendente",
    })
    .select("id, cliente_nome")
    .single();
  if (error || !data) throw new Error(`Fixture de agendamento falhou: ${error?.message}`);
  return data as { id: string; cliente_nome: string };
}

export async function criarConviteFixture(
  barbeariaId: string | null,
  convidadoPor: string,
  papel: "admin" | "funcionario" = "funcionario",
) {
  const token = `${PREFIXO_TOKEN}${aleatorio()}${aleatorio()}`;
  const { data, error } = await servico()
    .from("convites")
    .insert({
      token,
      barbearia_id: barbeariaId,
      papel,
      convidado_por: convidadoPor,
      pode_ver_todos: false,
      expira_em: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    })
    .select("id, token")
    .single();
  if (error || !data) throw new Error(`Fixture de convite falhou: ${error?.message}`);
  return data as { id: string; token: string };
}

export async function existe(tabela: string, id: string): Promise<boolean> {
  const { data } = await servico().from(tabela).select("id").eq("id", id).maybeSingle();
  return Boolean(data);
}

export function novoTokenTeste(): string {
  return `${PREFIXO_TOKEN}${aleatorio()}${aleatorio()}`;
}

export function expiraEm24h(): string {
  return new Date(Date.now() + 24 * 3600 * 1000).toISOString();
}
