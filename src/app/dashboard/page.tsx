import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { requireAuthPage } from "@/lib/require-auth";
import { Event } from "@/models/Event";
import { Registration } from "@/models/Registration";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, Users, Radio, FileEdit, Plus, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { OverviewChart } from "@/components/dashboard/overview-chart";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireAuthPage();
  await connectDB();
  const orgId = session.orgId;

  const [totalEvents, activeEvents, draftEvents, totalRegistrations, recentEvents, recentRegs] = await Promise.all([
    Event.countDocuments({ organizationId: orgId }),
    Event.countDocuments({ organizationId: orgId, status: "published" }),
    Event.countDocuments({ organizationId: orgId, status: "draft" }),
    Registration.countDocuments({ organizationId: orgId, status: "confirmed" }),
    Event.find({ organizationId: orgId }).sort({ createdAt: -1 }).limit(8).lean(),
    Registration.find({ organizationId: orgId }).sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  // map event names for recent regs
  const eventIds = [...new Set(recentRegs.map((r) => String(r.eventId)))];
  const eventsForRegs = eventIds.length ? await Event.find({ _id: { $in: eventIds }, organizationId: orgId }).select("name").lean() : [];
  const eventNameMap = new Map(eventsForRegs.map((e) => [String(e._id), e.name]));
  const chartData = [...recentEvents].reverse().slice(-6).map((e) => ({ name: e.name.length > 14 ? e.name.slice(0, 14) + "…" : e.name, registrations: e.registrationCount || 0 }));

  const now = new Date().toISOString().slice(0, 10);
  const upcoming = recentEvents.filter((e) => (e.startDate || "") >= now).slice(0, 3);
  const past = recentEvents.filter((e) => (e.startDate || "") < now && e.startDate).slice(0, 3);

  const stats = [
    { label: "Total events", value: totalEvents, icon: CalendarDays, color: "text-slate-700", bg: "bg-slate-100" },
    { label: "Active events", value: activeEvents, icon: Radio, color: "text-emerald-700", bg: "bg-emerald-50" },
    { label: "Draft events", value: draftEvents, icon: FileEdit, color: "text-amber-700", bg: "bg-amber-50" },
    { label: "Total registrations", value: totalRegistrations, icon: Users, color: "text-sky-700", bg: "bg-sky-50" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Overview</h1>
          <p className="mt-1 text-sm text-slate-500">Welcome back. Here&apos;s what&apos;s happening with your events.</p>
        </div>
        <Link href="/dashboard/events/new"><Button><Plus className="h-4 w-4" />Create event</Button></Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">{s.label}</p>
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${s.bg} ${s.color}`}><Icon className="h-4 w-4" /></div>
                </div>
                <p className="mt-4 text-3xl font-semibold text-slate-900">{s.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Registrations by event</h2>
          <p className="text-sm text-slate-500">A quick view of signup volume across recent events.</p>
        </div>
        <CardContent className="p-6"><OverviewChart data={chartData} /></CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent events</h2>
              <p className="text-sm text-slate-500">Your latest created events.</p>
            </div>
            <Link href="/dashboard/events" className="text-sm font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentEvents.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-slate-500">No events yet. Create your first event to get started.</div>
            ) : recentEvents.map((e) => (
              <Link key={String(e._id)} href={`/dashboard/events/${String(e._id)}`} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50/70">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{e.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{formatDate(e.startDate) || "Date TBD"} · {e.eventType === "online" ? "Online" : (e.venue || "Offline")}</p>
                </div>
                <div className="ml-4 flex items-center gap-3">
                  <span className="text-xs text-slate-500">{e.registrationCount || 0} regs</span>
                  <Badge tone={e.status === "published" ? "green" : e.status === "cancelled" ? "red" : "amber"}>{e.status}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent registrations</h2>
              <p className="text-sm text-slate-500">Latest participants across your events.</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {recentRegs.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-slate-500">No registrations yet. Share a published event to start collecting signups.</div>
            ) : recentRegs.map((r) => (
              <div key={String(r._id)} className="flex items-center justify-between px-6 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{r.participantName || r.participantEmail || "Participant"}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{eventNameMap.get(String(r.eventId)) || "Event"} · {r.registrationId}</p>
                </div>
                <span className="ml-4 text-xs text-slate-400">{formatDate((r as { createdAt?: Date }).createdAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <div className="border-b border-slate-100 px-6 py-4"><h2 className="text-base font-semibold text-slate-900">Upcoming events</h2></div>
          <div className="divide-y divide-slate-100">
            {upcoming.length === 0 ? <div className="px-6 py-8 text-sm text-slate-500">No upcoming events.</div> : upcoming.map((e) => (
              <div key={String(e._id)} className="px-6 py-3 flex items-center justify-between">
                <div><p className="text-sm font-medium text-slate-900">{e.name}</p><p className="text-xs text-slate-500">{formatDate(e.startDate)}</p></div>
                <Badge tone={e.status === "published" ? "green" : "amber"}>{e.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <div className="border-b border-slate-100 px-6 py-4"><h2 className="text-base font-semibold text-slate-900">Past events</h2></div>
          <div className="divide-y divide-slate-100">
            {past.length === 0 ? <div className="px-6 py-8 text-sm text-slate-500">No past events.</div> : past.map((e) => (
              <div key={String(e._id)} className="px-6 py-3 flex items-center justify-between">
                <div><p className="text-sm font-medium text-slate-900">{e.name}</p><p className="text-xs text-slate-500">{formatDate(e.startDate)}</p></div>
                <span className="text-xs text-slate-500">{e.registrationCount || 0} registrations</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
