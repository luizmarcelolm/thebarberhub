import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  contexto,
  criarConviteFixture,
  existe,
  expiraEm24h,
  logar,
  novoTokenTeste,
  servico,
  tentar,
  type Contexto,
} from "./helpers/contexto";
import { restaurarBaseline } from "./helpers/estado";

/**
 * Convites: um funcionário não pode ler tokens nem forjar o papel de um convite
 * (isso permitiria criar uma barbearia nova com plano grátis).
 */
let ctx: Contexto;
let conviteA: { id: string; token: string };
let conviteB: { id: string; token: string };

beforeAll(async () => {
  ctx = await contexto();
  conviteA = await criarConviteFixture(ctx.barbA, ctx.ids.ADMIN_A);
  conviteB = await criarConviteFixture(ctx.barbB, ctx.ids.ADMIN_B);
});
afterEach(restaurarBaseline);

describe("convites: funcionário", () => {
  it("não enxerga nenhum convite (nem os tokens da própria barbearia)", async () => {
    const f = await logar("FUNC_A");
    const { data } = await f.db.from("convites").select("id, token");
    expect(data ?? []).toHaveLength(0);
    const { data: porToken } = await f.db.from("convites").select("id").eq("token", conviteA.token).maybeSingle();
    expect(porToken).toBeNull();
  });

  it("não consegue forjar o convite (papel admin / pode_ver_todos)", async () => {
    const f = await logar("FUNC_A");
    await tentar(f.db.from("convites").update({ papel: "admin" }).eq("id", conviteA.id));
    await tentar(f.db.from("convites").update({ pode_ver_todos: true }).eq("id", conviteA.id));
    const { data } = await servico().from("convites").select("papel, pode_ver_todos").eq("id", conviteA.id).single();
    expect(data?.papel).toBe("funcionario");
    expect(data?.pode_ver_todos).toBe(false);
  });

  it("não cria nem apaga convites", async () => {
    const f = await logar("FUNC_A");
    const token = novoTokenTeste();
    await tentar(
      f.db.from("convites").insert({
        token,
        barbearia_id: ctx.barbA,
        papel: "funcionario",
        convidado_por: f.id,
        pode_ver_todos: false,
        expira_em: expiraEm24h(),
      }),
    );
    const { data } = await servico().from("convites").select("id").eq("token", token);
    expect(data ?? []).toHaveLength(0);

    await tentar(f.db.from("convites").delete().eq("id", conviteA.id));
    expect(await existe("convites", conviteA.id)).toBe(true);
  });
});

describe("convites: admin", () => {
  it("vê os convites da própria barbearia, não os da outra", async () => {
    const a = await logar("ADMIN_A");
    const { data: meu } = await a.db.from("convites").select("id").eq("id", conviteA.id).maybeSingle();
    expect(meu?.id).toBe(conviteA.id);
    const { data: alheio } = await a.db.from("convites").select("id").eq("id", conviteB.id).maybeSingle();
    expect(alheio).toBeNull();
  });

  it("não altera convites (a policy de UPDATE foi removida)", async () => {
    const a = await logar("ADMIN_A");
    await tentar(a.db.from("convites").update({ papel: "admin", pode_ver_todos: true }).eq("id", conviteA.id));
    const { data } = await servico().from("convites").select("papel, pode_ver_todos").eq("id", conviteA.id).single();
    expect(data?.papel).toBe("funcionario");
    expect(data?.pode_ver_todos).toBe(false);
  });

  it("só cria convite de FUNCIONÁRIO e só da própria barbearia", async () => {
    const a = await logar("ADMIN_A");
    const tokenOk = novoTokenTeste();
    const { error } = await a.db.from("convites").insert({
      token: tokenOk,
      barbearia_id: ctx.barbA,
      papel: "funcionario",
      convidado_por: a.id,
      pode_ver_todos: true,
      expira_em: expiraEm24h(),
    });
    expect(error).toBeNull();

    const tokenAdmin = novoTokenTeste();
    const tokenOutra = novoTokenTeste();
    await tentar(
      a.db.from("convites").insert({ token: tokenAdmin, barbearia_id: ctx.barbA, papel: "admin", convidado_por: a.id, pode_ver_todos: false, expira_em: expiraEm24h() }),
    );
    await tentar(
      a.db.from("convites").insert({ token: tokenOutra, barbearia_id: ctx.barbB, papel: "funcionario", convidado_por: a.id, pode_ver_todos: false, expira_em: expiraEm24h() }),
    );
    const { data } = await servico().from("convites").select("token").in("token", [tokenAdmin, tokenOutra]);
    expect(data ?? []).toHaveLength(0);
  });

  it("apaga convite da própria barbearia, mas não da outra", async () => {
    const a = await logar("ADMIN_A");
    await a.db.from("convites").delete().eq("id", conviteA.id);
    expect(await existe("convites", conviteA.id)).toBe(false);

    await tentar(a.db.from("convites").delete().eq("id", conviteB.id));
    expect(await existe("convites", conviteB.id)).toBe(true);
    // recria para os próximos testes do arquivo
    conviteA = await criarConviteFixture(ctx.barbA, ctx.ids.ADMIN_A);
  });
});

describe("convites: super admin", () => {
  it("vê convites de todas as barbearias e cria convite de admin sem barbearia", async () => {
    const s = await logar("SUPER_ADMIN");
    const { data } = await s.db.from("convites").select("id").in("id", [conviteA.id, conviteB.id]);
    expect(data).toHaveLength(2);

    const token = novoTokenTeste();
    const { error } = await s.db.from("convites").insert({
      token,
      barbearia_id: null,
      papel: "admin",
      convidado_por: s.id,
      pode_ver_todos: false,
      expira_em: expiraEm24h(),
    });
    expect(error).toBeNull();
  });
});
