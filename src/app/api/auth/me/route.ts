import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/auth";
import { Organization } from "@/models/Organization";
import { handleApiError, ok, err } from "@/lib/api";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    await connectDB();
    const org = await Organization.findById(session.orgId).select("name email phone logo description status");
    if (!org) return err("Unauthorized", 401);
    return ok({ organization: { id: String(org._id), name: org.name, email: org.email, phone: org.phone, logo: org.logo, description: org.description, status: org.status } });
  } catch (e) {
    return handleApiError(e);
  }
}
