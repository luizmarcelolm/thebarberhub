import { Logo } from "@/components/brand/logo";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { validarConvitePorToken } from "@/lib/convites";
import Link from "next/link";

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function ConvitePage({ params }: PageProps) {
  const { token } = await params;
  const resultado = await validarConvitePorToken(token);

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="surface animate-enter w-full max-w-lg p-8 sm:p-10">
        <Logo />

        {resultado.status === "valido" ? (
          <div className="mt-8">
            <OnboardingWizard token={token} papel={resultado.convite.papel} />
          </div>
        ) : null}

        {resultado.status === "expirado" ? (
          <>
            <p className="eyebrow mt-8">Expirado</p>
            <h1 className="page-title mt-2">Link vencido</h1>
            <p className="muted mt-3 text-[15px] leading-relaxed">
              Este convite passou de 24 horas e foi removido. Peça um novo
              link.
            </p>
            <Link href="/login" className="btn-ghost mt-8 inline-flex">
              Ir para o login
            </Link>
          </>
        ) : null}

        {resultado.status === "usado" ? (
          <>
            <p className="eyebrow mt-8">Já usado</p>
            <h1 className="page-title mt-2">Convite utilizado</h1>
            <p className="muted mt-3 text-[15px] leading-relaxed">
              Este link já foi usado e não pode ser reaproveitado.
            </p>
            <Link href="/login" className="btn-ghost mt-8 inline-flex">
              Ir para o login
            </Link>
          </>
        ) : null}

        {resultado.status === "nao_encontrado" ? (
          <>
            <p className="eyebrow mt-8">Inválido</p>
            <h1 className="page-title mt-2">Convite não encontrado</h1>
            <p className="muted mt-3 text-[15px] leading-relaxed">
              Este link não existe ou já foi apagado.
            </p>
            <Link href="/login" className="btn-ghost mt-8 inline-flex">
              Ir para o login
            </Link>
          </>
        ) : null}
      </div>
    </main>
  );
}
