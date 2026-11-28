import { beforeAll, describe, expect, it } from "vitest";
import { PASTA_STORAGE, aleatorio, anonimo, logar, servico, type Chave } from "./helpers/contexto";

/**
 * Bucket 'uploads': leitura pública; ESCRITA só pelo servidor (service role).
 * Nenhum usuário logado (nem admin, nem super admin) escreve direto.
 */
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
const CAMINHO = `${PASTA_STORAGE}/alvo-${aleatorio()}.png`;
const PAPEIS: Chave[] = ["SUPER_ADMIN", "ADMIN_A", "FUNC_A", "ADMIN_B", "FUNC_B"];

beforeAll(async () => {
  const { error } = await servico().storage.from("uploads").upload(CAMINHO, PNG, { contentType: "image/png", upsert: true });
  expect(error).toBeNull();
});

describe("storage: configuração do bucket", () => {
  it("é público, limita tamanho e só aceita imagens comuns", async () => {
    const { data, error } = await servico().storage.getBucket("uploads");
    expect(error).toBeNull();
    expect(data?.public).toBe(true);
    expect(data?.file_size_limit).toBe(8 * 1024 * 1024);
    const tipos = data?.allowed_mime_types ?? [];
    expect(tipos).toEqual(expect.arrayContaining(["image/jpeg", "image/png", "image/webp", "image/gif"]));
    expect(tipos).not.toContain("image/svg+xml");
    expect(tipos).not.toContain("text/html");
  });
});

describe("storage: leitura e escrita pelo servidor", () => {
  it("arquivo é lido publicamente pela URL, sem login", async () => {
    const { data } = servico().storage.from("uploads").getPublicUrl(CAMINHO);
    const res = await fetch(data.publicUrl);
    expect(res.status).toBe(200);
  });

  it("o servidor (service role) consegue gravar imagem", async () => {
    const { error } = await servico()
      .storage.from("uploads")
      .upload(`${PASTA_STORAGE}/srv-${aleatorio()}.png`, PNG, { contentType: "image/png" });
    expect(error).toBeNull();
  });

  it("o bucket recusa tipo não permitido (HTML) mesmo para o servidor", async () => {
    const { error } = await servico()
      .storage.from("uploads")
      .upload(`${PASTA_STORAGE}/x-${aleatorio()}.html`, Buffer.from("<script>alert(1)</script>"), { contentType: "text/html" });
    expect(error).not.toBeNull();
  });
});

describe.each(PAPEIS)("storage: escrita direta por %s é negada", (chave) => {
  it("não sobe arquivo novo", async () => {
    const s = await logar(chave);
    const novo = `${PASTA_STORAGE}/${chave}-${aleatorio()}.png`;
    const { error } = await s.db.storage.from("uploads").upload(novo, PNG, { contentType: "image/png" });
    expect(error).not.toBeNull();
    const { data } = await servico().storage.from("uploads").list(PASTA_STORAGE, { search: novo.split("/")[1] });
    expect(data ?? []).toHaveLength(0);
  });

  it("não sobrescreve nem apaga arquivo existente", async () => {
    const s = await logar(chave);
    const outro = Buffer.concat([PNG, Buffer.from("SOBRESCRITO")]);
    await s.db.storage.from("uploads").upload(CAMINHO, outro, { contentType: "image/png", upsert: true });
    await s.db.storage.from("uploads").remove([CAMINHO]);

    const { data, error } = await servico().storage.from("uploads").download(CAMINHO);
    expect(error).toBeNull();
    const bytes = Buffer.from(await data!.arrayBuffer());
    expect(bytes.equals(PNG)).toBe(true);
  });
});

describe("storage: visitante sem login", () => {
  it("não escreve, não sobrescreve e não apaga", async () => {
    const anon = anonimo();
    const novo = `${PASTA_STORAGE}/anon-${aleatorio()}.png`;
    const r1 = await anon.storage.from("uploads").upload(novo, PNG, { contentType: "image/png" });
    expect(r1.error).not.toBeNull();
    await anon.storage.from("uploads").upload(CAMINHO, Buffer.from("x"), { contentType: "image/png", upsert: true });
    await anon.storage.from("uploads").remove([CAMINHO]);
    const { data } = await servico().storage.from("uploads").download(CAMINHO);
    expect(Buffer.from(await data!.arrayBuffer()).equals(PNG)).toBe(true);
  });
});
