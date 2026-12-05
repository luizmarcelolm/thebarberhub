import { TemaForm } from "@/components/configuracoes/tema-form";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { FUNDO_SUPER_ADMIN } from "@/lib/fundos-painel";
import {
  TEMA_PLATAFORMA_COOKIE,
  parseTemaPlataforma,
} from "@/lib/tema-plataforma";
import {
  atualizarFundoPlataforma,
  atualizarTemaPlataforma,
} from "@/app/painel/tema-plataforma-actions";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/** Super admin: tema, cores e fundo do painel da plataforma. */
export default async function AparenciaPage() {
  const usuario = await requireUsuario();
  if (usuario.papel !== "super_admin") redirect("/painel/home");

  const jar = await cookies();
  const tema = parseTemaPlataforma(jar.get(TEMA_PLATAFORMA_COOKIE)?.value);

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="painel-moldura animate-enter px-5 py-8 sm:px-8 sm:py-10">
        <div className="text-center">
          <p className="eyebrow">Plataforma</p>
          <h1 className="page-title mt-2">Tema</h1>
          <p className="muted mt-2 text-sm">
            Vale só para o seu painel, neste aparelho.
          </p>
        </div>

        <div className="mt-8">
          <TemaForm
            temaAtual={tema.tema_marca}
            coresAtuais={tema.tema_cores}
            fundoAtual={tema.fundo}
            acaoTema={atualizarTemaPlataforma}
            acaoFundo={atualizarFundoPlataforma}
            fundoPadrao={FUNDO_SUPER_ADMIN}
          />
        </div>
      </div>
    </main>
  );
}
