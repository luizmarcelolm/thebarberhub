import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  PREFIXO,
  aleatorio,
  contexto,
  criarAgendamentoFixture,
  criarConviteFixture,
  dataSP,
  definirPagoAte,
  existe,
  expiraEm24h,
  lerBarbearia,
  lerUsuario,
  logar,
  novoTokenTeste,
  servico,
  type Contexto,
  type Sessao,
} from "./helpers/contexto";
import { restaurarBaseline } from "./helpers/estado";

/** Super admin de teste: dono da plataforma, sem barbearia. */
let ctx: Contexto;
let sup: Sessao;

beforeAll(async () => {
  ctx = await contexto();
  sup = await logar("SUPER_ADMIN");
});
afterEach(restaurarBaseline);

describe("super admin: o que PODE fazer", () => {
  it("lê as barbearias A e B", async () => {
    const { data } = await sup.db.from("barbearias").select("id").in("id", [ctx.barbA, ctx.barbB]);
    expect((data ?? []).map((b) => b.id).sort()).toEqual([ctx.barbA, ctx.barbB].sort());
  });

  it("lê usuários de várias barbearias", async () => {
    const { data } = await sup.db.from("usuarios").select("id").in("id", [ctx.ids.ADMIN_A, ctx.ids.FUNC_B]);
    expect(data).toHaveLength(2);
  });

  it("lê agendamentos de qualquer barbearia", async () => {
    const ag = await criarAgendamentoFixture(ctx.barbB, ctx.ids.FUNC_B, "visto-pelo-super");
    const { data } = await sup.db.from("agendamentos").select("id").eq("id", ag.id).maybeSingle();
    expect(data?.id).toBe(ag.id);
  });

  it("atualiza o pago_ate de uma barbearia e registra o pagamento", async () => {
    const novo = dataSP(60);
    const { error } = await sup.db.from("barbearias").update({ pago_ate: novo }).eq("id", ctx.barbA);
    expect(error).toBeNull();
    expect((await lerBarbearia(ctx.barbA))?.pago_ate).toBe(novo);

    const { data: pg, error: e2 } = await sup.db
      .from("barbearias_pagamentos")
      .insert({ barbearia_id: ctx.barbA, pago_ate_anterior: dataSP(30), pago_ate_novo: novo, valor: 99.9, criado_por: sup.id })
      .select("id")
      .single();
    expect(e2).toBeNull();
    const { data: lido } = await sup.db.from("barbearias_pagamentos").select("id").eq("id", pg!.id).maybeSingle();
    expect(lido?.id).toBe(pg!.id);
  });

  it("altera mensalidade e slug de uma barbearia", async () => {
    const novoSlug = `teste-auto-${aleatorio()}`;
    const { error } = await sup.db.from("barbearias").update({ mensalidade: 120.5, slug: novoSlug }).eq("id", ctx.barbA);
    expect(error).toBeNull();
    const b = await lerBarbearia(ctx.barbA);
    expect(Number(b?.mensalidade)).toBe(120.5);
    expect(b?.slug).toBe(novoSlug);
  });

  it("gera convite de ADMIN (dono de barbearia, sem barbearia_id)", async () => {
    const token = novoTokenTeste();
    const { data, error } = await sup.db
      .from("convites")
      .insert({ token, barbearia_id: null, papel: "admin", convidado_por: sup.id, pode_ver_todos: false, expira_em: expiraEm24h() })
      .select("id")
      .single();
    expect(error).toBeNull();
    const { data: lido } = await sup.db.from("convites").select("id").eq("id", data!.id).maybeSingle();
    expect(lido?.id).toBe(data!.id);
  });

  it("lê e apaga convites de qualquer barbearia", async () => {
    const c = await criarConviteFixture(ctx.barbB, ctx.ids.ADMIN_B);
    const { data } = await sup.db.from("convites").select("id").eq("id", c.id).maybeSingle();
    expect(data?.id).toBe(c.id);
    await sup.db.from("convites").delete().eq("id", c.id);
    expect(await existe("convites", c.id)).toBe(false);
  });

  it("pausa e reativa um funcionário de outra barbearia", async () => {
    await sup.db.from("usuarios").update({ pausado: true }).eq("id", ctx.ids.FUNC_B);
    expect((await lerUsuario(ctx.ids.FUNC_B))?.pausado).toBe(true);
    await sup.db.from("usuarios").update({ pausado: false }).eq("id", ctx.ids.FUNC_B);
    expect((await lerUsuario(ctx.ids.FUNC_B))?.pausado).toBe(false);
  });

  it("cria serviço em qualquer barbearia", async () => {
    const nome = `${PREFIXO} super-servico ${aleatorio()}`;
    const { error } = await sup.db
      .from("servicos")
      .insert({ barbearia_id: ctx.barbB, categoria: "produtos", nome, preco: 5, ordem: 0 });
    expect(error).toBeNull();
    const { data } = await servico().from("servicos").select("id").eq("nome", nome);
    expect(data).toHaveLength(1);
  });

  it("NÃO é bloqueado por plano vencido: escreve mesmo com a barbearia vencida", async () => {
    await definirPagoAte(ctx.barbA, dataSP(-10));
    const nome = `${PREFIXO} super-vencida ${aleatorio()}`;
    const { error } = await sup.db
      .from("servicos")
      .insert({ barbearia_id: ctx.barbA, categoria: "cortes", nome, preco: 1, ordem: 0 });
    expect(error).toBeNull();
    const { data: lidos } = await sup.db.from("agendamentos").select("id").eq("barbearia_id", ctx.barbA);
    expect(Array.isArray(lidos)).toBe(true);
  });

  it("não perde o próprio perfil nem papel ao editar dados pessoais", async () => {
    const nome = `${PREFIXO} super ${aleatorio()}`;
    const { error } = await sup.db.from("usuarios").update({ nome }).eq("id", sup.id);
    expect(error).toBeNull();
    const u = await lerUsuario(sup.id);
    expect(u?.papel).toBe("super_admin");
    expect(u?.barbearia_id).toBeNull();
  });
});
