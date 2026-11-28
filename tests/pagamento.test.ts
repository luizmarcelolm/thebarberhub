import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  PREFIXO,
  aleatorio,
  contexto,
  criarAgendamentoFixture,
  criarServicoFixture,
  dataSP,
  definirPagoAte,
  expiraEm24h,
  lerBarbearia,
  logar,
  novoTokenTeste,
  servico,
  tentar,
  type Contexto,
} from "./helpers/contexto";
import { restaurarBaseline } from "./helpers/estado";

/**
 * Bloqueio por falta de pagamento NO BANCO.
 * Regra (igual ao app): ok até o fim do dia de pago_ate, +24h de alerta,
 * depois bloqueado. pago_ate nulo = bloqueado. Super admin nunca é bloqueado.
 * Fuso: America/Sao_Paulo.
 */
let ctx: Contexto;

beforeAll(async () => {
  ctx = await contexto();
});
afterEach(restaurarBaseline);

async function ativa(barb: string): Promise<boolean> {
  const { data, error } = await servico().rpc("barbearia_ativa", { bid: barb });
  expect(error).toBeNull();
  return data as boolean;
}

describe("barbearia_ativa(): regra de datas", () => {
  it("futuro e hoje = ativa", async () => {
    await definirPagoAte(ctx.barbA, dataSP(30));
    expect(await ativa(ctx.barbA)).toBe(true);
    await definirPagoAte(ctx.barbA, dataSP(0));
    expect(await ativa(ctx.barbA)).toBe(true);
  });

  it("ontem = ainda ativa (período de alerta de 24h)", async () => {
    await definirPagoAte(ctx.barbA, dataSP(-1));
    expect(await ativa(ctx.barbA)).toBe(true);
  });

  it("2 dias atrás ou mais = bloqueada", async () => {
    await definirPagoAte(ctx.barbA, dataSP(-2));
    expect(await ativa(ctx.barbA)).toBe(false);
    await definirPagoAte(ctx.barbA, dataSP(-90));
    expect(await ativa(ctx.barbA)).toBe(false);
  });

  it("pago_ate nulo = bloqueada", async () => {
    await definirPagoAte(ctx.barbA, null);
    expect(await ativa(ctx.barbA)).toBe(false);
  });

  it("barbearia inexistente = bloqueada", async () => {
    const { data } = await servico().rpc("barbearia_ativa", { bid: "00000000-0000-0000-0000-000000000000" });
    expect(data).toBe(false);
  });
});

describe("plano vencido: admin da barbearia vencida", () => {
  it("não cria serviço, agendamento nem convite; não edita a barbearia", async () => {
    await definirPagoAte(ctx.barbA, dataSP(-5));
    const a = await logar("ADMIN_A");
    const marca = `${PREFIXO} vencida ${aleatorio()}`;
    const token = novoTokenTeste();

    await tentar(a.db.from("servicos").insert({ barbearia_id: ctx.barbA, categoria: "cortes", nome: marca, preco: 1, ordem: 0 }));
    await tentar(
      a.db.from("agendamentos").insert({
        barbearia_id: ctx.barbA,
        membro_id: a.id,
        cliente_nome: marca,
        data_hora: new Date(Date.now() + 86400000).toISOString(),
        status: "pendente",
      }),
    );
    await tentar(
      a.db.from("convites").insert({ token, barbearia_id: ctx.barbA, papel: "funcionario", convidado_por: a.id, pode_ver_todos: false, expira_em: expiraEm24h() }),
    );
    await tentar(a.db.from("barbearias").update({ sobre: marca }).eq("id", ctx.barbA));

    const { data: s } = await servico().from("servicos").select("id").eq("nome", marca);
    const { data: ag } = await servico().from("agendamentos").select("id").eq("cliente_nome", marca);
    const { data: cv } = await servico().from("convites").select("id").eq("token", token);
    expect(s ?? []).toHaveLength(0);
    expect(ag ?? []).toHaveLength(0);
    expect(cv ?? []).toHaveLength(0);
    expect((await lerBarbearia(ctx.barbA))?.sobre).not.toBe(marca);
  });

  it("não edita nem apaga dados existentes", async () => {
    const sv = await criarServicoFixture(ctx.barbA, "vencida");
    const ag = await criarAgendamentoFixture(ctx.barbA, ctx.ids.ADMIN_A, "vencida");
    await definirPagoAte(ctx.barbA, dataSP(-5));
    const a = await logar("ADMIN_A");

    await tentar(a.db.from("servicos").update({ nome: `${PREFIXO} hack` }).eq("id", sv.id));
    await tentar(a.db.from("agendamentos").update({ cliente_nome: `${PREFIXO} hack` }).eq("id", ag.id));
    await tentar(a.db.from("servicos").delete().eq("id", sv.id));
    await tentar(a.db.from("agendamentos").delete().eq("id", ag.id));

    const { data: s2 } = await servico().from("servicos").select("nome").eq("id", sv.id).maybeSingle();
    const { data: a2 } = await servico().from("agendamentos").select("cliente_nome").eq("id", ag.id).maybeSingle();
    expect(s2?.nome).toBe(sv.nome);
    expect(a2?.cliente_nome).toBe(ag.cliente_nome);
  });

  it("não lê serviços nem agendamentos da barbearia vencida", async () => {
    const sv = await criarServicoFixture(ctx.barbA, "vencida-leitura");
    const ag = await criarAgendamentoFixture(ctx.barbA, ctx.ids.ADMIN_A, "vencida-leitura");
    await definirPagoAte(ctx.barbA, dataSP(-5));
    const a = await logar("ADMIN_A");
    const { data: s } = await a.db.from("servicos").select("id").eq("id", sv.id).maybeSingle();
    const { data: g } = await a.db.from("agendamentos").select("id").eq("id", ag.id).maybeSingle();
    expect(s).toBeNull();
    expect(g).toBeNull();
  });

  it("AINDA lê o próprio perfil e a própria barbearia (a tela de bloqueio depende disso)", async () => {
    await definirPagoAte(ctx.barbA, dataSP(-5));
    const a = await logar("ADMIN_A");
    const { data: u } = await a.db.from("usuarios").select("id, papel").eq("id", a.id).maybeSingle();
    const { data: b } = await a.db.from("barbearias").select("id, pago_ate").eq("id", ctx.barbA).maybeSingle();
    expect(u?.id).toBe(a.id);
    expect(b?.id).toBe(ctx.barbA);
  });
});

