import { apagarConvite } from "@/app/painel/convites/actions";
import { linkDoConvite, type Convite } from "@/lib/convites";
import { CopyLinkButton } from "./copy-link-button";

type ListaConvitesProps = {
  convites: Convite[];
};

function formatarData(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function ListaConvites({ convites }: ListaConvitesProps) {
  if (convites.length === 0) {
    return (
      <p className="muted text-sm">Nenhum convite ativo no momento.</p>
    );
  }

  return (
    <ul className="space-y-3">
      {convites.map((convite) => {
        const link = linkDoConvite(convite.token);
        return (
          <li
            key={convite.id}
            className="rounded-lg border border-[var(--line)] bg-[var(--paper-elevated)] p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium capitalize">
                  {convite.papel}
                  {convite.papel === "funcionario" && convite.pode_ver_todos
                    ? " · ver todos"
                    : ""}
                </p>
                <p className="muted text-xs">
                  Expira em {formatarData(convite.expira_em)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <CopyLinkButton link={link} />
                <form action={apagarConvite.bind(null, convite.id)}>
                  <button type="submit" className="btn-ghost text-xs">
                    Apagar
                  </button>
                </form>
              </div>
            </div>
            <code className="mt-2 block break-all text-[11px] text-[var(--muted)]">
              {link}
            </code>
          </li>
        );
      })}
    </ul>
  );
}
