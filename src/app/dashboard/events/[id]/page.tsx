"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ArrowLeft, ExternalLink, LayoutTemplate, FormInput, Users, Save, Globe, EyeOff } from "lucide-react";

type EventData = {
  id: string; name: string; slug: string; description: string; category: string;
  startDate: string; endDate: string; startTime: string; endTime: string; timezone: string;
  eventType: "offline"|"online"; venue: string; onlineUrl: string;
  organizer: { name: string; email: string; phone: string };
  banner: string; logo: string; status: "draft"|"published"|"cancelled";
  registrationOpen: boolean; maxRegistrations: number; registrationStart: string; registrationEnd: string; registrationCount: number;
};

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/events/${id}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load event");
        setEvent(data.event);
      } catch (e) { toast.error(e instanceof Error ? e.message : "Failed to load"); }
      finally { setLoading(false); }
    })();
  }, [id]);

  function set<K extends keyof EventData>(k: K, v: EventData[K]) { setEvent((p) => p ? { ...p, [k]: v } : p); }
  function setOrg(k: keyof EventData["organizer"], v: string) { setEvent((p) => p ? { ...p, organizer: { ...p.organizer, [k]: v } } : p); }

  async function save() {
    if (!event) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(event) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setEvent(data.event);
      toast.success("Event saved");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  async function togglePublish() {
    if (!event) return;
    const nextStatus = event.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/events/${id}/publish`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus }) });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error || "Failed"); return; }
    setEvent({ ...event, status: data.event.status });
    toast.success(nextStatus === "published" ? "Event published" : "Event unpublished");
  }

  async function toggleRegistrations() {
    if (!event) return;
    const res = await fetch(`/api/events/${id}/publish`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ registrationOpen: !event.registrationOpen }) });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error || "Failed"); return; }
    setEvent({ ...event, registrationOpen: data.event.registrationOpen });
    toast.success(data.event.registrationOpen ? "Registrations opened" : "Registrations closed");
  }

  async function cancelEvent() {
    if (!event) return;
    if (!confirm("Cancel this event? The public page will no longer be accessible.")) return;
    const res = await fetch(`/api/events/${id}/publish`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "cancelled", registrationOpen: false }) });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error || "Failed"); return; }
    setEvent({ ...event, status: data.event.status, registrationOpen: data.event.registrationOpen });
    toast.success("Event cancelled");
  }

  async function remove() {
    if (!confirm("Delete this event and all related data? This cannot be undone.")) return;
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (!res.ok) { const d = await res.json().catch(() => ({})); toast.error(d.error || "Delete failed"); return; }
    toast.success("Event deleted");
    router.push("/dashboard/events");
    router.refresh();
  }

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-64" /><Skeleton className="h-64 w-full" /></div>;
  if (!event) return <div className="text-sm text-slate-500">Event not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <Link href="/dashboard/events" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" />Back to events</Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{event.name}</h1>
            <Badge tone={event.status === "published" ? "green" : event.status === "cancelled" ? "red" : "amber"}>{event.status}</Badge>
          </div>
          <p className="text-sm text-slate-500">/{event.slug} · {event.registrationCount || 0} registrations</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/dashboard/events/${id}/builder`}><Button variant="outline"><LayoutTemplate className="h-4 w-4" />Landing page</Button></Link>
          <Link href={`/dashboard/events/${id}/form`}><Button variant="outline"><FormInput className="h-4 w-4" />Form & tickets</Button></Link>
          <Link href={`/dashboard/events/${id}/registrations`}><Button variant="outline"><Users className="h-4 w-4" />Participants</Button></Link>
          {event.status === "published" && <a href={`/event/${event.slug}`} target="_blank" rel="noreferrer"><Button variant="outline"><ExternalLink className="h-4 w-4" />Public page</Button></a>}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Basic information</CardTitle><CardDescription>Core details shown on your event page.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5"><Label>Event name</Label><Input value={event.name} onChange={(e) => set("name", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Category</Label><Input value={event.category} onChange={(e) => set("category", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Description</Label><Textarea value={event.description} onChange={(e) => set("description", e.target.value)} className="min-h-[120px]" /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Date & location</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5"><Label>Start date</Label><Input type="date" value={event.startDate} onChange={(e) => set("startDate", e.target.value)} /></div>
                <div className="space-y-1.5"><Label>End date</Label><Input type="date" value={event.endDate} onChange={(e) => set("endDate", e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Start time</Label><Input type="time" value={event.startTime} onChange={(e) => set("startTime", e.target.value)} /></div>
                <div className="space-y-1.5"><Label>End time</Label><Input type="time" value={event.endTime} onChange={(e) => set("endTime", e.target.value)} /></div>
              </div>
              <div className="space-y-1.5"><Label>Timezone</Label><Input value={event.timezone} onChange={(e) => set("timezone", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Event type</Label>
                <Select value={event.eventType} onChange={(e) => set("eventType", e.target.value as "offline"|"online")}>
                  <option value="offline">In-person</option><option value="online">Online</option>
                </Select>
              </div>
              {event.eventType === "offline" ? (
                <div className="space-y-1.5"><Label>Venue</Label><Input value={event.venue} onChange={(e) => set("venue", e.target.value)} /></div>
              ) : (
                <div className="space-y-1.5"><Label>Meeting URL</Label><Input value={event.onlineUrl} onChange={(e) => set("onlineUrl", e.target.value)} /></div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Organizer & media</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5"><Label>Organizer name</Label><Input value={event.organizer?.name || ""} onChange={(e) => setOrg("name", e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Contact email</Label><Input value={event.organizer?.email || ""} onChange={(e) => setOrg("email", e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Contact phone</Label><Input value={event.organizer?.phone || ""} onChange={(e) => setOrg("phone", e.target.value)} /></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5"><Label>Banner URL</Label><Input value={event.banner || ""} onChange={(e) => set("banner", e.target.value)} placeholder="https://..." /><input type="file" accept="image/*" className="mt-2 block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-medium" onChange={async (e)=>{ const f=e.target.files?.[0]; if(!f) return; const fd=new FormData(); fd.append("file",f); const r=await fetch("/api/upload",{method:"POST",body:fd}); const d=await r.json(); if(!r.ok){toast.error(d.error||"Upload failed"); return;} set("banner", d.url); toast.success("Banner uploaded"); }} /></div>
                <div className="space-y-1.5"><Label>Logo URL</Label><Input value={event.logo || ""} onChange={(e) => set("logo", e.target.value)} placeholder="https://..." /><input type="file" accept="image/*" className="mt-2 block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-medium" onChange={async (e)=>{ const f=e.target.files?.[0]; if(!f) return; const fd=new FormData(); fd.append("file",f); const r=await fetch("/api/upload",{method:"POST",body:fd}); const d=await r.json(); if(!r.ok){toast.error(d.error||"Upload failed"); return;} set("logo", d.url); toast.success("Logo uploaded"); }} /></div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Publishing</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium text-slate-900">Status</p><p className="text-xs text-slate-500">Public visibility</p></div>
                <Badge tone={event.status === "published" ? "green" : event.status === "cancelled" ? "red" : "amber"}>{event.status}</Badge>
              </div>
              <Button variant={event.status === "published" ? "outline" : "primary"} className="w-full" onClick={togglePublish}>
                {event.status === "published" ? <><EyeOff className="h-4 w-4" />Unpublish</> : <><Globe className="h-4 w-4" />Publish event</>}
              </Button>
              <Button variant="outline" className="w-full" onClick={cancelEvent} disabled={event.status === "cancelled"}>
                {event.status === "cancelled" ? "Event cancelled" : "Cancel event"}
              </Button>
              <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                <div><p className="text-sm font-medium text-slate-900">Registrations</p><p className="text-xs text-slate-500">{event.registrationOpen ? "Accepting responses" : "Closed"}</p></div>
                <button onClick={toggleRegistrations} className={`relative h-6 w-11 rounded-full transition-colors ${event.registrationOpen ? "bg-slate-900" : "bg-slate-200"}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${event.registrationOpen ? "left-[22px]" : "left-0.5"}`} />
                </button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Registration settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5"><Label>Max registrations (0 = unlimited)</Label><Input type="number" min={0} value={event.maxRegistrations} onChange={(e) => set("maxRegistrations", Number(e.target.value))} /></div>
              <div className="space-y-1.5"><Label>Opens</Label><Input type="datetime-local" value={event.registrationStart} onChange={(e) => set("registrationStart", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Closes</Label><Input type="datetime-local" value={event.registrationEnd} onChange={(e) => set("registrationEnd", e.target.value)} /></div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Button className="w-full" onClick={save} loading={saving}><Save className="h-4 w-4" />Save changes</Button>
            <Button variant="danger" className="w-full" onClick={remove}>Delete event</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
