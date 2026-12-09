"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

type Org = { id: string; name: string; email: string; phone: string; status: "active"|"inactive"; createdAt: string };
type Ev = { id: string; name: string; slug: string; status: "draft"|"published"|"cancelled"; registrationCount: number; organizationName: string; createdAt: string };

export function AdminDashboardClient({ adminEmail, stats, organizations: initialOrgs, events: initialEvents }: { adminEmail: string; stats: { organizations: number; events: number; registrations: number }; organizations: Org[]; events: Ev[] }) {
  const router = useRouter();
  const [orgs, setOrgs] = useState(initialOrgs);
  const [events, setEvents] = useState(initialEvents);

  async function setOrgStatus(id: string, status: "active"|"inactive") {
    const res = await fetch(`/api/admin/organizations/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error || "Failed"); return; }
    setOrgs((p) => p.map((o) => o.id === id ? { ...o, status } : o));
    toast.success("Organization updated");
  }
  async function setEventStatus(id: string, status: "draft"|"published"|"cancelled") {
    const res = await fetch(`/api/admin/events/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error || "Failed"); return; }
    setEvents((p) => p.map((e) => e.id === id ? { ...e, status } : e));
    toast.success("Event updated");
  }
  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div><h1 className="text-xl font-semibold text-slate-900">Platform admin</h1><p className="text-sm text-slate-500">{adminEmail}</p></div>
          <Button variant="outline" onClick={logout}>Sign out</Button>
        </div>
      </div>
      <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {[["Organizations", stats.organizations],["Events", stats.events],["Registrations", stats.registrations]].map(([l,v]) => (
            <Card key={String(l)}><CardContent className="p-5"><p className="text-sm text-slate-500">{l}</p><p className="mt-2 text-3xl font-semibold text-slate-900">{v}</p></CardContent></Card>
          ))}
        </div>

        <Card>
          <CardHeader><CardTitle>Organizations</CardTitle><CardDescription>Activate/deactivate organizations.</CardDescription></CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-y border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500"><th className="px-6 py-3">Name</th><th className="px-6 py-3">Email</th><th className="px-6 py-3">Status</th><th className="px-6 py-3">Created</th><th className="px-6 py-3 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {orgs.map((o) => (
                  <tr key={o.id}><td className="px-6 py-4 font-medium text-slate-900">{o.name}</td><td className="px-6 py-4 text-slate-600">{o.email}</td><td className="px-6 py-4"><Badge tone={o.status === "active" ? "green" : "red"}>{o.status}</Badge></td><td className="px-6 py-4 text-slate-600">{formatDate(o.createdAt)}</td><td className="px-6 py-4 text-right"><Button variant="outline" size="sm" onClick={() => setOrgStatus(o.id, o.status === "active" ? "inactive" : "active")}>{o.status === "active" ? "Deactivate" : "Activate"}</Button></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Events</CardTitle><CardDescription>Review and take down events.</CardDescription></CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-y border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500"><th className="px-6 py-3">Event</th><th className="px-6 py-3">Organization</th><th className="px-6 py-3">Status</th><th className="px-6 py-3">Regs</th><th className="px-6 py-3 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((e) => (
                  <tr key={e.id}><td className="px-6 py-4"><p className="font-medium text-slate-900">{e.name}</p><p className="text-xs text-slate-500">/{e.slug}</p></td><td className="px-6 py-4 text-slate-600">{e.organizationName}</td><td className="px-6 py-4"><Badge tone={e.status === "published" ? "green" : e.status === "cancelled" ? "red" : "amber"}>{e.status}</Badge></td><td className="px-6 py-4 text-slate-600">{e.registrationCount}</td><td className="px-6 py-4 text-right">{e.status !== "cancelled" ? <Button variant="outline" size="sm" onClick={() => setEventStatus(e.id, "cancelled")}>Take down</Button> : <Button variant="outline" size="sm" onClick={() => setEventStatus(e.id, "draft")}>Restore draft</Button>}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
