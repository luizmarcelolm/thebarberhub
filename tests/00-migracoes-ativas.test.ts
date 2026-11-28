import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  contexto,
  lerBarbearia,
  lerUsuario,
  logar,
  servico,
  tentar,
  type Contexto,
} from "./helpers/contexto";
import { restaurarBaseline } from "./helpers/estado";

/**
 * Primeiro arquivo a rodar: confirma que as migrations de segurança estão
 * ATIVAS no banco. Se algo aqui falhar, os demais resultados não são confiáveis.
 */
let ctx: Contexto;
beforeAll(async () => {
  ctx = await contexto();
});
afterEach(restaurarBaseline);

describe("migrações de segurança ativas no banco", () => {
  it("função barbearia_ativa() existe (migration 20261127180000)", async () => {
    const { data, error } = await servico().rpc("barbearia_ativa", { bid: ctx.barbA });
    expect(error).toBeNull();
    expect(data).toBe(true);
  });

  it("funcionário NÃO consegue virar super_admin (trigger usuarios_guard_colunas)", async () => {
    const f = await logar("FUNC_A");
    await tentar(
      f.db.from("usuarios").update({ papel: "super_admin", barbearia_id: null }).eq("id", f.id),
    );
    const u = await lerUsuario(f.id);
    expect(u?.papel).toBe("funcionario");
    expect(u?.barbearia_id).toBe(ctx.barbA);
  });

  it("funcionário NÃO consegue virar admin", async () => {
    const f = await logar("FUNC_A");
    await tentar(f.db.from("usuarios").update({ papel: "admin" }).eq("id", f.id));
    expect((await lerUsuario(f.id))?.papel).toBe("funcionario");
  });

  it("admin NÃO consegue estender o próprio pago_ate (trigger barbearias_guard_colunas)", async () => {
    const antes = (await lerBarbearia(ctx.barbA))?.pago_ate;
    const a = await logar("ADMIN_A");
    await tentar(a.db.from("barbearias").update({ pago_ate: "2099-12-31" }).eq("id", ctx.barbA));
    expect((await lerBarbearia(ctx.barbA))?.pago_ate).toBe(antes);
  });

  it("escrita direta no bucket 'uploads' por usuário logado é negada", async () => {
    const a = await logar("ADMIN_A");
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const { error } = await a.db.storage
      .from("uploads")
      .upload(`testes-auto/00-${Date.now()}.png`, png, { contentType: "image/png" });
    expect(error).not.toBeNull();
  });
});
