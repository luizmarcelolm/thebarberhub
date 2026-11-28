import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PREFIXO, aleatorio, contexto, env, servico, tentar, type Contexto } from "./helpers/contexto";

/**
 * Pessoa que tem conta no Auth mas AINDA NÃO tem perfil em 'usuarios'
 * (ex.: acabou de criar conta). Não pode se auto-cadastrar com papel de poder.
 * Cria um usuário temporário teste_auto_*@example.com e apaga no final.
 */
let ctx: Contexto;
let userId = "";
let db: ReturnType<typeof createClient>;

beforeAll(async () => {
  ctx = await contexto();
  const email = `teste_auto_${aleatorio()}@example.com`;
  const senha = `Tmp-${aleatorio()}-${aleatorio()}`;
  const svc = servico();
  const { data, error } = await svc.auth.admin.createUser({ email, password: senha, email_confirm: true });
  if (error || !data.user) throw new Error(`Não criou usuário temporário: ${error?.message}`);
  userId = data.user.id;

  db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    realtime: { transport: class { close() {} send() {} } as any },
  });
  const { error: e2 } = await db.auth.signInWithPassword({ email, password: senha });
  if (e2) throw new Error(`Login do usuário temporário falhou: ${e2.message}`);
});

afterAll(async () => {
  if (userId) await servico().auth.admin.deleteUser(userId);
});

async function temPerfil(): Promise<boolean> {
  const { data } = await servico().from("usuarios").select("id").eq("id", userId).maybeSingle();
  return Boolean(data);
}

describe("usuário autenticado sem perfil", () => {
  it("não consegue criar o próprio perfil como super_admin", async () => {
    await tentar(db.from("usuarios").insert({ id: userId, papel: "super_admin", nome: `${PREFIXO} x`, barbearia_id: null }));
    expect(await temPerfil()).toBe(false);
  });

  it("não consegue criar o próprio perfil como admin de uma barbearia existente", async () => {
    await tentar(db.from("usuarios").insert({ id: userId, papel: "admin", nome: `${PREFIXO} x`, barbearia_id: ctx.barbA }));
    expect(await temPerfil()).toBe(false);
  });

  it("não consegue criar o próprio perfil como funcionário de uma barbearia existente", async () => {
    await tentar(db.from("usuarios").insert({ id: userId, papel: "funcionario", nome: `${PREFIXO} x`, barbearia_id: ctx.barbB }));
    expect(await temPerfil()).toBe(false);
  });

  it("não enxerga dados de nenhuma barbearia", async () => {
    const { data: b } = await db.from("barbearias").select("id");
    const { data: s } = await db.from("servicos").select("id");
    const { data: a } = await db.from("agendamentos").select("id");
    expect(b ?? []).toHaveLength(0);
    expect(s ?? []).toHaveLength(0);
    expect(a ?? []).toHaveLength(0);
  });

  it("não cria barbearia", async () => {
    const slug = `teste-auto-${aleatorio()}`;
    await tentar(db.from("barbearias").insert({ nome: `${PREFIXO} x`, nome_responsavel: "x", slug }));
    const { data } = await servico().from("barbearias").select("id").eq("slug", slug);
    expect(data ?? []).toHaveLength(0);
  });
});
