import { NextResponse, type NextRequest } from "next/server";

const protectedPrefixes = ["/account", "/admin", "/checkout", "/library", "/orders", "/seller"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const needsSession = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));
  if (!needsSession) return NextResponse.next();

  const hasSession = Boolean(request.cookies.get("aether_session")?.value);
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"]
};
