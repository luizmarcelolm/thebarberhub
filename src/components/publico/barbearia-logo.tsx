import { normalizarLogoMoldura } from "@/lib/logo-moldura";

type BarbeariaLogoProps = {
  nome: string;
  logoUrl?: string | null;
  moldura?: number | null;
  className?: string;
  imgClassName?: string;
};

/** Logo com moldura clara opcional (ajuda logos escuras no fundo escuro). */
export function BarbeariaLogo({
  nome,
  logoUrl,
  moldura,
  className = "",
  imgClassName = "h-auto max-h-40 w-auto max-w-[min(100%,380px)] object-contain drop-shadow-sm sm:max-h-44",
}: BarbeariaLogoProps) {
  const opacidade = normalizarLogoMoldura(moldura);

  if (!logoUrl) {
    return (
      <div
        className={`flex size-16 items-center justify-center rounded-2xl font-display text-2xl font-semibold text-[var(--on-accent)] sm:size-[4.5rem] ${className}`}
        style={{ background: "var(--accent)" }}
      >
        {nome.slice(0, 1).toUpperCase()}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl p-3 sm:p-4 ${className}`}
      style={
        opacidade > 0
          ? {
              background: `rgba(255, 255, 255, ${opacidade / 100})`,
            }
          : undefined
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logoUrl} alt="" className={imgClassName} />
    </div>
  );
}
