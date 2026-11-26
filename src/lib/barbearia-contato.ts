/** Monta texto de endereço só com partes preenchidas. */
export function formatarEndereco(parts: {
  rua?: string | null;
  numero?: string | null;
  bairro?: string | null;
  cidade?: string | null;
}): string | null {
  const rua = parts.rua?.trim() || "";
  const numero = parts.numero?.trim() || "";
  const bairro = parts.bairro?.trim() || "";
  const cidade = parts.cidade?.trim() || "";
  const logradouro = [rua, numero].filter(Boolean).join(", ");
  const linha = [logradouro, bairro].filter(Boolean).join(" — ");
  const full = [linha, cidade].filter(Boolean).join(" · ");
  return full || null;
}

/** Normaliza handle/URL de rede social para link absoluto. */
export function linkRedeSocial(
  tipo: "instagram" | "facebook" | "tiktok" | "youtube" | "outra",
  valor: string | null | undefined,
): string | null {
  const raw = valor?.trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;

  const handle = raw.replace(/^@/, "").replace(/^\/+/, "");
  if (!handle) return null;

  if (tipo === "instagram") return `https://instagram.com/${handle}`;
  if (tipo === "facebook") return `https://facebook.com/${handle}`;
  if (tipo === "tiktok") return `https://tiktok.com/@${handle}`;
  if (tipo === "youtube") {
    if (handle.startsWith("channel/") || handle.startsWith("c/")) {
      return `https://youtube.com/${handle}`;
    }
    return `https://youtube.com/@${handle}`;
  }
  if (raw.includes(".")) return `https://${handle}`;
  return null;
}
