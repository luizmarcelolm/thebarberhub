"use client";

import { useState } from "react";

type CopyLinkButtonProps = {
  link: string;
  label?: string;
  className?: string;
  disabled?: boolean;
};

export function CopyLinkButton({
  link,
  label = "Copiar link",
  className = "btn-ghost text-xs",
  disabled = false,
}: CopyLinkButtonProps) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    if (disabled) return;
    await navigator.clipboard.writeText(link);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copiar}
      disabled={disabled}
      className={className}
    >
      {copiado ? "Copiado" : label}
    </button>
  );
}
