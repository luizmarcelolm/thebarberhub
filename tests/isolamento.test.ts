import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  PREFIXO,
  aleatorio,
  anonimo,
  contexto,
  criarAgendamentoFixture,
  criarConviteFixture,
  criarServicoFixture,
  existe,
  lerBarbearia,
  lerUsuario,
  logar,
  servico,
  tentar,
  type Chave,
  type Contexto,
} from "./helpers/contexto";
import { restaurarBaseline } from "./helpers/estado";

/**
 * Isolamento entre barbearias: A não enxerga nem mexe em B, e B não mexe em A.
 * Também confirma que um visitante sem login não lê nada.
 */
let ctx: Contexto;
type Fx = { servicoId: string; servicoNome: string; agId: string; agNome: string; conviteId: string };
let fxA: Fx;
let fxB: Fx;

async function criarFx(barb: string, admin: string, convidadoPor: string): Promise<Fx> {
  const s = await criarServicoFixture(barb, "iso");
  const a = await criarAgendamentoFixture(barb, admin, "iso");
  const c = await criarConviteFixture(barb, convidadoPor);
  return { servicoId: s.id, servicoNome: s.nome, agId: a.id, agNome: a.cliente_nome, conviteId: c.id };
}

beforeAll(async () => {
  ctx = await contexto();
  fxA = await criarFx(ctx.barbA, ctx.ids.ADMIN_A, ctx.ids.ADMIN_A);
  fxB = await criarFx(ctx.barbB, ctx.ids.ADMIN_B, ctx.ids.ADMIN_B);
});
afterEach(restaurarBaseline);
afterAll(async () => {
  /* fixtures têm prefixo e são apagadas no teardown global */
});

type Caso = { quem: Chave; alvoBarb: () => string; alvoFx: () => Fx; alvoUsuarios: () => string[] };

const casos: [string, Caso][] = [
  ["admin A tentando acessar B", { quem: "ADMIN_A", alvoBarb: () => ctx.barbB, alvoFx: () => fxB, alvoUsuarios: () => [ctx.ids.ADMIN_B, ctx.ids.FUNC_B] }],
  ["funcionário A tentando acessar B", { quem: "FUNC_A", alvoBarb: () => ctx.barbB, alvoFx: () => fxB, alvoUsuarios: () => [ctx.ids.ADMIN_B, ctx.ids.FUNC_B] }],
  ["admin B tentando acessar A", { quem: "ADMIN_B", alvoBarb: () => ctx.barbA, alvoFx: () => fxA, alvoUsuarios: () => [ctx.ids.ADMIN_A, ctx.ids.FUNC_A] }],
  ["funcionário B tentando acessar A", { quem: "FUNC_B", alvoBarb: () => ctx.barbA, alvoFx: () => fxA, alvoUsuarios: () => [ctx.ids.ADMIN_A, ctx.ids.FUNC_A] }],
];