describe("plano vencido: funcionário", () => {
  it("não cria agendamento próprio nem lê agendamentos", async () => {
    const ag = await criarAgendamentoFixture(ctx.barbA, ctx.ids.FUNC_A, "func-vencida");
    await definirPagoAte(ctx.barbA, dataSP(-5));
    const f = await logar("FUNC_A");
    const marca = `${PREFIXO} func-vencida ${aleatorio()}`;

    await tentar(
      f.db.from("agendamentos").insert({
        barbearia_id: ctx.barbA,
        membro_id: f.id,
        cliente_nome: marca,
        data_hora: new Date(Date.now() + 86400000).toISOString(),
        status: "pendente",
      }),
    );
    const { data: criado } = await servico().from("agendamentos").select("id").eq("cliente_nome", marca);
    expect(criado ?? []).toHaveLength(0);

    const { data: lido } = await f.db.from("agendamentos").select("id").eq("id", ag.id).maybeSingle();
    expect(lido).toBeNull();
  });
});

describe("plano em período de alerta e plano nulo", () => {
  it("em alerta (ontem) o admin ainda consegue trabalhar", async () => {
    await definirPagoAte(ctx.barbA, dataSP(-1));
    const a = await logar("ADMIN_A");
    const nome = `${PREFIXO} alerta ${aleatorio()}`;
    const { error } = await a.db
      .from("servicos")
      .insert({ barbearia_id: ctx.barbA, categoria: "cortes", nome, preco: 1, ordem: 0 });
    expect(error).toBeNull();
  });

  it("pago_ate nulo bloqueia a escrita do admin", async () => {
    await definirPagoAte(ctx.barbA, null);
    const a = await logar("ADMIN_A");
    const nome = `${PREFIXO} nulo ${aleatorio()}`;
    await tentar(a.db.from("servicos").insert({ barbearia_id: ctx.barbA, categoria: "cortes", nome, preco: 1, ordem: 0 }));
    const { data } = await servico().from("servicos").select("id").eq("nome", nome);
    expect(data ?? []).toHaveLength(0);
  });
});

describe("o bloqueio é por barbearia", () => {
  it("A vencida não afeta a barbearia B", async () => {
    await definirPagoAte(ctx.barbA, dataSP(-5));
    const b = await logar("ADMIN_B");
    const nome = `${PREFIXO} b-ativa ${aleatorio()}`;
    const { error } = await b.db
      .from("servicos")
      .insert({ barbearia_id: ctx.barbB, categoria: "cortes", nome, preco: 1, ordem: 0 });
    expect(error).toBeNull();
  });
});

describe("super admin com barbearia vencida", () => {
  it("lê e escreve normalmente, e pode renovar o plano", async () => {
    await definirPagoAte(ctx.barbA, dataSP(-30));
    const sup = await logar("SUPER_ADMIN");
    const sv = await criarServicoFixture(ctx.barbA, "super-vencida");
    const { data } = await sup.db.from("servicos").select("id").eq("id", sv.id).maybeSingle();
    expect(data?.id).toBe(sv.id);

    const novo = dataSP(30);
    const { error } = await sup.db.from("barbearias").update({ pago_ate: novo }).eq("id", ctx.barbA);
    expect(error).toBeNull();
    expect((await lerBarbearia(ctx.barbA))?.pago_ate).toBe(novo);
    expect(await ativa(ctx.barbA)).toBe(true);
  });
});
