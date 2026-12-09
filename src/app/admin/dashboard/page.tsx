import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { Organization } from "@/models/Organization";
import { Event } from "@/models/Event";
import { Registration } from "@/models/Registration";
import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  await connectDB();
  const [orgs, events, totalRegistrations] = await Promise.all([
    Organization.find().sort({ createdAt: -1 }).lean(),
    Event.find().sort({ createdAt: -1 }).limit(200).lean(),
    Registration.countDocuments({ status: "confirmed" }),
  ]);
  const orgMap = new Map(orgs.map((o) => [String(o._id), o]));
  return (
    <AdminDashboardClient
      adminEmail={admin.email}
      stats={{ organizations: orgs.length, events: events.length, registrations: totalRegistrations }}
      organizations={orgs.map((o) => ({ id: String(o._id), name: o.name, email: o.email, phone: o.phone || "", status: (o.status as "active" | "inactive") || "active", createdAt: String((o as { createdAt?: Date }).createdAt || "") }))}
      events={events.map((e) => ({ id: String(e._id), name: e.name, slug: e.slug, status: (e.status as "draft" | "published" | "cancelled") || "draft", registrationCount: e.registrationCount || 0, organizationName: orgMap.get(String(e.organizationId))?.name || "Unknown", createdAt: String((e as { createdAt?: Date }).createdAt || "") }))}
    />
  );
}
