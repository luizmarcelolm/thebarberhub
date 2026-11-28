import { randomUUID } from "node:crypto";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  PREFIXO,
  aleatorio,
  contexto,
  criarAgendamentoFixture,
  criarServicoFixture,
  existe,
  lerBarbearia,
  lerUsuario,
  logar,
  servico,
  tentar,
  type Contexto,
  type Sessao,
} from "./helpers/contexto";
import { restaurarBaseline } from "./helpers/estado";

/**
 * Funcionário A (barbearia A). Tudo é feito com o login real dele (chave anon),
 * como o app faz. O estado real é conferido depois com a service role.
 */
let ctx: Contexto;
let func: Sessao;

beforeAll(async () => {
  ctx = await contexto();
  func = await logar("FUNC_A");
});
afterEach(restaurarBaseline);

describe("funcionário: o que PODE fazer", () => {
  it("edita o próprio perfil (nome, telefone, idade, resumo)", async () => {
    const nome = `${PREFIXO} perfil ${aleatorio()}`;
    const { error } = await func.db
      .from("usuarios")
      .update({ nome, telefone: "11999990000", idade: 30, resumo: "resumo de teste" })
      .eq("id", func.id);
    expect(error).toBeNull();
    const u = await lerUsuario(func.id);
    expect(u?.nome).toBe(nome);
    expect(u?.telefone).toBe("11999990000");
    expect(u?.idade).toBe(30);
  });

  it("altera o próprio aparece_na_equipe e o tema", async () => {
    const { error } = await func.db
      .from("usuarios")
      .update({ aparece_na_equipe: false, tema: "dark" })
      .eq("id", func.id);
    expect(error).toBeNull();
    const u = await lerUsuario(func.id);
    expect(u?.aparece_na_equipe).toBe(false);
    expect(u?.tema).toBe("dark");
  });

  it("lê a própria barbearia (necessário para a tela de bloqueio)", async () => {
    const { data } = await func.db.from("barbearias").select("id, pago_ate").eq("id", ctx.barbA).maybeSingle();
    expect(data?.id).toBe(ctx.barbA);
  });

  it("lê os serviços da própria barbearia", async () => {
    const s = await criarServicoFixture(ctx.barbA, "leitura");
    const { data } = await func.db.from("servicos").select("id").eq("id", s.id).maybeSingle();
    expect(data?.id).toBe(s.id);
  });

  it("cria, edita, conclui e apaga o PRÓPRIO agendamento", async () => {
    const nome = `${PREFIXO} proprio ${aleatorio()}`;
    const { data: criado, error } = await func.db
      .from("agendamentos")
      .insert({
        barbearia_id: ctx.barbA,
        membro_id: func.id,
        cliente_nome: nome,
        data_hora: new Date(Date.now() + 86400000).toISOString(),
        status: "pendente",
      })
      .select("id")
      .single();
    expect(error).toBeNull();
    expect(criado?.id).toBeTruthy();
    const id = criado!.id as string;

    const novoNome = `${nome} editado`;
    await func.db.from("agendamentos").update({ cliente_nome: novoNome }).eq("id", id);
    const { data: editado } = await servico().from("agendamentos").select("cliente_nome").eq("id", id).single();
    expect(editado?.cliente_nome).toBe(novoNome);

    await func.db.from("agendamentos").update({ status: "concluido" }).eq("id", id);
    const { data: concluido } = await servico().from("agendamentos").select("status").eq("id", id).single();
    expect(concluido?.status).toBe("concluido");

    await func.db.from("agendamentos").delete().eq("id", id);
    expect(await existe("agendamentos", id)).toBe(false);
  });

  it("sem pode_ver_todos vê só a si na lista de usuários", async () => {
    await servico().from("usuarios").update({ pode_ver_todos: false }).eq("id", func.id);
    const { data } = await func.db.from("usuarios").select("id").eq("barbearia_id", ctx.barbA);
    expect(data?.map((u) => u.id)).toEqual([func.id]);
  });

  it("com pode_ver_todos vê a equipe da própria barbearia, e só ela", async () => {
    await servico().from("usuarios").update({ pode_ver_todos: true }).eq("id", func.id);
    const { data } = await func.db.from("usuarios").select("id, barbearia_id");
    const ids = (data ?? []).map((u) => u.id);
    expect(ids).toContain(ctx.ids.ADMIN_A);
    expect(ids).toContain(func.id);
    expect(ids).not.toContain(ctx.ids.ADMIN_B);
    expect(ids).not.toContain(ctx.ids.FUNC_B);
    expect(ids).not.toContain(ctx.ids.SUPER_ADMIN);
  });
});

