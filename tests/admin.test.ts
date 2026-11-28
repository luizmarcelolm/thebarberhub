import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  PREFIXO,
  aleatorio,
  contexto,
  criarAgendamentoFixture,
  criarServicoFixture,
  existe,
  expiraEm24h,
  lerBarbearia,
  lerUsuario,
  logar,
  novoTokenTeste,
  servico,
  tentar,
  type Contexto,
  type Sessao,
} from "./helpers/contexto";
import { restaurarBaseline } from "./helpers/estado";

/** Admin A (barbearia A). Login real com a chave anon. */
let ctx: Contexto;
let admin: Sessao;

beforeAll(async () => {
  ctx = await contexto();
  admin = await logar("ADMIN_A");
});
afterEach(restaurarBaseline);

describe("admin: o que PODE fazer", () => {
  it("edita os dados da própria barbearia (sobre, whatsapp, responsável, logo_moldura)", async () => {
    const sobre = `${PREFIXO} sobre ${aleatorio()}`;
    const { error } = await admin.db
      .from("barbearias")
      .update({ sobre, whatsapp: "11988887777", nome_responsavel: `${PREFIXO} resp`, logo_moldura: 40 })
      .eq("id", ctx.barbA);
    expect(error).toBeNull();
    const b = await lerBarbearia(ctx.barbA);
    expect(b?.sobre).toBe(sobre);
    expect(b?.whatsapp).toBe("11988887777");
    expect(b?.logo_moldura).toBe(40);
  });

  it("edita tema e fundo do painel da própria barbearia", async () => {
    const { error } = await admin.db
      .from("barbearias")
      .update({ tema_marca: "classico", fundo_painel: "atelier" })
      .eq("id", ctx.barbA);
    expect(error).toBeNull();
  });

  it("cria, edita e apaga serviços", async () => {
    const nome = `${PREFIXO} servico ${aleatorio()}`;
    const { data: criado, error } = await admin.db
      .from("servicos")
      .insert({ barbearia_id: ctx.barbA, categoria: "cortes", nome, preco: 25.5, ordem: 0 })
      .select("id")
      .single();
    expect(error).toBeNull();
    const id = criado!.id as string;

    await admin.db.from("servicos").update({ preco: 30 }).eq("id", id);
    const { data: editado } = await servico().from("servicos").select("preco").eq("id", id).single();
    expect(Number(editado?.preco)).toBe(30);

    await admin.db.from("servicos").delete().eq("id", id);
    expect(await existe("servicos", id)).toBe(false);
  });

  it("cria, edita e apaga o PRÓPRIO agendamento", async () => {
    const nome = `${PREFIXO} admin-ag ${aleatorio()}`;
    const { data: criado, error } = await admin.db
      .from("agendamentos")
      .insert({
        barbearia_id: ctx.barbA,
        membro_id: admin.id,
        cliente_nome: nome,
        data_hora: new Date(Date.now() + 86400000).toISOString(),
        status: "pendente",
      })
      .select("id")
      .single();
    expect(error).toBeNull();
    const id = criado!.id as string;
    await admin.db.from("agendamentos").update({ status: "concluido" }).eq("id", id);
    const { data } = await servico().from("agendamentos").select("status").eq("id", id).single();
    expect(data?.status).toBe("concluido");
    await admin.db.from("agendamentos").delete().eq("id", id);
    expect(await existe("agendamentos", id)).toBe(false);
  });

  it("lê os agendamentos de um funcionário da barbearia", async () => {
    const ag = await criarAgendamentoFixture(ctx.barbA, ctx.ids.FUNC_A, "do-func");
    const { data } = await admin.db.from("agendamentos").select("id").eq("id", ag.id).maybeSingle();
    expect(data?.id).toBe(ag.id);
  });

  it("vê toda a equipe da própria barbearia, e só ela", async () => {
    const { data } = await admin.db.from("usuarios").select("id");
    const ids = (data ?? []).map((u) => u.id);
    expect(ids).toContain(admin.id);
    expect(ids).toContain(ctx.ids.FUNC_A);
    expect(ids).not.toContain(ctx.ids.ADMIN_B);
    expect(ids).not.toContain(ctx.ids.FUNC_B);
  });

  it("pausa e reativa um funcionário da barbearia", async () => {
    await admin.db.from("usuarios").update({ pausado: true, aparece_na_equipe: false }).eq("id", ctx.ids.FUNC_A);
    expect((await lerUsuario(ctx.ids.FUNC_A))?.pausado).toBe(true);
    await admin.db.from("usuarios").update({ pausado: false }).eq("id", ctx.ids.FUNC_A);
    expect((await lerUsuario(ctx.ids.FUNC_A))?.pausado).toBe(false);
  });

  it("muda pode_ver_todos e aparece_na_equipe de um funcionário", async () => {
    await admin.db.from("usuarios").update({ pode_ver_todos: false, aparece_na_equipe: false }).eq("id", ctx.ids.FUNC_A);
    const u = await lerUsuario(ctx.ids.FUNC_A);
    expect(u?.pode_ver_todos).toBe(false);
    expect(u?.aparece_na_equipe).toBe(false);
  });

  it("edita dados cadastrais de um funcionário (nome, telefone, resumo)", async () => {
    const nome = `${PREFIXO} func ${aleatorio()}`;
    await admin.db.from("usuarios").update({ nome, telefone: "11977776666" }).eq("id", ctx.ids.FUNC_A);
    const u = await lerUsuario(ctx.ids.FUNC_A);
    expect(u?.nome).toBe(nome);
    expect(u?.telefone).toBe("11977776666");
  });

  it("gera e apaga convite de funcionário da própria barbearia", async () => {
    const token = novoTokenTeste();
    const { data, error } = await admin.db
      .from("convites")
      .insert({
        token,
        barbearia_id: ctx.barbA,
        papel: "funcionario",
        convidado_por: admin.id,
        pode_ver_todos: false,
        expira_em: expiraEm24h(),
      })
      .select("id")
      .single();
    expect(error).toBeNull();
    const { data: lido } = await admin.db.from("convites").select("id").eq("id", data!.id).maybeSingle();
    expect(lido?.id).toBe(data!.id);

    await admin.db.from("convites").delete().eq("id", data!.id);
    expect(await existe("convites", data!.id)).toBe(false);
  });

  it("edita o próprio perfil", async () => {
    const nome = `${PREFIXO} admin ${aleatorio()}`;
    const { error } = await admin.db.from("usuarios").update({ nome, resumo: "r" }).eq("id", admin.id);
    expect(error).toBeNull();
    expect((await lerUsuario(admin.id))?.nome).toBe(nome);
  });
});

