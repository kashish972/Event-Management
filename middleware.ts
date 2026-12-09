import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE = "evently_session";
const ADMIN_COOKIE = "evently_admin_session";

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;
  return new TextEncoder().encode(secret);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isDashboard = pathname.startsWith("/dashboard");
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isAdminDashboard = pathname.startsWith("/admin/dashboard");
  const isAdminLogin = pathname === "/admin/login";

  const token = req.cookies.get(COOKIE)?.value;
  const adminToken = req.cookies.get(ADMIN_COOKIE)?.value;
  let authed = false;
  let adminAuthed = false;
  const secret = getSecret();
  if (token && secret) {
    try { await jwtVerify(token, secret); authed = true; } catch { authed = false; }
  }
  if (adminToken && secret) {
    try {
      const { payload } = await jwtVerify(adminToken, secret);
      adminAuthed = payload.role === "admin";
    } catch { adminAuthed = false; }
  }

  if (isDashboard && !authed) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (isAuthPage && authed) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }
  if (isAdminDashboard && !adminAuthed) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }
  if (isAdminLogin && adminAuthed) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/dashboard";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register", "/admin/:path*"],
};
