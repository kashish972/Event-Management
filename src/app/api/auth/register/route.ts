import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Organization } from "@/models/Organization";
import { registerSchema } from "@/lib/validations/auth";
import { hashPassword, signSession, setSessionCookie } from "@/lib/auth";
import { handleApiError, ok, err } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = registerSchema.parse(body);
    await connectDB();

    const existing = await Organization.findOne({ email: input.email.toLowerCase() });
    if (existing) return err("An organization with this email already exists", 409);

    const passwordHash = await hashPassword(input.password);
    const org = await Organization.create({
      name: input.name,
      email: input.email.toLowerCase(),
      phone: input.phone,
      passwordHash,
      description: input.description || "",
      logo: input.logo || "",
      status: "active",
    });

    const { token, expiresAt } = await signSession({ orgId: String(org._id), email: org.email, name: org.name });
    const res = ok({ organization: { id: String(org._id), name: org.name, email: org.email, phone: org.phone, logo: org.logo, description: org.description } }, 201);
    setSessionCookie(res, token, expiresAt);
    return res;
  } catch (e) {
    return handleApiError(e);
  }
}
