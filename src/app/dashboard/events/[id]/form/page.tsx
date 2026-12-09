"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, ChevronUp, ChevronDown, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { FormField, FieldType } from "@/types";
import { nanoid } from "nanoid";

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "short_text", label: "Short text" },
  { value: "long_text", label: "Long text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "dropdown", label: "Dropdown" },
  { value: "radio", label: "Radio" },
  { value: "checkbox", label: "Checkbox" },
  { value: "date", label: "Date" },
  { value: "url", label: "URL" },
  { value: "file", label: "File upload" },
];

type Ticket = { id?: string; _id?: string; name: string; description: string; quantity: number; isActive: boolean; registeredCount?: number; remaining?: number };

export default function FormBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const [fields, setFields] = useState<FormField[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingForm, setSavingForm] = useState(false);
  const [savingTickets, setSavingTickets] = useState(false);
  const [eventName, setEventName] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [eRes, fRes, tRes] = await Promise.all([
          fetch(`/api/events/${id}`, { cache: "no-store" }),
          fetch(`/api/events/${id}/form`, { cache: "no-store" }),
          fetch(`/api/events/${id}/tickets`, { cache: "no-store" }),
        ]);
        const eData = await eRes.json(); const fData = await fRes.json(); const tData = await tRes.json();
        if (!eRes.ok) throw new Error(eData.error || "Failed to load event");
        setEventName(eData.event.name);
        setFields(fData.form?.fields || []);
        setTickets((tData.tickets || []).map((t: Record<string, unknown>) => ({ id: String(t.id || ""), name: String(t.name || ""), description: String(t.description || ""), quantity: Number(t.quantity || 0), isActive: Boolean(t.isActive), registeredCount: Number(t.registeredCount || 0), remaining: Number(t.remaining || 0) })));
      } catch (e) { toast.error(e instanceof Error ? e.message : "Failed to load"); }
      finally { setLoading(false); }
    })();
  }, [id]);

  function addField() {
    setFields((p) => [...p, { id: `field_${nanoid(8)}`, type: "short_text", label: "New field", placeholder: "", required: false, options: [] }]);
  }
  function updateField(i: number, patch: Partial<FormField>) {
    setFields((p) => p.map((f, idx) => idx === i ? { ...f, ...patch } : f));
  }
  function removeField(i: number) { setFields((p) => p.filter((_, idx) => idx !== i)); }
  function moveField(i: number, dir: -1|1) {
    setFields((p) => { const n = i + dir; if (n < 0 || n >= p.length) return p; const copy = [...p]; const [it]=copy.splice(i,1); copy.splice(n,0,it); return copy; });
  }

  async function saveForm() {
    if (fields.length === 0) { toast.error("Add at least one field"); return; }
    const ids = new Set<string>();
    for (const f of fields) { if (!f.label.trim()) { toast.error("Every field needs a label"); return; } if (ids.has(f.id)) { toast.error("Field IDs must be unique"); return; } ids.add(f.id); if (["dropdown","radio","checkbox"].includes(f.type) && (!f.options || f.options.filter(Boolean).length===0)) { toast.error(`"${f.label}" needs options`); return; } }
    setSavingForm(true);
    try {
      const res = await fetch(`/api/events/${id}/form`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save form");
      setFields(data.form.fields);
      toast.success("Registration form saved");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); }
    finally { setSavingForm(false); }
  }

  function addTicket() { setTickets((p) => [...p, { name: "New ticket", description: "", quantity: 50, isActive: true }]); }
  function updateTicket(i: number, patch: Partial<Ticket>) { setTickets((p) => p.map((t, idx) => idx === i ? { ...t, ...patch } : t)); }
  function removeTicket(i: number) { setTickets((p) => p.filter((_, idx) => idx !== i)); }

  async function saveTickets() {
    if (tickets.length === 0) { toast.error("Add at least one ticket category"); return; }
    for (const t of tickets) { if (!t.name.trim()) { toast.error("Ticket name is required"); return; } if (t.quantity < 0) { toast.error("Quantity cannot be negative"); return; } }
    setSavingTickets(true);
    try {
      const res = await fetch(`/api/events/${id}/tickets`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ categories: tickets.map((t) => ({ id: t.id, name: t.name, description: t.description, quantity: Number(t.quantity), isActive: t.isActive })) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save tickets");
      setTickets((data.tickets || []).map((t: Record<string, unknown>) => ({ id: String(t.id || ""), name: String(t.name || ""), description: String(t.description || ""), quantity: Number(t.quantity || 0), isActive: Boolean(t.isActive), registeredCount: Number(t.registeredCount || 0), remaining: Number(t.remaining || 0) })));
      toast.success("Ticket categories saved");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); }
    finally { setSavingTickets(false); }
  }

  if (loading) return <div className="text-sm text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/dashboard/events/${id}`} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" />Back to event</Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Registration form & tickets</h1>
        <p className="text-sm text-slate-500">{eventName} · Configure what attendees fill out and which tickets they can choose.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <Card>
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div><CardTitle>Registration form</CardTitle><CardDescription>Build the fields attendees will complete.</CardDescription></div>
            <Button variant="outline" size="sm" onClick={addField}><Plus className="h-4 w-4" />Add field</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.length === 0 && <p className="text-sm text-slate-500">No fields yet. Add at least one field.</p>}
            {fields.map((field, i) => (
              <div key={field.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-900">Field {i + 1}</p>
                  <div className="flex items-center gap-1">
                    <button onClick={() => moveField(i, -1)} className="rounded p-1 hover:bg-slate-100 text-slate-500"><ChevronUp className="h-4 w-4" /></button>
                    <button onClick={() => moveField(i, 1)} className="rounded p-1 hover:bg-slate-100 text-slate-500"><ChevronDown className="h-4 w-4" /></button>
                    <button onClick={() => removeField(i)} className="rounded p-1 hover:bg-rose-50 text-rose-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1"><Label>Label</Label><Input value={field.label} onChange={(e) => updateField(i, { label: e.target.value })} /></div>
                  <div className="space-y-1"><Label>Type</Label>
                    <Select value={field.type} onChange={(e) => updateField(i, { type: e.target.value as FieldType })}>
                      {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </Select>
                  </div>
                  <div className="space-y-1"><Label>Field ID</Label><Input value={field.id} onChange={(e) => updateField(i, { id: e.target.value.replace(/[^a-zA-Z0-9_-]/g, "_") })} /></div>
                  <div className="space-y-1"><Label>Placeholder</Label><Input value={field.placeholder || ""} onChange={(e) => updateField(i, { placeholder: e.target.value })} /></div>
                </div>
                {["dropdown","radio","checkbox"].includes(field.type) && (
                  <div className="space-y-1"><Label>Options (one per line)</Label>
                    <Textarea value={(field.options || []).join("\n")} onChange={(e) => updateField(i, { options: e.target.value.split("\n").map(s=>s.trim()).filter(Boolean) })} placeholder={"Option A\nOption B"} />
                  </div>
                )}
                <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={field.required} onChange={(e) => updateField(i, { required: e.target.checked })} className="h-4 w-4 rounded border-slate-300" />Required field</label>
              </div>
            ))}
            <div className="pt-2"><Button onClick={saveForm} loading={savingForm}><Save className="h-4 w-4" />Save form</Button></div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <div><CardTitle>Ticket categories</CardTitle><CardDescription>Free tickets and capacities.</CardDescription></div>
              <Button variant="outline" size="sm" onClick={addTicket}><Plus className="h-4 w-4" />Add</Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {tickets.length === 0 && <p className="text-sm text-slate-500">No ticket categories.</p>}
              {tickets.map((t, i) => (
                <div key={t.id || i} className="rounded-xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-900">{t.name || "Ticket"}</p><button onClick={() => removeTicket(i)} className="text-rose-500 hover:bg-rose-50 rounded p-1"><Trash2 className="h-4 w-4" /></button></div>
                  <div className="space-y-1"><Label>Name</Label><Input value={t.name} onChange={(e) => updateTicket(i, { name: e.target.value })} /></div>
                  <div className="space-y-1"><Label>Description</Label><Input value={t.description} onChange={(e) => updateTicket(i, { description: e.target.value })} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1"><Label>Quantity</Label><Input type="number" min={0} value={t.quantity} onChange={(e) => updateTicket(i, { quantity: Number(e.target.value) })} /></div>
                    <div className="space-y-1"><Label>Status</Label>
                      <Select value={t.isActive ? "active" : "inactive"} onChange={(e) => updateTicket(i, { isActive: e.target.value === "active" })}>
                        <option value="active">Active</option><option value="inactive">Inactive</option>
                      </Select>
                    </div>
                  </div>
                  {typeof t.registeredCount === "number" && <p className="text-xs text-slate-500">{t.registeredCount} registered · {t.remaining ?? Math.max(0, t.quantity - t.registeredCount)} remaining</p>}
                </div>
              ))}
              <Button onClick={saveTickets} loading={savingTickets} className="w-full"><Save className="h-4 w-4" />Save tickets</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Live form preview</CardTitle><CardDescription>How the public form will look.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field) => (
                <div key={field.id} className="space-y-1.5">
                  <Label>{field.label}{field.required ? " *" : ""}</Label>
                  {field.type === "long_text" ? <Textarea placeholder={field.placeholder} disabled /> :
                   field.type === "dropdown" ? <Select disabled><option>{field.placeholder || "Select..."}</option>{(field.options||[]).map(o=><option key={o}>{o}</option>)}</Select> :
                   field.type === "radio" ? <div className="space-y-1">{(field.options||[]).map(o=><label key={o} className="flex items-center gap-2 text-sm text-slate-600"><input type="radio" disabled />{o}</label>)}</div> :
                   field.type === "checkbox" ? <div className="space-y-1">{(field.options||[]).map(o=><label key={o} className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" disabled />{o}</label>)}</div> :
                   field.type === "file" ? <Input type="file" disabled /> :
                   <Input type={field.type === "short_text" ? "text" : field.type} placeholder={field.placeholder} disabled />}
                </div>
              ))}
              {fields.length === 0 && <p className="text-sm text-slate-500">No fields to preview.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
