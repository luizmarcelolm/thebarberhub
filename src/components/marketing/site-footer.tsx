import Link from "next/link";

export function SiteFooter() {
  const ano = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-neutral-500">
          © {ano} The Barber Hub. Todos os direitos reservados.
        </p>
        <div className="flex gap-5 text-sm font-medium uppercase tracking-[0.14em] text-neutral-700">
          <Link href="/quem-somos" className="hover:text-black">
            Quem somos
          </Link>
          <Link href="/contato" className="hover:text-black">
            Fale conosco
          </Link>
          <Link href="/login" className="hover:text-black">
            Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
