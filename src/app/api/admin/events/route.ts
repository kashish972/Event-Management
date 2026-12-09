import { getAdminSession } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { Organization } from "@/models/Organization";
import { handleApiError, ok, err } from "@/lib/api";

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) return err("Unauthorized", 401);
    await connectDB();
    const [events, orgs] = await Promise.all([
      Event.find().sort({ createdAt: -1 }).limit(200).lean(),
      Organization.find().select("name email").lean(),
    ]);
    const orgMap = new Map(orgs.map((o: { _id: unknown; name: string; email: string; phone?: string; status?: string; createdAt?: Date }) => [String(o._id), o]));
    return ok({ events: events.map((e: { _id: unknown; name: string; slug: string; status: string; registrationCount?: number; createdAt?: Date; organizationId: unknown }) => ({ id: String(e._id), name: e.name, slug: e.slug, status: e.status, registrationCount: e.registrationCount || 0, createdAt: e.createdAt, organizationName: (orgMap.get(String(e.organizationId)) as {name?:string} | undefined)?.name || "Unknown", organizationEmail: (orgMap.get(String(e.organizationId)) as {email?:string} | undefined)?.email || "" })) });
  } catch (e) { return handleApiError(e); }
}
