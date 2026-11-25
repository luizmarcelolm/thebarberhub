import Link from "next/link";

export default function ContaCriadaPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-16">
      <p className="eyebrow">Pronto</p>
      <h1 className="page-title mt-2">Conta criada</h1>
      <p className="muted mt-4 text-[15px] leading-relaxed">
        O cadastro foi concluído. Como já havia outra pessoa logada neste
        navegador, a sessão dela foi mantida. O novo usuário deve entrar em
        /login com o e-mail e a senha cadastrados.
      </p>
      <Link href="/login" className="btn-primary mt-8 inline-flex w-fit">
        Ir para o login
      </Link>
    </main>
  );
}