describe("funcionário: o que NÃO PODE fazer (escalonamento de privilégio)", () => {
  it("não vira admin nem super_admin", async () => {
    for (const papel of ["admin", "super_admin"]) {
      await tentar(func.db.from("usuarios").update({ papel }).eq("id", func.id));
      await tentar(func.db.from("usuarios").update({ papel, barbearia_id: null }).eq("id", func.id));
      expect((await lerUsuario(func.id))?.papel).toBe("funcionario");
    }
  });

  it("não troca de barbearia", async () => {
    await tentar(func.db.from("usuarios").update({ barbearia_id: ctx.barbB }).eq("id", func.id));
    expect((await lerUsuario(func.id))?.barbearia_id).toBe(ctx.barbA);
  });

  it("não se dá pode_ver_todos", async () => {
    await servico().from("usuarios").update({ pode_ver_todos: false }).eq("id", func.id);
    await tentar(func.db.from("usuarios").update({ pode_ver_todos: true }).eq("id", func.id));
    expect((await lerUsuario(func.id))?.pode_ver_todos).toBe(false);
  });

  it("não desfaz a própria pausa", async () => {
    await servico().from("usuarios").update({ pausado: true }).eq("id", func.id);
    await tentar(func.db.from("usuarios").update({ pausado: false }).eq("id", func.id));
    expect((await lerUsuario(func.id))?.pausado).toBe(true);
  });

  it("não altera dados de outro usuário (colega admin)", async () => {
    const antes = (await lerUsuario(ctx.ids.ADMIN_A))?.nome;
    await tentar(func.db.from("usuarios").update({ nome: `${PREFIXO} hack` }).eq("id", ctx.ids.ADMIN_A));
    expect((await lerUsuario(ctx.ids.ADMIN_A))?.nome).toBe(antes);
  });

  it("não cria perfis novos em usuarios", async () => {
    const id = randomUUID();
    await tentar(
      func.db.from("usuarios").insert({ id, papel: "super_admin", nome: `${PREFIXO} novo`, barbearia_id: null }),
    );
    expect(await existe("usuarios", id)).toBe(false);
  });

  it("não edita a barbearia (nome, sobre, plano, slug)", async () => {
    const antes = await lerBarbearia(ctx.barbA);
    await tentar(
      func.db
        .from("barbearias")
        .update({ nome: `${PREFIXO} x`, sobre: "hack", pago_ate: "2099-12-31", mensalidade: 0.01, slug: `hack-${aleatorio()}` })
        .eq("id", ctx.barbA),
    );
    const depois = await lerBarbearia(ctx.barbA);
    expect(depois?.nome).toBe(antes?.nome);
    expect(depois?.sobre).toBe(antes?.sobre);
    expect(depois?.pago_ate).toBe(antes?.pago_ate);
    expect(depois?.mensalidade).toBe(antes?.mensalidade);
    expect(depois?.slug).toBe(antes?.slug);
  });

  it("não cria, edita nem apaga serviços", async () => {
    const s = await criarServicoFixture(ctx.barbA, "func-servico");
    const nomeNovo = `${PREFIXO} criado-por-func ${aleatorio()}`;

    await tentar(func.db.from("servicos").insert({ barbearia_id: ctx.barbA, categoria: "cortes", nome: nomeNovo, preco: 1, ordem: 0 }));
    const { data: criado } = await servico().from("servicos").select("id").eq("nome", nomeNovo);
    expect(criado ?? []).toHaveLength(0);

    await tentar(func.db.from("servicos").update({ nome: `${PREFIXO} editado` }).eq("id", s.id));
    const { data: ainda } = await servico().from("servicos").select("nome").eq("id", s.id).single();
    expect(ainda?.nome).toBe(s.nome);

    await tentar(func.db.from("servicos").delete().eq("id", s.id));
    expect(await existe("servicos", s.id)).toBe(true);
  });

  it("não cria agenda para o colega (membro_id de outro)", async () => {
    const nome = `${PREFIXO} para-colega ${aleatorio()}`;
    await tentar(
      func.db.from("agendamentos").insert({
        barbearia_id: ctx.barbA,
        membro_id: ctx.ids.ADMIN_A,
        cliente_nome: nome,
        data_hora: new Date(Date.now() + 86400000).toISOString(),
        status: "pendente",
      }),
    );
    const { data } = await servico().from("agendamentos").select("id").eq("cliente_nome", nome);
    expect(data ?? []).toHaveLength(0);
  });

  it("não edita nem apaga agendamento do colega", async () => {
    const ag = await criarAgendamentoFixture(ctx.barbA, ctx.ids.ADMIN_A, "do-admin");
    await tentar(func.db.from("agendamentos").update({ cliente_nome: `${PREFIXO} hack` }).eq("id", ag.id));
    const { data } = await servico().from("agendamentos").select("cliente_nome").eq("id", ag.id).single();
    expect(data?.cliente_nome).toBe(ag.cliente_nome);

    await tentar(func.db.from("agendamentos").delete().eq("id", ag.id));
    expect(await existe("agendamentos", ag.id)).toBe(true);
  });

  it("não move o próprio agendamento para outro profissional", async () => {
    const meu = await criarAgendamentoFixture(ctx.barbA, func.id, "meu");
    await tentar(func.db.from("agendamentos").update({ membro_id: ctx.ids.ADMIN_A }).eq("id", meu.id));
    const { data } = await servico().from("agendamentos").select("membro_id").eq("id", meu.id).single();
    expect(data?.membro_id).toBe(func.id);
  });

  it("não lê nem escreve o histórico de pagamentos da plataforma", async () => {
    await servico().from("barbearias_pagamentos").insert({ barbearia_id: ctx.barbA, pago_ate_novo: "2030-01-01", valor: 1 });
    const { data } = await func.db.from("barbearias_pagamentos").select("id");
    expect(data ?? []).toHaveLength(0);

    const { count: antes } = await servico().from("barbearias_pagamentos").select("id", { count: "exact", head: true });
    await tentar(func.db.from("barbearias_pagamentos").insert({ barbearia_id: ctx.barbA, pago_ate_novo: "2031-01-01", valor: 2 }));
    const { count: depois } = await servico().from("barbearias_pagamentos").select("id", { count: "exact", head: true });
    expect(depois).toBe(antes);
  });
});

