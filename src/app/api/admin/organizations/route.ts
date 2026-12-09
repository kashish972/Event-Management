import { getAdminSession } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { Organization } from "@/models/Organization";
import { Event } from "@/models/Event";
import { Registration } from "@/models/Registration";
import { handleApiError, ok, err } from "@/lib/api";

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) return err("Unauthorized", 401);
    await connectDB();
    const [orgs, eventCounts, regCounts] = await Promise.all([
      Organization.find().sort({ createdAt: -1 }).lean(),
      Event.aggregate([{ $group: { _id: "$organizationId", count: { $sum: 1 } } }]),
      Registration.aggregate([{ $match: { status: "confirmed" } }, { $group: { _id: "$organizationId", count: { $sum: 1 } } }]),
    ]);
    const eMap = new Map(eventCounts.map((x: { _id: unknown; count: number }) => [String(x._id), x.count]));
    const rMap = new Map(regCounts.map((x: { _id: unknown; count: number }) => [String(x._id), x.count]));
    return ok({ organizations: orgs.map((o: { _id: unknown; name: string; email: string; phone?: string; status?: string; createdAt?: Date }) => ({ id: String(o._id), name: o.name, email: o.email, phone: o.phone, status: o.status, createdAt: o.createdAt, eventsCount: eMap.get(String(o._id)) || 0, registrationsCount: rMap.get(String(o._id)) || 0 })) });
  } catch (e) { return handleApiError(e); }
}
