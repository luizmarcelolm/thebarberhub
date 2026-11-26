import { PainelShell } from "@/components/layout/painel-shell";
import { OnboardingPosCadastro } from "@/components/onboarding/onboarding-pos-cadastro";
import { requireUsuario } from "@/lib/auth/require-usuario";
import { createClient } from "@/lib/supabase/server";
import { parseTemaCores, type TemaMarcaId } from "@/lib/temas-marca";

export default async function OnboardingPage() {
  const usuario = await requireUsuario();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let temaMarca: TemaMarcaId | null = null;
  let temaCores = null as ReturnType<typeof parseTemaCores>;

  if (usuario.barbearia_id) {
    const { data } = await supabase
      .from("barbearias")
      .select("tema_marca, tema_cores")
      .eq("id", usuario.barbearia_id)
      .maybeSingle();
    temaMarca = (data?.tema_marca as TemaMarcaId | undefined) ?? "classico";
    temaCores = parseTemaCores(data?.tema_cores);
  }

  return (
    <PainelShell
      userEmail={user?.email ?? ""}
      papel={usuario.papel}
      showBarbeariaNav={false}
      temaMarca={temaMarca}
      temaCores={temaCores}
    >
      <main className="mx-auto flex max-w-lg justify-center px-6 py-10">
        <div className="surface animate-enter w-full p-8">
          <OnboardingPosCadastro papel={usuario.papel} />
        </div>
      </main>
    </PainelShell>
  );
}