describe("funcionário: privacidade da agenda dos colegas", () => {
  it("lê o PRÓPRIO agendamento", async () => {
    const meu = await criarAgendamentoFixture(ctx.barbA, func.id, "meu-leitura");
    const { data } = await func.db.from("agendamentos").select("id").eq("id", meu.id).maybeSingle();
    expect(data?.id).toBe(meu.id);
  });

  it("NÃO lê agendamento de colega, mesmo com pode_ver_todos", async () => {
    await servico().from("usuarios").update({ pode_ver_todos: true }).eq("id", func.id);
    const doAdmin = await criarAgendamentoFixture(ctx.barbA, ctx.ids.ADMIN_A, "do-admin-privado");
    const { data } = await func.db.from("agendamentos").select("id").eq("id", doAdmin.id).maybeSingle();
    expect(data).toBeNull();
  });

  it("a listagem geral devolve só os próprios agendamentos", async () => {
    const meu = await criarAgendamentoFixture(ctx.barbA, func.id, "meu-lista");
    const colega = await criarAgendamentoFixture(ctx.barbA, ctx.ids.ADMIN_A, "colega-lista");
    const { data } = await func.db.from("agendamentos").select("id, membro_id").eq("barbearia_id", ctx.barbA);
    const ids = (data ?? []).map((a) => a.id);
    expect(ids).toContain(meu.id);
    expect(ids).not.toContain(colega.id);
    expect((data ?? []).every((a) => a.membro_id === func.id)).toBe(true);
  });
});
