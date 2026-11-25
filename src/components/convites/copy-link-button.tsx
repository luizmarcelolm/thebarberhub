"use client";

import { useState } from "react";

type CopyLinkButtonProps = {
  link: string;
};

export function CopyLinkButton({ link }: CopyLinkButtonProps) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    await navigator.clipboard.writeText(link);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <button type="button" onClick={copiar} className="btn-ghost text-xs">
      {copiado ? "Copiado" : "Copiar"}
    </button>
  );
}
