import type { TemaMarca } from "@/lib/temas-marca";

type TemaMarcaCardProps = {
  tema: TemaMarca;
  ativo: boolean;
  onSelect: () => void;
  compact?: boolean;
  /** Versão pequena para a grade 3x3 da página Tema. */
  grade?: boolean;
};

export function TemaMarcaCard({
  tema,
  ativo,
  onSelect,
  compact = false,
  grade = false,
}: TemaMarcaCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={ativo}
      className={`relative w-full overflow-hidden border-2 text-left transition ${
        grade ? "rounded-xl" : "rounded-2xl"
      } ${
        ativo
          ? "border-[var(--accent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
          : "border-[var(--line)] hover:border-[var(--ink-soft)]"
      }`}
    >
      {ativo ? (
        <span
          className={`absolute z-10 inline-flex items-center justify-center rounded-full text-[var(--on-accent)] shadow ${
            grade ? "right-1 top-1 size-5" : "right-2 top-2 size-7"
          }`}
          style={{ background: "var(--accent)" }}
          aria-hidden
        >
          <CheckIcon />
        </span>
      ) : null}

      <div
        className={`relative ${
          grade
            ? "h-14 px-2 pb-2 pt-2 sm:h-[4.5rem]"
            : `px-3 pb-3 pt-3 ${compact ? "h-28" : "h-24"}`
        }`}
        style={{ background: tema.vars.paper }}
      >
        <div
          className={`absolute inset-x-0 top-0 opacity-90 ${grade ? "h-6" : "h-10"}`}
          style={{
            background: `linear-gradient(90deg, ${tema.vars.ink} 0%, ${tema.vars.accentDeep} 55%, ${tema.vars.accent} 100%)`,
          }}
        />
        <div
          className={`relative rounded-lg border shadow-sm ${
            grade ? "mt-3 p-1 sm:mt-4 sm:p-1.5" : "mt-7 p-2"
          }`}
          style={{
            background: tema.vars.paperElevated,
            borderColor: tema.vars.line,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`block rounded-full ${grade ? "h-1.5 w-8 sm:w-10" : "h-2 w-16"}`}
              style={{ background: tema.vars.ink }}
            />
            <span
              className={`block rounded-md ${grade ? "h-3 w-5 sm:h-4 sm:w-7" : "h-5 w-10"}`}
              style={{ background: tema.vars.accent }}
            />
          </div>
          <span
            className={`block rounded-full ${grade ? "mt-1 h-1 w-12 sm:w-16" : "mt-2 h-1.5 w-24"}`}
            style={{ background: tema.vars.muted, opacity: 0.55 }}
          />
        </div>
      </div>
      <div
        className={`border-t ${grade ? "px-2 py-1.5" : "px-3 py-2.5"}`}
        style={{
          background: ativo
            ? `color-mix(in srgb, ${tema.vars.accent} 16%, ${tema.vars.paperElevated})`
            : tema.vars.paperElevated,
          borderColor: tema.vars.line,
        }}
      >
        <p
          className={`font-semibold ${
            grade ? "truncate text-xs sm:text-sm" : "text-sm"
          }`}
          style={{ color: tema.vars.ink }}
        >
          {tema.nome}
          {ativo && !grade ? (
            <span className="ml-2 text-[11px] font-medium opacity-70">
              Selecionado
            </span>
          ) : null}
        </p>
        <p
          className={`text-xs ${grade ? "hidden truncate sm:block" : ""}`}
          style={{ color: tema.vars.muted }}
        >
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
