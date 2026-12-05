import Link from "next/link";
import { CopyLinkButton } from "@/components/convites/copy-link-button";
import { AcoesFuncionarioAdmin } from "@/components/equipe/acoes-funcionario-admin";
import { GerenciarFuncionario } from "@/components/equipe/gerenciar-funcionario";
import { MembroCard } from "@/components/equipe/membro-card";
import { linkPublicoMembro } from "@/lib/app-url";
import {
  podeGerirBarbearia,
  requireBarbeariaAtiva,
} from "@/lib/auth/barbearia-contexto";
import { requirePagamentoAtivo } from "@/lib/auth/require-pagamento-ativo";
import { requireUsuario } from "@/lib/auth/require-usuario";
import {
  listarEquipe,
  listarFuncionariosBarbearia,
} from "@/lib/equipe";
import { createClient } from "@/lib/supabase/server";
import type { Usuario } from "@/lib/types";

const btnAcao =
  "inline-flex h-9 min-w-[5.5rem] flex-1 basis-[30%] items-center justify-center whitespace-nowrap rounded-lg border border-[var(--line)] bg-[var(--paper)] px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink)] transition hover:border-[var(--accent)]";

export default async function EquipePage() {
  const usuario = await requireUsuario();
  const barbeariaId = await requireBarbeariaAtiva(usuario);

  await requirePagamentoAtivo(usuario);

  const isAdmin = podeGerirBarbearia(usuario);
  const supabase = await createClient();
  const [membros, funcionarios, barbeariaRes] = await Promise.all([
    listarEquipe(barbeariaId),
    isAdmin ? listarFuncionariosBarbearia(barbeariaId) : Promise.resolve([]),
    supabase
      .from("barbearias")
      .select("slug")
      .eq("id", barbeariaId)
      .maybeSingle(),
  ]);

  const barbeariaSlug = barbeariaRes.data?.slug ?? "";

  if (isAdmin) {
    return (
      <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
        <section className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            Equipe
          </h1>
          <p className="muted mt-2 max-w-2xl text-sm">
            Gerencie dados e permissões. Agenda dos funcionários é só
            visualização. Pausar tira da equipe e bloqueia o acesso; Excluir
            remove a conta.
          </p>

          {funcionarios.length === 0 ? (
            <p className="muted mt-6 text-sm">
              Nenhum funcionário cadastrado ainda. Gere um convite em Gerar
              link.
            </p>
          ) : (
            <ul className="mt-6 divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {funcionarios.map((f) => (
                <FuncionarioLinha
                  key={f.id}
                  funcionario={f}
                  barbeariaSlug={barbeariaSlug}
                  mostrarGerenciar
                  mostrarLinkPublico
                />
              ))}
            </ul>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          Equipe
        </h1>

        {membros.length === 0 ? (
          <p className="muted mt-6 max-w-sm text-sm">
            Ninguém aparece na equipe ainda.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {membros.map((membro) => (
              <MembroCard
                key={membro.id}
                membro={membro}
                barbeariaSlug={barbeariaSlug}
                mostrarAgenda={membro.id === usuario.id}
                mostrarLinkPublico={
                  usuario.pode_ver_todos || membro.id === usuario.id
                }
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function FuncionarioLinha({
  funcionario,
  barbeariaSlug,
  mostrarGerenciar,
  mostrarLinkPublico,
}: {
  funcionario: Usuario;
  barbeariaSlug: string;
  mostrarGerenciar?: boolean;
  mostrarLinkPublico?: boolean;
}) {
  const urlPublica =
    mostrarLinkPublico && barbeariaSlug && funcionario.slug
      ? linkPublicoMembro(barbeariaSlug, funcionario.slug)
      : "";
  const agendaHref = `/painel/agenda?membro=${funcionario.id}`;

  return (
    <li className="flex flex-col gap-4 py-4">
      <div className="flex min-w-0 items-start gap-3">
        {funcionario.foto_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={funcionario.foto_url}
            alt=""
            className="size-12 shrink-0 rounded-xl object-cover ring-1 ring-[var(--line)]"
          />
        ) : (
          <div
            className="flex size-12 shrink-0 items-center justify-center rounded-xl font-display text-lg font-semibold text-[var(--on-accent)]"
            style={{ background: "var(--accent)" }}
          >
            {funcionario.nome.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate font-medium text-[var(--ink)]">
              {funcionario.nome}
            </p>
            <span
              className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                funcionario.pausado
                  ? "bg-amber-400/15 text-amber-300"
                  : "bg-emerald-500/15 text-emerald-400"
              }`}
            >
              {funcionario.pausado ? "Pausado" : "Ativo"}
            </span>
          </div>
          <p className="mt-0.5 truncate text-sm text-[var(--muted)]">
            {funcionario.telefone || "Sem telefone"}
            {funcionario.idade != null ? ` · ${funcionario.idade} anos` : ""}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Badge
              on={funcionario.pode_ver_todos}
              labelOn="Vê toda a equipe"
              labelOff="Só a própria ficha"
            />
            <Badge
              on={funcionario.aparece_na_equipe && !funcionario.pausado}
              labelOn="Na equipe pública"
              labelOff="Oculto na equipe"
            />
          </div>
        </div>
      </div>

      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        {mostrarGerenciar ? (
          <GerenciarFuncionario
            funcionario={funcionario}
            className={btnAcao}
          />
        ) : null}
        <Link href={agendaHref} className={btnAcao}>
          Agenda
        </Link>
        {mostrarLinkPublico ? (
          <CopyLinkButton
            link={urlPublica}
            label="Link"
            disabled={funcionario.pausado || !urlPublica}
            className={`${btnAcao} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--line)]`}
          />
        ) : null}
        {mostrarGerenciar ? (
          <AcoesFuncionarioAdmin
            funcionario={funcionario}
            className={btnAcao}
          />
        ) : null}
      </div>
    </li>
  );
}

/** Mostra só o estado atual do funcionário, em cinza. */
function Badge({
  on,
  labelOn,
  labelOff,
}: {
  on: boolean;
  labelOn: string;
  labelOff: string;
}) {
  return (
    <span className="inline-flex rounded-full bg-[color-mix(in_srgb,var(--line)_55%,transparent)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
      {on ? labelOn : labelOff}
    </span>
  );
}
