import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const COOKIE = "evently_admin_session";
function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(secret);
}
export async function signAdminSession(email: string) {
  const exp = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const token = await new SignJWT({ role: "admin", email })
    .setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(exp).setSubject("admin").sign(getSecret());
  return { token, expiresAt: exp };
}
export async function getAdminSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (payload.role !== "admin") return null;
    return { email: String(payload.email || "admin") };
  } catch { return null; }
}
export function setAdminCookie(res: NextResponse, token: string, expiresAt: Date) {
  res.cookies.set({ name: COOKIE, value: token, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: expiresAt });
}
export function clearAdminCookie(res: NextResponse) {
  res.cookies.set({ name: COOKIE, value: "", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
}
export function isAdminConfigured() {
  return !!(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
}
export function verifyAdminCredentials(email: string, password: string) {
  const e = process.env.ADMIN_EMAIL || "";
  const p = process.env.ADMIN_PASSWORD || "";
  return !!e && !!p && email.toLowerCase() === e.toLowerCase() && password === p;
}
