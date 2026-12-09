import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Organization } from "@/models/Organization";
import { loginSchema } from "@/lib/validations/auth";
import { verifyPassword, signSession, setSessionCookie } from "@/lib/auth";
import { handleApiError, ok, err } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = loginSchema.parse(body);
    await connectDB();

    const org = await Organization.findOne({ email: input.email.toLowerCase() });
    if (!org) return err("Invalid email or password", 401);
    if (org.status !== "active") return err("This organization account is inactive", 403);

    const valid = await verifyPassword(input.password, org.passwordHash);
    if (!valid) return err("Invalid email or password", 401);

    const { token, expiresAt } = await signSession({ orgId: String(org._id), email: org.email, name: org.name });
    const res = ok({ organization: { id: String(org._id), name: org.name, email: org.email, phone: org.phone, logo: org.logo, description: org.description } });
    setSessionCookie(res, token, expiresAt);
    return res;
  } catch (e) {
    return handleApiError(e);
  }
}
