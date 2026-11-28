import { describe, expect, it } from "vitest";
import { MAX_IMAGEM_BYTES, validarImagem } from "../../src/lib/upload-imagem";

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0, 0, 0, 0]), Buffer.from("WEBP"), Buffer.from("VP8 ")]);
const GIF87 = Buffer.from("GIF87a....");
const GIF89 = Buffer.from("GIF89a....");

describe("validarImagem: aceita só imagens reais", () => {
  it("aceita JPEG", () => {
    const r = validarImagem(JPEG);
    expect(r?.contentType).toBe("image/jpeg");
    expect(r?.ext).toBe("jpg");
  });
  it("aceita PNG", () => {
    expect(validarImagem(PNG)?.contentType).toBe("image/png");
  });
  it("aceita WEBP", () => {
    expect(validarImagem(WEBP)?.contentType).toBe("image/webp");
  });
  it("aceita GIF87a e GIF89a", () => {
    expect(validarImagem(GIF87)?.contentType).toBe("image/gif");
    expect(validarImagem(GIF89)?.contentType).toBe("image/gif");
  });
});

describe("validarImagem: rejeita o que não é imagem permitida", () => {
  it("rejeita SVG (pode conter script)", () => {
    expect(validarImagem(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))).toBeNull();
  });
  it("rejeita HTML disfarçado de imagem", () => {
    expect(validarImagem(Buffer.from("<html><script>alert(1)</script></html>"))).toBeNull();
  });
  it("rejeita executável (MZ) e PDF", () => {
    expect(validarImagem(Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03]))).toBeNull();
    expect(validarImagem(Buffer.from("%PDF-1.7"))).toBeNull();
  });
  it("rejeita texto puro", () => {
    expect(validarImagem(Buffer.from("isto não é uma imagem"))).toBeNull();
  });
  it("rejeita arquivo vazio", () => {
    expect(validarImagem(Buffer.alloc(0))).toBeNull();
  });
  it("rejeita assinatura truncada", () => {
    expect(validarImagem(Buffer.from([0xff, 0xd8]))).toBeNull();
    expect(validarImagem(Buffer.from([0x89, 0x50, 0x4e]))).toBeNull();
    expect(validarImagem(Buffer.from("RIFF"))).toBeNull();
  });
  it("RIFF que não é WEBP (ex.: WAV) é rejeitado", () => {
    const wav = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0, 0, 0, 0]), Buffer.from("WAVE")]);
    expect(validarImagem(wav)).toBeNull();
  });
});

describe("validarImagem: limite de tamanho", () => {
  it("aceita exatamente o limite", () => {
    const grande = Buffer.concat([JPEG, Buffer.alloc(MAX_IMAGEM_BYTES - JPEG.length)]);
    expect(grande.length).toBe(MAX_IMAGEM_BYTES);
    expect(validarImagem(grande)).not.toBeNull();
  });
  it("rejeita 1 byte acima do limite", () => {
    const grande = Buffer.concat([JPEG, Buffer.alloc(MAX_IMAGEM_BYTES - JPEG.length + 1)]);
    expect(validarImagem(grande)).toBeNull();
  });
});

describe("validarImagem: o tipo vem do conteúdo, não do nome", () => {
  it("devolve o MESMO buffer recebido", () => {
    expect(validarImagem(PNG)?.buffer).toBe(PNG);
  });
});
