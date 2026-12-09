"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";

const steps = ["Basic info", "Date & time", "Location", "Organizer", "Media & settings"];

type FormState = {
  name: string; description: string; category: string;
  startDate: string; endDate: string; startTime: string; endTime: string; timezone: string;
  eventType: "offline" | "online"; venue: string; onlineUrl: string;
  organizer: { name: string; email: string; phone: string };
  banner: string; logo: string; maxRegistrations: number; registrationStart: string; registrationEnd: string;
};

const initial: FormState = {
  name: "", description: "", category: "General",
  startDate: "", endDate: "", startTime: "", endTime: "", timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  eventType: "offline", venue: "", onlineUrl: "",
  organizer: { name: "", email: "", phone: "" },
  banner: "", logo: "", maxRegistrations: 0, registrationStart: "", registrationEnd: "",
};

export default function NewEventPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>(initial);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((p) => ({ ...p, [k]: v }));
  const setOrg = (k: keyof FormState["organizer"], v: string) => setForm((p) => ({ ...p, organizer: { ...p.organizer, [k]: v } }));

  function validateStep(s: number) {
    if (s === 0 && !form.name.trim()) { toast.error("Event name is required"); return false; }
    if (s === 2 && form.eventType === "offline" && !form.venue.trim()) { toast.error("Venue is required for offline events"); return false; }
    if (s === 2 && form.eventType === "online" && form.onlineUrl && !/^https?:\/\//.test(form.onlineUrl)) { toast.error("Online URL must be a valid URL"); return false; }
    if (s === 3 && form.organizer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.organizer.email)) { toast.error("Organizer email is invalid"); return false; }
    return true;
  }
  function next() { if (validateStep(step)) setStep((s) => Math.min(s + 1, steps.length - 1)); }
  function back() { setStep((s) => Math.max(s - 1, 0)); }

  async function submit(status: "draft" | "published") {
    if (!form.name.trim()) { toast.error("Event name is required"); setStep(0); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, status }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create event");
      toast.success(status === "published" ? "Event created and published" : "Event saved as draft");
      router.push(`/dashboard/events/${data.event.id}`);
      router.refresh();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed to create event"); }
    finally { setSaving(false); }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create event</h1>
        <p className="mt-1 text-sm text-slate-500">Set up your event details. You can customize the landing page and form after creation.</p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {steps.map((label, i) => (
          <button key={label} onClick={() => { if (i < step || validateStep(step)) setStep(i); }} className="flex items-center gap-2 shrink-0">
            <span className={cn("flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium border", i < step ? "bg-slate-900 text-white border-slate-900" : i === step ? "border-slate-900 text-slate-900" : "border-slate-200 text-slate-400")}>
              {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={cn("text-sm", i === step ? "text-slate-900 font-medium" : "text-slate-500")}>{label}</span>
            {i < steps.length - 1 && <span className="mx-2 h-px w-6 bg-slate-200" />}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{steps[step]}</CardTitle>
          <CardDescription>
            {step === 0 && "Basic information about your event."}
            {step === 1 && "When will your event take place?"}
            {step === 2 && "Where will attendees join?"}
            {step === 3 && "Who should attendees contact?"}
            {step === 4 && "Media and registration settings."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 0 && (<>
            <div className="space-y-1.5"><Label>Event name *</Label><Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="TechFest 2026" /></div>
            <div className="space-y-1.5"><Label>Category</Label><Input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="Conference, Workshop, Meetup..." /></div>
            <div className="space-y-1.5"><Label>Description</Label><Textarea value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Describe your event..." className="min-h-[140px]" /></div>
          </>)}

          {step === 1 && (<>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Start date</Label><Input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>End date</Label><Input type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Start time</Label><Input type="time" value={form.startTime} onChange={(e) => set("startTime", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>End time</Label><Input type="time" value={form.endTime} onChange={(e) => set("endTime", e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label>Time zone</Label><Input value={form.timezone} onChange={(e) => set("timezone", e.target.value)} placeholder="UTC" /></div>
          </>)}

          {step === 2 && (<>
            <div className="space-y-1.5"><Label>Event type</Label>
              <Select value={form.eventType} onChange={(e) => set("eventType", e.target.value as "offline"|"online")}>
                <option value="offline">In-person</option>
                <option value="online">Online</option>
              </Select>
            </div>
            {form.eventType === "offline" ? (
              <div className="space-y-1.5"><Label>Venue / location *</Label><Input value={form.venue} onChange={(e) => set("venue", e.target.value)} placeholder="123 Main St, City" /></div>
            ) : (
              <div className="space-y-1.5"><Label>Meeting URL</Label><Input value={form.onlineUrl} onChange={(e) => set("onlineUrl", e.target.value)} placeholder="https://..." /></div>
            )}
          </>)}

          {step === 3 && (<>
            <div className="space-y-1.5"><Label>Organizer name</Label><Input value={form.organizer.name} onChange={(e) => setOrg("name", e.target.value)} placeholder="Organizer or team name" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Contact email</Label><Input type="email" value={form.organizer.email} onChange={(e) => setOrg("email", e.target.value)} placeholder="contact@example.com" /></div>
              <div className="space-y-1.5"><Label>Contact phone</Label><Input value={form.organizer.phone} onChange={(e) => setOrg("phone", e.target.value)} placeholder="+1 555 000 0000" /></div>
            </div>
          </>)}

          {step === 4 && (<>
            <div className="space-y-1.5"><Label>Banner image URL <span className="text-slate-400 font-normal">(optional)</span></Label><Input value={form.banner} onChange={(e) => set("banner", e.target.value)} placeholder="https://..." /></div>
            <div className="space-y-1.5"><Label>Logo URL <span className="text-slate-400 font-normal">(optional)</span></Label><Input value={form.logo} onChange={(e) => set("logo", e.target.value)} placeholder="https://..." /></div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5"><Label>Max registrations (0 = unlimited)</Label><Input type="number" min={0} value={form.maxRegistrations} onChange={(e) => set("maxRegistrations", Number(e.target.value))} /></div>
              <div className="space-y-1.5"><Label>Registration opens</Label><Input type="datetime-local" value={form.registrationStart} onChange={(e) => set("registrationStart", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Registration closes</Label><Input type="datetime-local" value={form.registrationEnd} onChange={(e) => set("registrationEnd", e.target.value)} /></div>
            </div>
            <p className="text-xs text-slate-500">You can also upload images from the event editor after creation.</p>
          </>)}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={back} disabled={step === 0}><ChevronLeft className="h-4 w-4" />Back</Button>
        <div className="flex items-center gap-2">
          {step === steps.length - 1 ? (
            <>
              <Button variant="secondary" onClick={() => submit("draft")} loading={saving}>Save as draft</Button>
              <Button onClick={() => submit("published")} loading={saving}>Publish event</Button>
            </>
          ) : (
            <Button onClick={next}>Next<ChevronRight className="h-4 w-4" /></Button>
          )}
        </div>
      </div>
    </div>
  );
}
