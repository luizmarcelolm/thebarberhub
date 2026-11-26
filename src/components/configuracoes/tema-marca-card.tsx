import type { TemaMarca } from "@/lib/temas-marca";

type TemaMarcaCardProps = {
  tema: TemaMarca;
  ativo: boolean;
  onSelect: () => void;
  compact?: boolean;
};

export function TemaMarcaCard({
  tema,
  ativo,
  onSelect,
  compact = false,
}: TemaMarcaCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={ativo}
      className={`relative w-full overflow-hidden rounded-2xl border-2 text-left transition ${
        ativo
          ? "border-[var(--accent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
          : "border-[var(--line)] hover:border-[var(--ink-soft)]"
      }`}
    >
      {ativo ? (
        <span
          className="absolute right-2 top-2 z-10 inline-flex size-7 items-center justify-center rounded-full text-[var(--on-accent)] shadow"
          style={{ background: "var(--accent)" }}
          aria-hidden
        >
          <CheckIcon />
        </span>
      ) : null}

      <div
        className={`relative px-3 pb-3 pt-3 ${compact ? "h-28" : "h-24"}`}
        style={{ background: tema.vars.paper }}
      >
        <div
          className="absolute inset-x-0 top-0 h-10 opacity-90"
          style={{
            background: `linear-gradient(90deg, ${tema.vars.ink} 0%, ${tema.vars.accentDeep} 55%, ${tema.vars.accent} 100%)`,
          }}
        />
        <div
          className="relative mt-7 rounded-lg border p-2 shadow-sm"
          style={{
            background: tema.vars.paperElevated,
            borderColor: tema.vars.line,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="block h-2 w-16 rounded-full"
              style={{ background: tema.vars.ink }}
            />
            <span
              className="block h-5 w-10 rounded-md"
              style={{ background: tema.vars.accent }}
            />
          </div>
          <span
            className="mt-2 block h-1.5 w-24 rounded-full"
            style={{ background: tema.vars.muted, opacity: 0.55 }}
          />
        </div>
      </div>
      <div
        className="border-t px-3 py-2.5"
        style={{
          background: ativo
            ? `color-mix(in srgb, ${tema.vars.accent} 16%, ${tema.vars.paperElevated})`
            : tema.vars.paperElevated,
          borderColor: tema.vars.line,
        }}
      >
        <p className="text-sm font-semibold" style={{ color: tema.vars.ink }}>
          {tema.nome}
          {ativo ? (
            <span className="ml-2 text-[11px] font-medium opacity-70">
              Selecionado
            </span>
          ) : null}
        </p>
        <p className="text-xs" style={{ color: tema.vars.muted }}>
          {tema.descricao}
        </p>
      </div>
    </button>
  );
}

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
