import { requireAuthPage } from "@/lib/require-auth";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { connectDB } from "@/lib/mongodb";
import { Organization } from "@/models/Organization";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAuthPage();
  await connectDB();
  const org = await Organization.findById(session.orgId).select("name email").lean();
  return (
    <DashboardShell orgName={org?.name || session.name} orgEmail={org?.email || session.email}>
      {children}
    </DashboardShell>
  );
}
