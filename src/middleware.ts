import { isSessaoInvalida } from "@/lib/auth/auth-errors";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function limparCookiesAuth(response: NextResponse, request: NextRequest) {
  for (const { name } of request.cookies.getAll()) {
    if (name.includes("sb-") || name.includes("auth-token")) {
      response.cookies.set(name, "", { maxAge: 0, path: "/" });
    }
  }
}

function temCookieDeSessao(request: NextRequest) {
  return request.cookies
    .getAll()
    .some((c) => c.name.includes("auth-token") || c.name.startsWith("sb-"));
}

export async function middleware(request: NextRequest) {
  const ehHome = request.nextUrl.pathname === "/";

  // Visitante sem sessão: a Home é estática, não há nada a verificar.
  if (ehHome && !temCookieDeSessao(request)) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const { data, error } = await supabase.auth.getUser();

  if (error && isSessaoInvalida(error)) {
    limparCookiesAuth(supabaseResponse, request);
    // Na Home, sessão velha só é limpa; o visitante continua vendo o site.
    if (ehHome) return supabaseResponse;
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    const redirectResponse = NextResponse.redirect(url);
    limparCookiesAuth(redirectResponse, request);
    return redirectResponse;
  }

  const user = data.user;
  const path = request.nextUrl.pathname;

  if (ehHome) {
    if (!user) return supabaseResponse;
    // Logado: /painel decide o destino pelo perfil (e bloqueio por plano).
    const url = request.nextUrl.clone();
    url.pathname = "/painel";
    const redirecionar = NextResponse.redirect(url);
    supabaseResponse.cookies
      .getAll()
      .forEach((c) => redirecionar.cookies.set(c));
    return redirecionar;
  }
  const isPainel = path.startsWith("/painel");
  const isOnboarding = path.startsWith("/onboarding");

  if ((isPainel || isOnboarding) && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/", "/painel/:path*", "/onboarding"],
};
