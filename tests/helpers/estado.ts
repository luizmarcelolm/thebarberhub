import fs from "node:fs";
import path from "node:path";
import {
  PASTA_STORAGE,
  PREFIXO,
  PREFIXO_TOKEN,
  contexto,
  dataSP,
  servico,
  type Chave,
  type Contexto,
} from "./contexto";

type Linha = Record<string, unknown>;

export type Snapshot = {
  inicio: string;
  ids: Record<Chave, string>;
  barbA: string;
  barbB: string;
  usuarios: Record<string, Linha>;
  barbearias: Record<string, Linha>;
  /** pago_ate "em dia" aplicado às barbearias de teste durante a execução. */
  baselinePagoAte: string;
};

const DIR = path.join(process.cwd(), "tests", ".estado");
const ARQ = path.join(DIR, "snapshot.json");

const CAMPOS_USUARIO = [
  "papel",
  "barbearia_id",
  "nome",
  "telefone",
  "idade",
  "resumo",
  "foto_url",
  "tema",
  "slug",
  "pode_ver_todos",
  "aparece_na_equipe",
  "pausado",
];

export function lerSnapshot(): Snapshot | null {
  if (!fs.existsSync(ARQ)) return null;
  return JSON.parse(fs.readFileSync(ARQ, "utf8")) as Snapshot;
}

export function apagarSnapshot() {
  if (fs.existsSync(ARQ)) fs.unlinkSync(ARQ);
}

/** Fotografia ORIGINAL das 5 linhas de usuário e 2 barbearias de teste. */
export async function criarSnapshot(ctx: Contexto): Promise<Snapshot> {
  const svc = servico();
  const idsUsuarios = Object.values(ctx.ids);

  const { data: us, error: e1 } = await svc.from("usuarios").select("*").in("id", idsUsuarios);
  const { data: bs, error: e2 } = await svc
    .from("barbearias")
    .select("*")
    .in("id", [ctx.barbA, ctx.barbB]);
  if (e1 || e2 || !us || !bs) throw new Error(`Snapshot falhou: ${e1?.message ?? e2?.message}`);

  const snap: Snapshot = {
    inicio: new Date().toISOString(),
    ids: ctx.ids,
    barbA: ctx.barbA,
    barbB: ctx.barbB,
    usuarios: Object.fromEntries(us.map((u) => [u.id as string, u as Linha])),
    barbearias: Object.fromEntries(bs.map((b) => [b.id as string, b as Linha])),
    baselinePagoAte: dataSP(30),
  };
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(ARQ, JSON.stringify(snap, null, 2));
  return snap;
}

async function restaurar(snap: Snapshot, pagoAte: "original" | "baseline") {
  const svc = servico();

  // Barbearias primeiro (usuários referenciam barbearia_id); dentro de cada
  // grupo as atualizações rodam em paralelo.
  await Promise.all(
    Object.entries(snap.barbearias).map(async ([id, linha]) => {
      const { id: _id, criado_em: _c, atualizado_em: _a, ...resto } = linha;
      void _id; void _c; void _a;
      const dados = { ...resto };
      if (pagoAte === "baseline") dados.pago_ate = snap.baselinePagoAte;
      const { error } = await svc.from("barbearias").update(dados).eq("id", id);
      if (error) throw new Error(`Restaurar barbearia falhou: ${error.message}`);
    }),
  );

  await Promise.all(
    Object.entries(snap.usuarios).map(async ([id, linha]) => {
      const dados: Linha = {};
      for (const campo of CAMPOS_USUARIO) dados[campo] = linha[campo];
      const { error } = await svc.from("usuarios").update(dados).eq("id", id);
      if (error) throw new Error(`Restaurar usuário falhou: ${error.message}`);
    }),
  );
}

/** Estado original, mas com as barbearias de teste "em dia" (base de cada teste). */
export async function restaurarBaseline() {
  const snap = lerSnapshot();
  if (!snap) throw new Error("Snapshot de teste não encontrado (global setup não rodou).");
  await restaurar(snap, "baseline");
}

/** Devolve tudo exatamente como estava antes dos testes. */
export async function restaurarOriginal(snap: Snapshot) {
  await restaurar(snap, "original");
}

/** Apaga SOMENTE o que os testes criaram (prefixo/token/data de início). */
export async function limparDadosAuto(snap: Snapshot) {
  const svc = servico();
  const barbs = [snap.barbA, snap.barbB];

  await svc.from("agendamentos").delete().in("barbearia_id", barbs).like("cliente_nome", `${PREFIXO}%`);
  await svc.from("servicos").delete().in("barbearia_id", barbs).like("nome", `${PREFIXO}%`);
  await svc.from("convites").delete().like("token", `${PREFIXO_TOKEN}%`);
  await svc
    .from("barbearias_pagamentos")
    .delete()
    .in("barbearia_id", barbs)
    .gte("criado_em", snap.inicio);

  const { data: arquivos } = await svc.storage.from("uploads").list(PASTA_STORAGE, { limit: 1000 });
  if (arquivos?.length) {
    await svc.storage
      .from("uploads")
      .remove(arquivos.map((a) => `${PASTA_STORAGE}/${a.name}`));
  }

  // Usuários temporários do Auth criados por testes (e-mail teste_auto_*@example.com).
  const { data: lista } = await svc.auth.admin.listUsers({ page: 1, perPage: 1000 });
  for (const u of lista?.users ?? []) {
    if (u.email?.startsWith("teste_auto_") && u.email.endsWith("@example.com")) {
      await svc.auth.admin.deleteUser(u.id);
    }
  }
}

export async function prepararAmbiente(): Promise<Snapshot> {
  // Execução anterior travou? Volta ao original ANTES de validar o ambiente.
  const velho = lerSnapshot();
  if (velho) {
    await restaurarOriginal(velho);
    await limparDadosAuto(velho);
    apagarSnapshot();
  }
  const ctx = await contexto(); // valida papéis/barbearias
  const snap = await criarSnapshot(ctx);
  await restaurar(snap, "baseline");
  return snap;
}

export async function encerrarAmbiente() {
  const snap = lerSnapshot();
  if (!snap) return;
  await limparDadosAuto(snap);
  await restaurarOriginal(snap);
  apagarSnapshot();
}
