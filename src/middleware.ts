import { NextResponse, type NextRequest } from "next/server";

// الصفحات اللي محتاجة تسجيل دخول
const PROTECTED_PREFIXES = [
  "/projects/new",
  "/balance",
  "/dashboard",
  "/messages",
  "/notifications",
  "/settings",
];
// صفحات بمسار ديناميكي: /projects/[id]/proposals و /projects/[id]/delivery
const PROTECTED_PROJECT_PAGES = /^\/projects\/[^/]+\/(proposals|delivery)(\/|$)/;

const SESSION_COOKIE = process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "mahama_session";

function needsAuth(pathname: string): boolean {
  if (PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return true;
  return PROTECTED_PROJECT_PAGES.test(pathname);
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (!needsAuth(pathname)) return NextResponse.next();

  if (!req.cookies.get(SESSION_COOKIE)) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/projects/new",
    "/balance",
    "/dashboard/:path*",
    "/messages",
    "/notifications",
    "/settings/:path*",
    "/settings",
    "/projects/:id/proposals",
    "/projects/:id/delivery",
  ],
};
