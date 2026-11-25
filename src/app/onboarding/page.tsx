import { PainelShell } from "@/components/layout/painel-shell";
import { OnboardingPosCadastro } from "@/components/onboarding/onboarding-pos-cadastro";
import { requireUsuario } from "@/lib/auth/require-usuario";

export default async function OnboardingPage() {
  const usuario = await requireUsuario();

  return (
    <PainelShell
      userName={usuario.nome}
      papel={usuario.papel}
      tema={usuario.tema}
      showBarbeariaNav={false}
    >
      <main className="mx-auto flex max-w-lg justify-center px-6 py-10">
        <div className="surface animate-enter w-full p-8">
          <OnboardingPosCadastro papel={usuario.papel} />
        </div>
      </main>
    </PainelShell>
  );
}