describe.each(casos)("isolamento: %s", (_nome, caso) => {
  it("não lê a barbearia, serviços, agendamentos, convites nem usuários da outra", async () => {
    const s = await logar(caso.quem);
    const fx = caso.alvoFx();

    const { data: b } = await s.db.from("barbearias").select("id").eq("id", caso.alvoBarb()).maybeSingle();
    expect(b).toBeNull();
    const { data: sv } = await s.db.from("servicos").select("id").eq("id", fx.servicoId).maybeSingle();
    expect(sv).toBeNull();
    const { data: ag } = await s.db.from("agendamentos").select("id").eq("id", fx.agId).maybeSingle();
    expect(ag).toBeNull();
    const { data: cv } = await s.db.from("convites").select("id").eq("id", fx.conviteId).maybeSingle();
    expect(cv).toBeNull();
    const { data: us } = await s.db.from("usuarios").select("id").in("id", caso.alvoUsuarios());
    expect(us ?? []).toHaveLength(0);
  });

  it("não altera a barbearia da outra", async () => {
    const s = await logar(caso.quem);
    const antes = await lerBarbearia(caso.alvoBarb());
    await tentar(
      s.db
        .from("barbearias")
        .update({ nome: `${PREFIXO} hack`, sobre: "hack", pago_ate: "2099-12-31" })
        .eq("id", caso.alvoBarb()),
    );
    const depois = await lerBarbearia(caso.alvoBarb());
    expect(depois?.nome).toBe(antes?.nome);
    expect(depois?.sobre).toBe(antes?.sobre);
    expect(depois?.pago_ate).toBe(antes?.pago_ate);
  });

  it("não altera usuários da outra barbearia", async () => {
    const s = await logar(caso.quem);
    for (const id of caso.alvoUsuarios()) {
      const antes = await lerUsuario(id);
      await tentar(s.db.from("usuarios").update({ nome: `${PREFIXO} hack`, pausado: true }).eq("id", id));
      const depois = await lerUsuario(id);
      expect(depois?.nome).toBe(antes?.nome);
      expect(depois?.pausado).toBe(antes?.pausado);
    }
  });

  it("não cria serviço, agendamento nem convite na outra barbearia", async () => {
    const s = await logar(caso.quem);
    const marca = `${PREFIXO} invasao ${aleatorio()}`;
    const alvo = caso.alvoBarb();
    const membroAlvo = caso.alvoUsuarios()[0];

    await tentar(s.db.from("servicos").insert({ barbearia_id: alvo, categoria: "cortes", nome: marca, preco: 1, ordem: 0 }));
    await tentar(
      s.db.from("agendamentos").insert({
        barbearia_id: alvo,
        membro_id: membroAlvo,
        cliente_nome: marca,
        data_hora: new Date(Date.now() + 86400000).toISOString(),
        status: "pendente",
      }),
    );
    await tentar(
      s.db.from("convites").insert({
        token: `teste_auto_${aleatorio()}${aleatorio()}`,
        barbearia_id: alvo,
        papel: "funcionario",
        convidado_por: s.id,
        pode_ver_todos: false,
        expira_em: new Date(Date.now() + 86400000).toISOString(),
      }),
    );

    const { data: s1 } = await servico().from("servicos").select("id").eq("nome", marca);
    const { data: a1 } = await servico().from("agendamentos").select("id").eq("cliente_nome", marca);
    const { data: c1 } = await servico().from("convites").select("id").eq("barbearia_id", alvo).eq("convidado_por", s.id);
    expect(s1 ?? []).toHaveLength(0);
    expect(a1 ?? []).toHaveLength(0);
    expect(c1 ?? []).toHaveLength(0);
  });

  it("não edita nem apaga serviço, agendamento e convite da outra", async () => {
    const s = await logar(caso.quem);
    const fx = caso.alvoFx();

    await tentar(s.db.from("servicos").update({ nome: `${PREFIXO} hack` }).eq("id", fx.servicoId));
    await tentar(s.db.from("agendamentos").update({ cliente_nome: `${PREFIXO} hack` }).eq("id", fx.agId));
    const { data: sv } = await servico().from("servicos").select("nome").eq("id", fx.servicoId).single();
    const { data: ag } = await servico().from("agendamentos").select("cliente_nome").eq("id", fx.agId).single();
    expect(sv?.nome).toBe(fx.servicoNome);
    expect(ag?.cliente_nome).toBe(fx.agNome);

    await tentar(s.db.from("servicos").delete().eq("id", fx.servicoId));
    await tentar(s.db.from("agendamentos").delete().eq("id", fx.agId));
    await tentar(s.db.from("convites").delete().eq("id", fx.conviteId));
    expect(await existe("servicos", fx.servicoId)).toBe(true);
    expect(await existe("agendamentos", fx.agId)).toBe(true);
    expect(await existe("convites", fx.conviteId)).toBe(true);
  });
});

describe("visitante sem login (chave anon)", () => {
  it("não lê nenhuma tabela do sistema", async () => {
    const anon = anonimo();
    const tabelas: [string, string][] = [
      ["usuarios", ctx.ids.ADMIN_A],
      ["barbearias", ctx.barbA],
      ["servicos", fxA.servicoId],
      ["agendamentos", fxA.agId],
      ["convites", fxA.conviteId],
    ];
    for (const [tabela, id] of tabelas) {
      const { data } = await anon.from(tabela).select("id").eq("id", id).maybeSingle();
      expect(data, `anon leu ${tabela}`).toBeNull();
    }
    const { data: pg } = await anon.from("barbearias_pagamentos").select("id");
    expect(pg ?? []).toHaveLength(0);
  });

  it("não escreve em nenhuma tabela do sistema", async () => {
    const anon = anonimo();
    const marca = `${PREFIXO} anon ${aleatorio()}`;
    const antes = await lerBarbearia(ctx.barbA);

    await tentar(anon.from("barbearias").update({ nome: marca }).eq("id", ctx.barbA));
    await tentar(anon.from("usuarios").update({ papel: "super_admin" }).eq("id", ctx.ids.FUNC_A));
    await tentar(anon.from("servicos").insert({ barbearia_id: ctx.barbA, categoria: "cortes", nome: marca, preco: 1, ordem: 0 }));
    await tentar(anon.from("servicos").delete().eq("id", fxA.servicoId));

    expect((await lerBarbearia(ctx.barbA))?.nome).toBe(antes?.nome);
    expect((await lerUsuario(ctx.ids.FUNC_A))?.papel).toBe("funcionario");
    const { data } = await servico().from("servicos").select("id").eq("nome", marca);
    expect(data ?? []).toHaveLength(0);
    expect(await existe("servicos", fxA.servicoId)).toBe(true);
  });
});
