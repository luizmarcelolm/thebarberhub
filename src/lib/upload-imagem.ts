/** Limite por arquivo de imagem enviado (8 MB, igual ao bucket). */
export const MAX_IMAGEM_BYTES = 8 * 1024 * 1024;

export type ImagemValidada = {
  buffer: Buffer;
  contentType: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
  ext: "jpg" | "png" | "webp" | "gif";
};

/**
 * Valida o conteúdo real do arquivo (magic bytes) em vez de confiar no
 * Content-Type enviado pelo cliente. Retorna null se não for jpeg/png/webp/gif
 * ou se passar do limite de tamanho.
 */
export function validarImagem(buffer: Buffer): ImagemValidada | null {
  if (buffer.length === 0 || buffer.length > MAX_IMAGEM_BYTES) return null;

  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { buffer, contentType: "image/jpeg", ext: "jpg" };
  }

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    )
  ) {
    return { buffer, contentType: "image/png", ext: "png" };
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { buffer, contentType: "image/webp", ext: "webp" };
  }

  if (buffer.length >= 6) {
    const cab = buffer.subarray(0, 6).toString("ascii");
    if (cab === "GIF87a" || cab === "GIF89a") {
      return { buffer, contentType: "image/gif", ext: "gif" };
    }
  }

  return null;
}
