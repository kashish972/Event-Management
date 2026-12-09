"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { toast } from "sonner";
import type { FormField } from "@/types";

type Ticket = { id: string; name: string; description: string; quantity: number; registeredCount: number; remaining: number; isActive: boolean };

export function RegistrationSection(props: {
  slug: string; eventName: string; primaryColor: string; fields: FormField[]; tickets: Ticket[];
  registrationOpen: boolean; status: string; registrationStart: string; registrationEnd: string;
  maxRegistrations: number; registrationCount: number;
}) {
  const router = useRouter();
  const [ticketCategoryId, setTicketCategoryId] = useState(props.tickets[0]?.id || "");
  const [responses, setResponses] = useState<Record<string, unknown>>({});
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const windowMessage = useMemo(() => {
    const now = new Date().getTime();
    if (props.status !== "published") return "This event is not accepting registrations.";
    if (!props.registrationOpen) return "Registrations are closed for this event.";
    if (props.registrationStart) { const s = new Date(props.registrationStart).getTime(); if (!Number.isNaN(s) && now < s) return "Registration has not started yet."; }
    if (props.registrationEnd) { const e = new Date(props.registrationEnd).getTime(); if (!Number.isNaN(e) && now > e) return "Registration deadline has passed."; }
    if (props.maxRegistrations > 0 && props.registrationCount >= props.maxRegistrations) return "This event has reached its registration limit.";
    if (props.tickets.length > 0 && props.tickets.every((t) => t.remaining <= 0)) return "All ticket categories are sold out.";
    return null;
  }, [props]);

  function setValue(id: string, value: unknown) {
    setResponses((p) => ({ ...p, [id]: value }));
    setFieldErrors((p) => { const n = { ...p }; delete n[id]; return n; });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (windowMessage) return;
    if (!ticketCategoryId) { toast.error("Please select a ticket category"); return; }
    setSubmitting(true);
    setFieldErrors({});
    try {
      const res = await fetch("/api/public/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: props.slug, ticketCategoryId, responses }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.details?.fieldErrors) setFieldErrors(data.details.fieldErrors);
        throw new Error(data.error || "Registration failed");
      }
      const reg = data.registration;
      const qs = new URLSearchParams({ rid: reg.registrationId, event: reg.eventName, name: reg.participantName || "", slug: reg.eventSlug });
      router.push(`/registration/success?${qs.toString()}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">Register</h3>
      <p className="mt-1 text-sm text-slate-500">All fields marked * are required.</p>

      {windowMessage ? (
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{windowMessage}</div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label>Ticket category *</Label>
            <Select value={ticketCategoryId} onChange={(e) => setTicketCategoryId(e.target.value)} required>
              <option value="" disabled>Select a ticket</option>
              {props.tickets.map((t) => (
                <option key={t.id} value={t.id} disabled={t.remaining <= 0}>
                  {t.name} {t.remaining <= 0 ? "(Sold out)" : `(${t.remaining} left)`}
                </option>
              ))}
            </Select>
            {props.tickets.find(t => t.id === ticketCategoryId)?.description && (
              <p className="text-xs text-slate-500">{props.tickets.find(t => t.id === ticketCategoryId)?.description}</p>
            )}
          </div>

          {props.fields.map((field) => (
            <div key={field.id} className="space-y-1.5">
              <Label htmlFor={field.id}>{field.label}{field.required ? " *" : ""}</Label>
              <FieldInput field={field} value={responses[field.id]} onChange={(v) => setValue(field.id, v)} />
              {field.helpText && <p className="text-xs text-slate-500">{field.helpText}</p>}
              {fieldErrors[field.id] && <p className="text-xs text-rose-600">{fieldErrors[field.id]}</p>}
            </div>
          ))}

          {props.fields.length === 0 && <p className="text-sm text-slate-500">No registration fields configured.</p>}

          <Button type="submit" className="w-full" loading={submitting} style={{ backgroundColor: props.primaryColor }}>
            Complete registration
          </Button>
          <p className="text-xs text-slate-500 text-center">By registering, you agree to share this information with the event organizer.</p>
        </form>
      )}
    </div>
  );
}

function FieldInput({ field, value, onChange }: { field: FormField; value: unknown; onChange: (v: unknown) => void }) {
  const common = { id: field.id, required: field.required, placeholder: field.placeholder || "" };
  switch (field.type) {
    case "long_text":
      return <Textarea {...common} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
    case "email":
      return <Input {...common} type="email" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
    case "phone":
      return <Input {...common} type="tel" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return <Input {...common} type="number" value={value === undefined || value === null ? "" : String(value)} onChange={(e) => onChange(e.target.value)} />;
    case "date":
      return <Input {...common} type="date" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
    case "url":
      return <Input {...common} type="url" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
    case "dropdown":
      return (
        <Select id={field.id} required={field.required} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select...</option>
          {(field.options || []).map((opt) => <option key={opt} value={opt}>{opt}</option>)}
        </Select>
      );
    case "radio":
      return (
        <div className="space-y-2">
          {(field.options || []).map((opt) => (
            <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="radio" name={field.id} required={field.required} checked={value === opt} onChange={() => onChange(opt)} className="h-4 w-4 border-slate-300 text-slate-900" />
              {opt}
            </label>
          ))}
        </div>
      );
    case "checkbox": {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="space-y-2">
          {(field.options || []).map((opt) => (
            <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={arr.includes(opt)} onChange={(e) => onChange(e.target.checked ? [...arr, opt] : arr.filter((x) => x !== opt))} className="h-4 w-4 rounded border-slate-300" />
              {opt}
            </label>
          ))}
        </div>
      );
    }
    case "file": {
      const v = (value && typeof value === "object" ? value as { name?: string } : null);
      return (
        <div className="space-y-2">
          <Input {...common} type="file" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) { onChange(null); return; }
            const fd = new FormData(); fd.append("file", f);
            const res = await fetch("/api/upload", { method: "POST", body: fd });
            const data = await res.json();
            if (!res.ok) { alert(data.error || "Upload failed"); return; }
            onChange({ name: f.name, url: data.url });
          }} />
          {v?.name && <p className="text-xs text-slate-500">Uploaded: {v.name}</p>}
        </div>
      );
    }
    case "short_text":
    default:
      return <Input {...common} type="text" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
  }
}
