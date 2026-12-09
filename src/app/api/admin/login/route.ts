import { NextRequest } from "next/server";
import { handleApiError, ok, err } from "@/lib/api";
import { isAdminConfigured, signAdminSession, setAdminCookie, verifyAdminCredentials } from "@/lib/admin-auth";
import { z } from "zod";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: NextRequest) {
  try {
    if (!isAdminConfigured()) return err("Admin credentials are not configured", 503);
    const body = schema.parse(await req.json());
    if (!verifyAdminCredentials(body.email, body.password)) return err("Invalid admin credentials", 401);
    const { token, expiresAt } = await signAdminSession(body.email);
    const res = ok({ ok: true });
    setAdminCookie(res, token, expiresAt);
    return res;
  } catch (e) { return handleApiError(e); }
}
