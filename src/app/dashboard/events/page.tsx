"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, CalendarDays, MoreHorizontal, Pencil, Trash2, ExternalLink, LayoutTemplate, FormInput } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

type EventItem = {
  id: string; name: string; slug: string; status: "draft"|"published"|"cancelled";
  startDate: string; eventType: "offline"|"online"; venue: string; registrationCount: number; createdAt: string;
};

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/events", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load events");
        if (!cancelled) setEvents(data.events || []);
      } catch (e) { if (!cancelled) toast.error(e instanceof Error ? e.message : "Failed to load events"); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  async function onDelete(id: string) {
    if (!confirm("Delete this event? This will also remove its landing page, form, tickets and registrations.")) return;
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { toast.error(data.error || "Delete failed"); return; }
    toast.success("Event deleted");
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }

  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    if (!s) return events;
    return events.filter((e) => [e.name, e.slug, e.status, e.venue].some((v) => (v || "").toLowerCase().includes(s)));
  }, [events, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Events</h1>
          <p className="mt-1 text-sm text-slate-500">Create and manage your events, pages, and registrations.</p>
        </div>
        <Link href="/dashboard/events/new"><Button><Plus className="h-4 w-4" />Create event</Button></Link>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Search events..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <p className="text-sm text-slate-500">{filtered.length} event{filtered.length === 1 ? "" : "s"}</p>
        </div>
        {loading ? (
          <div className="p-6 space-y-4">{[1,2,3].map(i => <div key={i} className="flex items-center gap-4"><Skeleton className="h-10 w-10" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-32" /></div></div>)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={CalendarDays} title={q ? "No matching events" : "No events yet"} description={q ? "Try a different search term." : "Create your first event to start building a landing page and collecting registrations."} action={!q ? <Link href="/dashboard/events/new"><Button><Plus className="h-4 w-4" />Create event</Button></Link> : undefined} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Registrations</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4">
                      <Link href={`/dashboard/events/${e.id}`} className="font-medium text-slate-900 hover:underline">{e.name}</Link>
                      <p className="mt-0.5 text-xs text-slate-500">/{e.slug} · {e.eventType === "online" ? "Online" : (e.venue || "Offline")}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{formatDate(e.startDate) || "TBD"}</td>
                    <td className="px-6 py-4"><Badge tone={e.status === "published" ? "green" : e.status === "cancelled" ? "red" : "amber"}>{e.status}</Badge></td>
                    <td className="px-6 py-4 text-slate-600">{e.registrationCount || 0}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1 relative">
                        <Link href={`/dashboard/events/${e.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900" title="Edit"><Pencil className="h-4 w-4" /></Link>
                        <Link href={`/dashboard/events/${e.id}/builder`} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900" title="Page builder"><LayoutTemplate className="h-4 w-4" /></Link>
                        <Link href={`/dashboard/events/${e.id}/form`} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900" title="Form builder"><FormInput className="h-4 w-4" /></Link>
                        {e.status === "published" && <a href={`/event/${e.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900" title="Open public page"><ExternalLink className="h-4 w-4" /></a>}
                        <div className="relative">
                          <button onClick={() => setOpenMenu(openMenu === e.id ? null : e.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"><MoreHorizontal className="h-4 w-4" /></button>
                          {openMenu === e.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
                              <div className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
                                <Link href={`/dashboard/events/${e.id}/registrations`} onClick={() => setOpenMenu(null)} className="block rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">Participants</Link>
                                <button onClick={() => { setOpenMenu(null); onDelete(e.id); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" />Delete</button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
