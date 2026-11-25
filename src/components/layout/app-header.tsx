import { Logo } from "@/components/brand/logo";
import { logout } from "@/app/login/actions";

type AppHeaderProps = {
  userName: string;
  papel: string;
};

export function AppHeader({ userName, papel }: AppHeaderProps) {
  return (
    <header className="border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_88%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Logo />
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-[var(--ink)]">{userName}</p>
            <p className="text-xs capitalize text-[var(--muted)]">
              {papel.replace("_", " ")}
            </p>
          </div>
          <form action={logout}>
            <button type="submit" className="btn-ghost">
              Sair
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
