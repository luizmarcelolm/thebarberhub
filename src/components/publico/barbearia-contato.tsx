import type { ReactNode } from "react";
import {
  formatarEndereco,
  linkRedeSocial,
} from "@/lib/barbearia-contato";

type BarbeariaContatoProps = {
  endereco_rua?: string | null;
  endereco_numero?: string | null;
  endereco_bairro?: string | null;
  endereco_cidade?: string | null;
  email?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  tiktok?: string | null;
  youtube?: string | null;
  /** Estilo para texto sobre hero escuro */
  variante?: "clara" | "escura";
  /** Rodapé da página (embaixo). */
  rodape?: boolean;
  /** No celular o rodapé fica fixo na tela (padrão). Falso: rola com a página. */
  fixoNoCelular?: boolean;
};

/** Endereço e redes — só mostra o que estiver preenchido, sem sublinhado. */
export function BarbeariaContato({
  endereco_rua,
  endereco_numero,
  endereco_bairro,
  endereco_cidade,
  email,
  instagram,
  facebook,
  tiktok,
  youtube,
  variante = "clara",
  rodape = false,
  fixoNoCelular = true,
}: BarbeariaContatoProps) {
  const endereco = formatarEndereco({
    rua: endereco_rua,
    numero: endereco_numero,
    bairro: endereco_bairro,
    cidade: endereco_cidade,
  });
  const emailTrim = email?.trim() || null;
  const ig = linkRedeSocial("instagram", instagram);
  const fb = linkRedeSocial("facebook", facebook);
  const tt = linkRedeSocial("tiktok", tiktok);
  const yt = linkRedeSocial("youtube", youtube);

  const temTexto = Boolean(endereco || emailTrim);
  const redes = [
    ig ? { key: "ig", href: ig, label: "Instagram", Icon: InstagramIcon } : null,
    fb ? { key: "fb", href: fb, label: "Facebook", Icon: FacebookIcon } : null,
    tt ? { key: "tt", href: tt, label: "TikTok", Icon: TikTokIcon } : null,
    yt ? { key: "yt", href: yt, label: "YouTube", Icon: YouTubeIcon } : null,
  ].filter(Boolean) as {
    key: string;
    href: string;
    label: string;
    Icon: () => ReactNode;
  }[];

  if (!temTexto && redes.length === 0) return null;

  const texto =
    variante === "escura"
      ? "text-white/75"
      : "text-[var(--ink-soft)]";
  const textoHover =
    variante === "escura"
      ? "hover:text-white"
      : "hover:text-[var(--ink)]";
  const icone =
    variante === "escura"
      ? "border-white/25 bg-white/10 text-white hover:bg-white/20 hover:border-white/40"
      : "border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_80%,transparent)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]";

  const conteudo = (
    <>
      {temTexto ? (
        <div
          className={`flex flex-col items-center justify-center gap-1 text-center text-sm sm:flex-row sm:flex-wrap sm:gap-x-4 sm:gap-y-1 ${texto}`}
        >
          {endereco ? (
            <p className="flex items-start justify-center gap-2 text-center leading-snug">
              <PinIcon className="mt-0.5 shrink-0 opacity-70" />
              <span>{endereco}</span>
            </p>
          ) : null}
          {emailTrim ? (
            <a
              href={`mailto:${emailTrim}`}
              className={`inline-flex items-center justify-center gap-2 no-underline transition ${texto} ${textoHover}`}
            >
              <MailIcon className="shrink-0 opacity-70" />
              <span>{emailTrim}</span>
            </a>
          ) : null}
        </div>
      ) : null}

      {redes.length > 0 ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {redes.map(({ key, href, label, Icon }) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={`inline-flex size-9 items-center justify-center rounded-full border no-underline transition ${icone}`}
            >
              <Icon />
            </a>
          ))}
        </div>
      ) : null}
    </>
  );

  if (rodape) {
    return (
      <footer
        className={
          fixoNoCelular
            ? "pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:left-[var(--painel-nav-w,0px)]"
            : "relative mt-8 lg:pointer-events-none lg:fixed lg:inset-x-0 lg:bottom-0 lg:z-40 lg:left-[var(--painel-nav-w,0px)] lg:mt-0"
        }
      >
        <div
          className="pointer-events-auto border-t border-[var(--line)] px-4 py-3 sm:px-6"
          style={{
            background:
              "color-mix(in srgb, var(--paper-elevated) 72%, transparent)",
            backdropFilter: "blur(8px)",
          }}
        >
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-2 text-center sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
            {conteudo}
          </div>
        </div>
      </footer>
    );
  }

  return (
    <div className="mt-6 flex w-full max-w-md flex-col items-center gap-4">
      {conteudo}
    </div>
  );
}

function PinIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-4 ${className}`}
      aria-hidden
    >
      <path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function MailIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-4 ${className}`}
      aria-hidden
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[1.15rem]"
      aria-hidden
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-[1.15rem]"
      aria-hidden
    >
      <path d="M14 9h3V6h-3c-1.7 0-3 1.3-3 3v2H8v3h3v7h3v-7h3l1-3h-4V9c0-.6.4-1 1-1z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-[1.15rem]"
      aria-hidden
    >
      <path d="M19.6 8.2a5.9 5.9 0 0 1-3.5-1.1v7.3a5.4 5.4 0 1 1-5.4-5.4c.3 0 .6 0 .9.1v2.7a2.7 2.7 0 1 0 1.9 2.6V3h2.7a5.9 5.9 0 0 0 3.4 3.5v1.7z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-[1.15rem]"
      aria-hidden
    >
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12 10 15.2z" />
    </svg>
  );
}