describe("admin: o que NÃO PODE fazer (escalonamento e plano)", () => {
  it("não se promove a super_admin", async () => {
    await tentar(admin.db.from("usuarios").update({ papel: "super_admin", barbearia_id: null }).eq("id", admin.id));
    await tentar(admin.db.from("usuarios").update({ papel: "super_admin" }).eq("id", admin.id));
    const u = await lerUsuario(admin.id);
    expect(u?.papel).toBe("admin");
    expect(u?.barbearia_id).toBe(ctx.barbA);
  });

  it("não promove funcionário a admin nem a super_admin", async () => {
    for (const papel of ["admin", "super_admin"]) {
      await tentar(admin.db.from("usuarios").update({ papel }).eq("id", ctx.ids.FUNC_A));
      expect((await lerUsuario(ctx.ids.FUNC_A))?.papel).toBe("funcionario");
    }
  });

  it("não move funcionário para outra barbearia", async () => {
    await tentar(admin.db.from("usuarios").update({ barbearia_id: ctx.barbB }).eq("id", ctx.ids.FUNC_A));
    expect((await lerUsuario(ctx.ids.FUNC_A))?.barbearia_id).toBe(ctx.barbA);
  });

  it("não muda o próprio pausado nem pode_ver_todos", async () => {
    await tentar(admin.db.from("usuarios").update({ pausado: true }).eq("id", admin.id));
    await tentar(admin.db.from("usuarios").update({ pode_ver_todos: false }).eq("id", admin.id));
    const u = await lerUsuario(admin.id);
    expect(u?.pausado).toBe(false);
    expect(u?.pode_ver_todos).toBe(true);
  });

  it("não estende o próprio plano (pago_ate)", async () => {
    const antes = (await lerBarbearia(ctx.barbA))?.pago_ate;
    await tentar(admin.db.from("barbearias").update({ pago_ate: "2099-12-31" }).eq("id", ctx.barbA));
    expect((await lerBarbearia(ctx.barbA))?.pago_ate).toBe(antes);
  });

  it("não muda a mensalidade nem o slug da barbearia", async () => {
    const antes = await lerBarbearia(ctx.barbA);
    await tentar(admin.db.from("barbearias").update({ mensalidade: 0.01 }).eq("id", ctx.barbA));
    await tentar(admin.db.from("barbearias").update({ slug: `hack-${aleatorio()}` }).eq("id", ctx.barbA));
    const depois = await lerBarbearia(ctx.barbA);
    expect(depois?.mensalidade).toBe(antes?.mensalidade);
    expect(depois?.slug).toBe(antes?.slug);
  });

  it("não cria perfis novos em usuarios", async () => {
    const { randomUUID } = await import("node:crypto");
    const id = randomUUID();
    await tentar(admin.db.from("usuarios").insert({ id, papel: "admin", nome: `${PREFIXO} novo`, barbearia_id: ctx.barbA }));
    expect(await existe("usuarios", id)).toBe(false);
  });

  it("não gera convite de ADMIN (só o super admin convida donos)", async () => {
    const token = novoTokenTeste();
    await tentar(
      admin.db.from("convites").insert({
        token,
        barbearia_id: ctx.barbA,
        papel: "admin",
        convidado_por: admin.id,
        pode_ver_todos: false,
        expira_em: expiraEm24h(),
      }),
    );
    const { data } = await servico().from("convites").select("id").eq("token", token);
    expect(data ?? []).toHaveLength(0);
  });

  it("não lê nem escreve o histórico de pagamentos da plataforma", async () => {
    await servico().from("barbearias_pagamentos").insert({ barbearia_id: ctx.barbA, pago_ate_novo: "2030-01-01", valor: 1 });
    const { data } = await admin.db.from("barbearias_pagamentos").select("id");
    expect(data ?? []).toHaveLength(0);
  });

  it("não sobe arquivos direto no storage (só o app, via service role)", async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const { error } = await admin.db.storage
      .from("uploads")
      .upload(`testes-auto/admin-${aleatorio()}.png`, png, { contentType: "image/png" });
    expect(error).not.toBeNull();
  });

  it("cria serviço marcado e ele não aparece para outra barbearia", async () => {
    const s = await criarServicoFixture(ctx.barbA, "so-da-a");
    const b = await logar("ADMIN_B");
    const { data } = await b.db.from("servicos").select("id").eq("id", s.id).maybeSingle();
    expect(data).toBeNull();
  });
});
