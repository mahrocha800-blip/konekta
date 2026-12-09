import { updateSession } from "@/lib/supabase/middleware";
import { NextResponse, type NextRequest } from "next/server";

// Next.js 16: "middleware" foi renomeado para "proxy".
// Renova a sessão do Supabase a cada request e faz os redirecionamentos
// de autenticação AQUI (antes de renderizar): redirect() dentro de uma
// página com shell estático não consegue trocar o status da resposta.
// Rotas protegidas sem sessão -> /login.
// Páginas de auth com sessão -> /.
const PROTECTED_ROUTES = ["/perfil/editar"];
const AUTH_ROUTES = ["/login", "/cadastro"];

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const pathname = request.nextUrl.pathname;

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  let redirectTo: string | null = null;
  if (!user && isProtected) redirectTo = "/login";
  if (user && AUTH_ROUTES.includes(pathname)) redirectTo = "/";

  if (redirectTo) {
    const redirectResponse = NextResponse.redirect(
      new URL(redirectTo, request.url)
    );
    // Preserva os cookies da sessão renovada pelo updateSession.
    response.headers.getSetCookie().forEach((cookie) => {
      redirectResponse.headers.append("set-cookie", cookie);
    });
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
