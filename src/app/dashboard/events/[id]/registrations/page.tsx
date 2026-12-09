"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Search, Filter, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils";

type Reg = {
  id: string; registrationId: string; participantName: string; participantEmail: string; participantPhone: string;
  ticketCategoryId: string; ticketCategoryName: string; status: string; createdAt: string; responses: Record<string, unknown>;
};
type Ticket = { id: string; name: string; quantity: number; registeredCount: number; remaining: number };

export default function RegistrationsPage() {
  const { id } = useParams<{ id: string }>();
  const [regs, setRegs] = useState<Reg[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [ticketFilter, setTicketFilter] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selected, setSelected] = useState<Reg | null>(null);
  const [eventName, setEventName] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (ticketFilter) params.set("ticketCategoryId", ticketFilter);
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        const [eRes, rRes] = await Promise.all([
          fetch(`/api/events/${id}`, { cache: "no-store" }),
          fetch(`/api/events/${id}/registrations?${params.toString()}`, { cache: "no-store" }),
        ]);
        const eData = await eRes.json();
        const rData = await rRes.json();
        if (!eRes.ok) throw new Error(eData.error || "Failed to load event");
        if (!rRes.ok) throw new Error(rData.error || "Failed to load registrations");
        if (cancelled) return;
        setEventName(eData.event.name);
        setRegs(rData.registrations || []);
        setTickets(rData.tickets || []);
      } catch (e) { if (!cancelled) toast.error(e instanceof Error ? e.message : "Failed to load"); }
      finally { if (!cancelled) setLoading(false); }
    }
    const t = setTimeout(() => { void load(); }, q || ticketFilter || from || to ? 300 : 0);
    return () => { cancelled = true; clearTimeout(t); };
  }, [id, q, ticketFilter, from, to]);

  const stats = useMemo(() => {
    const total = regs.length;
    const byTicket = tickets.map((t) => ({ name: t.name, count: regs.filter((r) => r.ticketCategoryId === t.id).length, capacity: t.quantity, remaining: t.remaining }));
    return { total, byTicket };
  }, [regs, tickets]);

  function exportCsv() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (ticketFilter) params.set("ticketCategoryId", ticketFilter);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const a = document.createElement("a");
    a.href = `/api/events/${id}/registrations/export?${params.toString()}`;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href={`/dashboard/events/${id}`} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" />Back to event</Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Participants</h1>
          <p className="text-sm text-slate-500">{eventName || "Event"} · Manage registrations and export data.</p>
        </div>
        <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" />Export CSV</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Total registrations</p><p className="mt-2 text-3xl font-semibold text-slate-900">{stats.total}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Ticket categories</p><p className="mt-2 text-3xl font-semibold text-slate-900">{tickets.length}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Total capacity</p><p className="mt-2 text-3xl font-semibold text-slate-900">{tickets.reduce((a,t)=>a+t.quantity,0)}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Remaining seats</p><p className="mt-2 text-3xl font-semibold text-slate-900">{tickets.reduce((a,t)=>a+t.remaining,0)}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registrations by ticket</CardTitle>
          <CardDescription>Capacity utilization per category.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {stats.byTicket.length === 0 ? <p className="text-sm text-slate-500">No ticket categories.</p> : stats.byTicket.map((t) => {
            const pct = t.capacity > 0 ? Math.min(100, Math.round((t.count / t.capacity) * 100)) : 0;
            return (
              <div key={t.name}>
                <div className="flex items-center justify-between text-sm"><span className="font-medium text-slate-800">{t.name}</span><span className="text-slate-500">{t.count} / {t.capacity} ({pct}%)</span></div>
                <div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-slate-900" style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <div className="border-b border-slate-100 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700"><Filter className="h-4 w-4" />Filters</div>
          <div className="grid gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" placeholder="Search name, email, phone, reg ID..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Select value={ticketFilter} onChange={(e) => setTicketFilter(e.target.value)}>
              <option value="">All ticket categories</option>
              {tickets.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
            <div className="grid grid-cols-2 gap-2">
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                <th className="px-6 py-3">Registration ID</th>
                <th className="px-6 py-3">Participant</th>
                <th className="px-6 py-3">Ticket</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-10 text-center text-slate-500">Loading registrations...</td></tr>
              ) : regs.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-10 text-center text-slate-500">No registrations found.</td></tr>
              ) : regs.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-4 font-mono text-xs text-slate-700">{r.registrationId}</td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-900">{r.participantName || "—"}</p>
                    <p className="text-xs text-slate-500">{r.participantEmail || "—"}{r.participantPhone ? ` · ${r.participantPhone}` : ""}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-700">{r.ticketCategoryName}</td>
                  <td className="px-6 py-4 text-slate-600">{formatDateTime(r.createdAt)}</td>
                  <td className="px-6 py-4"><Badge tone={r.status === "confirmed" ? "green" : "red"}>{r.status}</Badge></td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => setSelected(r)} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"><Eye className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Participant details" className="max-w-2xl">
        {selected && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              <div><p className="text-slate-500">Registration ID</p><p className="font-mono text-slate-900">{selected.registrationId}</p></div>
              <div><p className="text-slate-500">Status</p><p className="text-slate-900 capitalize">{selected.status}</p></div>
              <div><p className="text-slate-500">Name</p><p className="text-slate-900">{selected.participantName || "—"}</p></div>
              <div><p className="text-slate-500">Email</p><p className="text-slate-900">{selected.participantEmail || "—"}</p></div>
              <div><p className="text-slate-500">Phone</p><p className="text-slate-900">{selected.participantPhone || "—"}</p></div>
              <div><p className="text-slate-500">Ticket</p><p className="text-slate-900">{selected.ticketCategoryName}</p></div>
            </div>
            <div className="border-t border-slate-100 pt-4">
              <p className="text-sm font-medium text-slate-900 mb-3">Form responses</p>
              <div className="space-y-2">
                {Object.entries(selected.responses || {}).length === 0 ? <p className="text-sm text-slate-500">No responses.</p> :
                  Object.entries(selected.responses).map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[160px_1fr] gap-3 text-sm">
                      <p className="text-slate-500 break-words">{k}</p>
                      <p className="text-slate-900 break-words">{Array.isArray(v) ? v.join(", ") : String(v ?? "")}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
