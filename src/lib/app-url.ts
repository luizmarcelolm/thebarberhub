/** URL base do app (links de convite e públicos). */
export function appBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (configured) return configured;

  // Fallback na Vercel se a env não estiver setada
  const vercel = process.env.VERCEL_URL?.replace(/\/$/, "");
  if (vercel) return `https://${vercel}`;

  return "";
}

export function linkPublicoBarbearia(slug: string) {
  return `${appBaseUrl()}/b/${slug}`;
}

export function linkPublicoMembro(
  barbeariaSlug: string,
  membroSlug: string,
) {
  return `${appBaseUrl()}/m/${barbeariaSlug}/${membroSlug}`;
}

export function whatsappLink(whatsapp: string | null | undefined) {
  if (!whatsapp) return null;
  const digits = whatsapp.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}`;
}
