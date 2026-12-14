import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const PUBLIC_ROUTES = ["/sign-in"];

function isPublicRoute(pathname: string) {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

/**
 * Comprobación optimista: solo mira si existe la cookie de sesión para evitar
 * golpear la base de datos en cada petición. La validación real se hace en
 * `lib/session.ts` (layout del panel, páginas y server actions).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSessionCookie = Boolean(getSessionCookie(request));
  const isPublic = isPublicRoute(pathname);

  if (!hasSessionCookie && !isPublic) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  // Las rutas públicas se dejan pasar siempre: la página de login valida la
  // sesión contra la BD y redirige al panel si es válida. Redirigir aquí solo
  // por la cookie provoca un bucle si la cookie está caducada o es inválida.
  return NextResponse.next();
}

export const config = {
  // Excluye la API de auth, los assets de Next y archivos estáticos.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
