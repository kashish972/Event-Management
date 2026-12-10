"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, ChevronUp, ChevronDown, Save, Eye, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { toast } from "sonner";
import { SECTION_CATALOG } from "@/lib/section-catalog";
import { makeSection, templatePresets, type LandingTemplateId } from "@/lib/defaults";
import { PageRenderer } from "@/components/page-builder/page-renderer";
import { Modal } from "@/components/ui/modal";
import type { BuilderSection, LandingTheme } from "@/types";

type EventData = { id: string; name: string; slug: string; description: string; category: string; startDate: string; endDate: string; startTime: string; endTime: string; timezone: string; eventType: "offline"|"online"; venue: string; onlineUrl: string; banner: string; organizer: {name:string;email:string;phone:string}; status: string };

export default function BuilderPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<EventData | null>(null);
  const [sections, setSections] = useState<BuilderSection[]>([]);
  const [theme, setTheme] = useState<LandingTheme>({ primaryColor: "#0f172a", backgroundColor: "#ffffff", accentColor: "#f8fafc", fontFamily: "Inter" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [template, setTemplate] = useState<LandingTemplateId>("default");
  const [dragId, setDragId] = useState<string | null>(null);
  const [pendingTemplate, setPendingTemplate] = useState<LandingTemplateId | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [eRes, pRes] = await Promise.all([
          fetch(`/api/events/${id}`, { cache: "no-store" }),
          fetch(`/api/events/${id}/landing-page`, { cache: "no-store" }),
        ]);
        const eData = await eRes.json();
        const pData = await pRes.json();
        if (!eRes.ok) throw new Error(eData.error || "Failed to load event");
        setEvent(eData.event);
        if (pData.landingPage) {
          setSections(pData.landingPage.sections || []);
          setTheme(pData.landingPage.theme || theme);
          setTemplate((pData.landingPage.template as LandingTemplateId) || "default");
          setSelectedId((pData.landingPage.sections?.[0]?.id) || null);
        }
      } catch (e) { toast.error(e instanceof Error ? e.message : "Failed to load builder"); }
      finally { setLoading(false); }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const selected = useMemo(() => sections.find((s) => s.id === selectedId) || null, [sections, selectedId]);

  function addSection(type: BuilderSection["type"]) {
    const s = makeSection(type);
    setSections((prev) => [...prev, s]);
    setSelectedId(s.id);
  }
  function removeSection(sectionId: string) {
    setSections((prev) => prev.filter((s) => s.id !== sectionId));
    if (selectedId === sectionId) setSelectedId(null);
  }
  function move(sectionId: string, dir: -1 | 1) {
    setSections((prev) => {
      const idx = prev.findIndex((s) => s.id === sectionId);
      if (idx < 0) return prev;
      const next = idx + dir;
      if (next < 0 || next >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(next, 0, item);
      return copy;
    });
  }
  function updateSection(sectionId: string, patch: Partial<BuilderSection>) {
    setSections((prev) => prev.map((s) => s.id === sectionId ? { ...s, ...patch } : s));
  }
  function onDragStart(id: string) { setDragId(id); }
  function onDrop(targetId: string) {
    if (!dragId || dragId === targetId) return;
    setSections((prev) => {
      const from = prev.findIndex((s) => s.id === dragId);
      const to = prev.findIndex((s) => s.id === targetId);
      if (from < 0 || to < 0) return prev;
      const copy = [...prev];
      const [item] = copy.splice(from, 1);
      copy.splice(to, 0, item);
      return copy;
    });
    setDragId(null);
  }
  function applyTemplate(next: LandingTemplateId) {
    const preset = templatePresets(event?.name || "Your Event")[next];
    if (!preset) return;
    if (sections.length > 0) {
      setPendingTemplate(next);
      return;
    }
    setTemplate(next);
    setTheme(preset.theme);
    setSections(preset.sections);
    setSelectedId(preset.sections[0]?.id || null);
  }
  function confirmApplyTemplate() {
    if (!pendingTemplate) return;
    const preset = templatePresets(event?.name || "Your Event")[pendingTemplate];
    if (!preset) { setPendingTemplate(null); return; }
    setTemplate(pendingTemplate);
    setTheme(preset.theme);
    setSections(preset.sections);
    setSelectedId(preset.sections[0]?.id || null);
    setPendingTemplate(null);
  }
  function updateData(key: string, value: unknown) {
    if (!selected) return;
    updateSection(selected.id, { data: { ...(selected.data as Record<string, unknown>), [key]: value } });
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${id}/landing-page`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ template, sections, theme }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      toast.success("Landing page saved");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  if (loading) return <div className="text-sm text-slate-500">Loading builder...</div>;
  if (!event) return <div className="text-sm text-slate-500">Event not found.</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link href={`/dashboard/events/${id}`} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" />Back to event</Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Landing page builder</h1>
          <p className="text-sm text-slate-500">{event.name} · Configure sections, theme, and content.</p>
        </div>
        <div className="flex items-center gap-2">
          {event.status === "published" && <a href={`/event/${event.slug}`} target="_blank" rel="noreferrer"><Button variant="outline"><Eye className="h-4 w-4" />View public page</Button></a>}
          <Button onClick={save} loading={saving}><Save className="h-4 w-4" />Save page</Button>
        </div>
      </div>

      <Modal open={!!pendingTemplate} onClose={() => setPendingTemplate(null)} title="Apply template?">
        <p className="text-sm text-slate-600">This will replace your current sections and theme. Your event details won&apos;t change.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setPendingTemplate(null)}>Cancel</Button>
          <Button onClick={confirmApplyTemplate}>Apply template</Button>
        </div>
      </Modal>

      <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_340px]">
        {/* Left */}
        <Card className="p-4 space-y-4 h-fit xl:sticky xl:top-20">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Template</h2>
            <p className="text-xs text-slate-500 mt-1">Start from a layout, then customize.</p>
            <div className="mt-3">
              <Select value={template} onChange={(e) => applyTemplate(e.target.value as "default" | "spotlight" | "conference") }>
                <option value="default">Default</option>
                <option value="spotlight">Spotlight</option>
                <option value="conference">Conference</option>
              </Select>
            </div>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Sections</h2>
            <p className="text-xs text-slate-500 mt-1">Add, drag, and arrange page sections.</p>
          </div>
          <div className="space-y-2">
            {SECTION_CATALOG.map((s) => (
              <button key={s.type} onClick={() => addSection(s.type)} className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-left hover:bg-slate-50">
                <div><p className="text-sm font-medium text-slate-800">{s.label}</p><p className="text-[11px] text-slate-500">{s.description}</p></div>
                <Plus className="h-4 w-4 text-slate-400" />
              </button>
            ))}
          </div>
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <p className="text-xs font-medium text-slate-700">Page sections</p>
            {sections.length === 0 && <p className="text-xs text-slate-500">No sections added.</p>}
            {sections.map((s, i) => (
              <div key={s.id} draggable onDragStart={() => onDragStart(s.id)} onDragOver={(e) => e.preventDefault()} onDrop={() => onDrop(s.id)} className={`rounded-lg border px-2 py-2 ${selectedId === s.id ? "border-slate-900 bg-slate-50" : "border-slate-200"} ${dragId===s.id?"opacity-60":""}`}>
                <button onClick={() => setSelectedId(s.id)} className="flex w-full items-center gap-2 text-left">
                  <GripVertical className="h-3.5 w-3.5 text-slate-400 cursor-grab" />
                  <span className="flex-1 text-sm text-slate-800 capitalize">{s.type}</span>
                  {!s.visible && <span className="text-[10px] text-slate-400">hidden</span>}
                </button>
                <div className="mt-2 flex items-center gap-1">
                  <button onClick={() => move(s.id, -1)} disabled={i === 0} className="rounded p-1 hover:bg-slate-100 disabled:opacity-30"><ChevronUp className="h-3.5 w-3.5" /></button>
                  <button onClick={() => move(s.id, 1)} disabled={i === sections.length - 1} className="rounded p-1 hover:bg-slate-100 disabled:opacity-30"><ChevronDown className="h-3.5 w-3.5" /></button>
                  <button onClick={() => updateSection(s.id, { visible: !s.visible })} className="rounded px-2 py-1 text-[11px] hover:bg-slate-100 text-slate-600">{s.visible ? "Hide" : "Show"}</button>
                  <button onClick={() => removeSection(s.id)} className="ml-auto rounded p-1 text-rose-500 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Center preview */}
        <Card className="overflow-hidden min-h-[700px]">
          <div className="border-b border-slate-100 px-4 py-3 flex items-center justify-between bg-white">
            <div><p className="text-sm font-medium text-slate-900">Live preview</p><p className="text-xs text-slate-500">This reflects how the public page will render.</p></div>
          </div>
          <div className="overflow-auto bg-white">
            <PageRenderer sections={sections} theme={theme} event={event} preview onRegisterClick={() => {}} />
          </div>
        </Card>

        {/* Right editor */}
        <Card className="p-4 space-y-5 h-fit xl:sticky xl:top-20">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Theme</h2>
            <div className="mt-3 space-y-3">
              <div className="space-y-1"><Label>Primary color</Label><div className="flex gap-2"><input type="color" value={theme.primaryColor} onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })} className="h-10 w-12 rounded border border-slate-200 p-1" /><Input value={theme.primaryColor} onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })} /></div></div>
              <div className="space-y-1"><Label>Background color</Label><div className="flex gap-2"><input type="color" value={theme.backgroundColor} onChange={(e) => setTheme({ ...theme, backgroundColor: e.target.value })} className="h-10 w-12 rounded border border-slate-200 p-1" /><Input value={theme.backgroundColor} onChange={(e) => setTheme({ ...theme, backgroundColor: e.target.value })} /></div></div>
              <div className="space-y-1"><Label>Accent color</Label><div className="flex gap-2"><input type="color" value={theme.accentColor} onChange={(e) => setTheme({ ...theme, accentColor: e.target.value })} className="h-10 w-12 rounded border border-slate-200 p-1" /><Input value={theme.accentColor} onChange={(e) => setTheme({ ...theme, accentColor: e.target.value })} /></div></div>
              <div className="space-y-1"><Label>Font</Label>
                <Select value={theme.fontFamily} onChange={(e) => setTheme({ ...theme, fontFamily: e.target.value })}>
                  <option value="Inter">Inter / Sans</option>
                  <option value="Georgia">Serif</option>
                  <option value="Mono">Mono</option>
                </Select>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h2 className="text-sm font-semibold text-slate-900">Section editor</h2>
            {!selected ? <p className="mt-2 text-xs text-slate-500">Select a section to edit its content.</p> : (
              <div className="mt-3 space-y-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{selected.type}</p>
                <SectionEditor section={selected} onChange={updateData} />
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function SectionEditor({ section, onChange }: { section: BuilderSection; onChange: (key: string, value: unknown) => void }) {
  const d = section.data as Record<string, unknown>;
  const set = onChange;
  const input = (key: string, label: string, placeholder = "") => (
    <div className="space-y-1"><Label>{label}</Label><Input value={typeof d[key] === "string" ? (d[key] as string) : ""} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} /></div>
  );
  const area = (key: string, label: string, placeholder = "") => (
    <div className="space-y-1"><Label>{label}</Label><Textarea value={typeof d[key] === "string" ? (d[key] as string) : ""} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} /></div>
  );
  const listEditor = (key: string, label: string) => {
    const items: string[] = Array.isArray(d[key]) ? (d[key] as unknown[]).filter((x): x is string => typeof x === 'string') : [];
    return (
      <div className="space-y-2">
        <Label>{label}</Label>
        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <Input value={item} onChange={(e) => { const next = [...items]; next[i] = e.target.value; set(key, next); }} />
            <button onClick={() => set(key, items.filter((_, idx) => idx !== i))} className="rounded-md border border-slate-200 px-2 text-slate-500 hover:bg-slate-50">×</button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => set(key, [...items, "New item"])}>Add item</Button>
      </div>
    );
  };
  const objectList = (key: string, label: string, fields: string[]) => {
    const items: Record<string, string>[] = Array.isArray(d[key]) ? (d[key] as unknown[]).map((x) => { const o: Record<string,string> = {}; if (x && typeof x === 'object') { for (const [k,v] of Object.entries(x as Record<string,unknown>)) o[k]=typeof v==='string'?v:''; } return o; }) : [];
    return (
      <div className="space-y-2">
        <Label>{label}</Label>
        {items.map((item, i) => (
          <div key={i} className="rounded-lg border border-slate-200 p-3 space-y-2">
            <div className="flex justify-between items-center"><span className="text-xs text-slate-500">Item {i + 1}</span><button onClick={() => set(key, items.filter((_, idx) => idx !== i))} className="text-xs text-rose-600">Remove</button></div>
            {fields.map((f) => (
              <Input key={f} value={String(item[f] ?? "")} placeholder={f} onChange={(e) => { const next = [...items]; next[i] = { ...next[i], [f]: e.target.value }; set(key, next); }} />
            ))}
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => { const empty: Record<string,string> = {}; fields.forEach(f=>empty[f]=""); set(key, [...items, empty]); }}>Add item</Button>
      </div>
    );
  };

  switch (section.type) {
    case "hero": return <>{input("heading","Heading")}{area("subheading","Subheading")}{input("ctaText","Button text")}{<div className="space-y-1"><Label>Alignment</Label><Select value={(typeof d.align === "string" ? d.align : "left")} onChange={(e)=>set("align", e.target.value)}><option value="left">Left</option><option value="center">Center</option></Select></div>}</>;
    case "about": return <>{input("heading","Heading")}{area("body","Body")}</>;
    case "highlights": return <>{input("heading","Heading")}{listEditor("items","Highlight items")}</>;
    case "schedule": return <>{input("heading","Heading")}{objectList("items","Schedule items", ["time","title","description"])}</>;
    case "speakers": return <>{input("heading","Heading")}{objectList("speakers","Speakers", ["name","title","bio","image"])}</>;
    case "sponsors": return <>{input("heading","Heading")}{objectList("sponsors","Sponsors", ["name","tier","logo"])}</>;
    case "venue": return <>{input("heading","Heading")}{input("venueName","Venue name")}{area("address","Address / details")}{input("mapNote","Extra note")}</>;
    case "faq": return <>{input("heading","Heading")}{objectList("items","FAQ items", ["q","a"])}</>;
    case "contact": return <>{input("heading","Heading")}{input("email","Email")}{input("phone","Phone")}{input("website","Website")}</>;
    case "cta": return <>{input("heading","Heading")}{area("body","Body")}{input("buttonText","Button text")}</>;
    default: return <p className="text-xs text-slate-500">No editor for this section.</p>;
  }
}
