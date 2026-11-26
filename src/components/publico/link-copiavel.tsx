"use client";

import { CopyLinkButton } from "@/components/convites/copy-link-button";

type LinkCopiavelProps = {
  label: string;
  link: string;
};

export function LinkCopiavel({ label, link }: LinkCopiavelProps) {
  if (!link) return null;

  return (
    <div className="mt-4 rounded-lg border border-[color-mix(in_srgb,var(--line)_50%,transparent)] bg-[color-mix(in_srgb,var(--paper-elevated)_35%,transparent)] p-3 backdrop-blur-sm">
      <p className="text-xs font-medium text-[var(--muted)]">{label}</p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
        <code className="flex-1 break-all text-xs text-[var(--ink)]">{link}</code>
        <CopyLinkButton link={link} />
      </div>
    </div>
  );
}
