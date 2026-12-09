import { requireAuthPage } from "@/lib/require-auth";
import { connectDB } from "@/lib/mongodb";
import { Organization } from "@/models/Organization";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await requireAuthPage();
  await connectDB();
  const org = await Organization.findById(session.orgId).lean();
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Organization profile and account details.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Organization profile</CardTitle>
          <CardDescription>Your organization information used across the workspace.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label>Name</Label><Input value={org?.name || ""} readOnly /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input value={org?.email || ""} readOnly /></div>
            <div className="space-y-1.5"><Label>Phone</Label><Input value={org?.phone || ""} readOnly /></div>
            <div className="space-y-1.5"><Label>Status</Label><Input value={org?.status || "active"} readOnly /></div>
          </div>
          <div className="space-y-1.5"><Label>Description</Label><Input value={org?.description || "—"} readOnly /></div>
          <p className="text-xs text-slate-500">Profile editing can be extended; core auth and organization isolation are implemented.</p>
        </CardContent>
      </Card>
    </div>
  );
}
