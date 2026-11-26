"use client";

import { useState } from "react";

type CopyLinkButtonProps = {
  link: string;
  label?: string;
  className?: string;
};

export function CopyLinkButton({
  link,
  label = "Copiar link",
  className = "btn-ghost text-xs",
}: CopyLinkButtonProps) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    await navigator.clipboard.writeText(link);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <button type="button" onClick={copiar} className={className}>
      {copiado ? "Copiado" : label}
    </button>
  );
}
