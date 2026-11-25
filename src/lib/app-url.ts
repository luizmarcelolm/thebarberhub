export function appBaseUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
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
