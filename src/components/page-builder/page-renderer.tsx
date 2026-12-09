import { CalendarDays, MapPin, Globe, Mail, Phone, Clock, User } from "lucide-react";
import type { BuilderSection, LandingTheme } from "@/types";
import { formatDate } from "@/lib/utils";

type EventInfo = {
  name: string; description: string; category?: string; startDate: string; endDate: string; startTime: string; endTime: string;
  timezone: string; eventType: "offline"|"online"; venue: string; onlineUrl: string; banner: string;
  organizer: { name: string; email: string; phone: string };
};

function fontClass(font: string) {
  if (font === "Georgia") return "font-serif";
  if (font === "Mono") return "font-mono";
  return "font-sans";
}

export function PageRenderer({ sections, theme, event, preview = false, onRegisterClick }: {
  sections: BuilderSection[];
  theme: LandingTheme;
  event: EventInfo;
  preview?: boolean;
  onRegisterClick?: () => void;
}) {
  const visible = sections.filter((s) => s.visible);
  return (
    <div className={fontClass(theme.fontFamily)} style={{ backgroundColor: theme.backgroundColor, color: "#0f172a" }}>
      {visible.map((section) => (
        <SectionBlock key={section.id} section={section} theme={theme} event={event} preview={preview} onRegisterClick={onRegisterClick} />
      ))}
      {visible.length === 0 && (
        <div className="px-6 py-24 text-center text-sm text-slate-500">No sections yet. Add sections from the left panel.</div>
      )}
    </div>
  );
}

type SectionData = Record<string, unknown>;
function asString(v: unknown, fallback = "") { return typeof v === "string" ? v : fallback; }
function asStringArray(v: unknown): string[] { return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []; }
function asObjArray(v: unknown): Record<string, string>[] { return Array.isArray(v) ? v.filter((x): x is Record<string, string> => !!x && typeof x === "object").map((x) => { const o: Record<string,string> = {}; for (const [k,val] of Object.entries(x)) o[k] = typeof val === "string" ? val : ""; return o; }) : []; }

function SectionBlock({ section, theme, event, preview, onRegisterClick }: { section: BuilderSection; theme: LandingTheme; event: EventInfo; preview: boolean; onRegisterClick?: () => void }) {
  const d = section.data as SectionData;
  const primary = theme.primaryColor || "#0f172a";
  const accent = theme.accentColor || "#f8fafc";

  const wrap = (children: React.ReactNode, className = "") => (
    <section className={`px-6 py-14 sm:py-16 ${className}`} style={{ borderColor: "#e5e7eb" }}>{children}</section>
  );
  const inner = (children: React.ReactNode) => <div className="mx-auto max-w-5xl">{children}</div>;
  const h2 = (text: string) => <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">{text || ""}</h2>;
  const p = (text: string) => <p className="mt-4 text-base leading-7 text-slate-600 whitespace-pre-line">{text || ""}</p>;

  switch (section.type) {
    case "hero": {
      const align = asString(d.align) === "center" ? "text-center items-center" : "text-left items-start";
      return (
        <section className="px-6 py-20 sm:py-28" style={{ background: `linear-gradient(180deg, ${accent} 0%, ${theme.backgroundColor} 100%)` }}>
          <div className={`mx-auto max-w-5xl flex flex-col ${align}`}>
            {event.banner && !preview && (
              <img src={event.banner} alt="" className="mb-8 w-full max-h-[420px] rounded-2xl object-cover border border-slate-200" />
            )}
            <p className="inline-flex rounded-full px-3 py-1 text-xs font-medium mb-5" style={{ backgroundColor: `${primary}10`, color: primary }}>
              {event.category || "Event"}
            </p>
            <h1 className="max-w-3xl text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 leading-[1.1]">
              {asString(d.heading) || event.name}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">{asString(d.subheading) || event.description || ""}</p>
            <div className="mt-8 flex flex-wrap gap-4 text-sm text-slate-600">
              {event.startDate && <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" />{formatDate(event.startDate)}{event.startTime ? ` · ${event.startTime}` : ""}</span>}
              {(event.venue || event.onlineUrl) && <span className="inline-flex items-center gap-2">{event.eventType === "online" ? <Globe className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}{event.eventType === "online" ? "Online event" : event.venue}</span>}
            </div>
            <div className="mt-8">
              {onRegisterClick ? (
                <button onClick={onRegisterClick} className="inline-flex h-11 items-center rounded-lg px-6 text-sm font-medium text-white shadow-sm hover:opacity-95" style={{ backgroundColor: primary }}>
                  {asString(d.ctaText) || "Register now"}
                </button>
              ) : (
                <a href="#register" className="inline-flex h-11 items-center rounded-lg px-6 text-sm font-medium text-white shadow-sm hover:opacity-95" style={{ backgroundColor: primary }}>
                  {asString(d.ctaText) || "Register now"}
                </a>
              )}
            </div>
          </div>
        </section>
      );
    }
    case "about":
      return wrap(inner(<div className="max-w-3xl">{h2(asString(d.heading) || "About the event")}{p(asString(d.body) || event.description)}</div>));
    case "highlights": {
      const items = asStringArray(d.items);
      return wrap(inner(<div>{h2(asString(d.heading) || "Highlights")}<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((it, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-5"><div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg text-sm font-semibold" style={{ backgroundColor: `${primary}10`, color: primary }}>{i + 1}</div><p className="text-sm text-slate-700 leading-6">{it}</p></div>
      ))}</div></div>), "");
    }
    case "schedule": {
      const items = asObjArray(d.items);
      return wrap(inner(<div className="max-w-3xl">{h2(asString(d.heading) || "Schedule")}<div className="mt-8 space-y-4">{items.map((it, i) => (
        <div key={i} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="shrink-0 w-24 text-sm font-medium text-slate-500 flex items-start gap-2"><Clock className="h-4 w-4 mt-0.5" />{it.time || ""}</div>
          <div><p className="text-sm font-medium text-slate-900">{it.title || ""}</p>{it.description && <p className="mt-1 text-sm text-slate-600">{it.description}</p>}</div>
        </div>
      ))}</div></div>), "");
    }
    case "speakers": {
      const speakers = asObjArray(d.speakers);
      return wrap(inner(<div>{h2(asString(d.heading) || "Speakers")}<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{speakers.map((sp, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600 mb-4">{sp.image ? <img src={sp.image} alt="" className="h-12 w-12 rounded-full object-cover" /> : <User className="h-5 w-5" />}</div>
          <p className="font-medium text-slate-900">{sp.name || "Speaker"}</p>
          <p className="text-sm text-slate-500">{sp.title || ""}</p>
          {sp.bio && <p className="mt-3 text-sm leading-6 text-slate-600">{sp.bio}</p>}
        </div>
      ))}</div></div>));
    }
    case "sponsors": {
      const sponsors = asObjArray(d.sponsors);
      return wrap(inner(<div>{h2(asString(d.heading) || "Sponsors")}<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{sponsors.map((sp, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          {sp.logo ? <img src={sp.logo} alt={sp.name || ""} className="mx-auto h-12 object-contain" /> : <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-500 font-semibold">{(sp.name || "S").slice(0,1)}</div>}
          <p className="mt-3 text-sm font-medium text-slate-900">{sp.name}</p>
          {sp.tier && <p className="text-xs text-slate-500">{sp.tier}</p>}
        </div>
      ))}</div></div>));
    }
    case "venue":
      return wrap(inner(<div className="max-w-3xl">{h2(asString(d.heading) || "Venue")}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <div className="flex items-start gap-3"><MapPin className="h-5 w-5 text-slate-400 mt-0.5" /><div><p className="font-medium text-slate-900">{asString(d.venueName) || (event.eventType === "online" ? "Online event" : event.venue) || "Venue TBA"}</p><p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{asString(d.address) || (event.eventType === "offline" ? event.venue : "") || ""}</p></div></div>
          {event.eventType === "online" && event.onlineUrl && <div className="flex items-center gap-3"><Globe className="h-5 w-5 text-slate-400" /><a href={event.onlineUrl} className="text-sm underline" style={{ color: primary }}>{event.onlineUrl}</a></div>}
          {asString(d.mapNote) && <p className="text-sm text-slate-500">{asString(d.mapNote)}</p>}
        </div></div>));
    case "faq": {
      const items = asObjArray(d.items);
      return wrap(inner(<div className="max-w-3xl">{h2(asString(d.heading) || "Frequently asked questions")}<div className="mt-8 space-y-4">{items.map((it, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-5"><p className="font-medium text-slate-900">{it.q}</p><p className="mt-2 text-sm leading-6 text-slate-600">{it.a}</p></div>
      ))}</div></div>));
    }
    case "contact":
      return wrap(inner(<div className="max-w-3xl">{h2(asString(d.heading) || "Contact")}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 space-y-3 text-sm text-slate-700">
          {(asString(d.email) || event.organizer?.email) && <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-slate-400" /><span>{asString(d.email) || event.organizer?.email}</span></div>}
          {(asString(d.phone) || event.organizer?.phone) && <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-slate-400" /><span>{asString(d.phone) || event.organizer?.phone}</span></div>}
          {asString(d.website) && <div className="flex items-center gap-3"><Globe className="h-4 w-4 text-slate-400" /><a href={asString(d.website)} className="underline" style={{ color: primary }}>{asString(d.website)}</a></div>}
        </div></div>));
    case "cta":
      return (
        <section className="px-6 py-16" style={{ backgroundColor: accent }}>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">{asString(d.heading) || "Ready to join?"}</h2>
            <p className="mt-4 text-base text-slate-600">{asString(d.body) || "Save your seat before registrations close."}</p>
            {onRegisterClick ? (
              <button onClick={onRegisterClick} className="mt-8 inline-flex h-11 items-center rounded-lg px-6 text-sm font-medium text-white shadow-sm hover:opacity-95" style={{ backgroundColor: primary }}>
                {asString(d.buttonText) || "Register now"}
              </button>
            ) : (
              <a href="#register" className="mt-8 inline-flex h-11 items-center rounded-lg px-6 text-sm font-medium text-white shadow-sm hover:opacity-95" style={{ backgroundColor: primary }}>
                {asString(d.buttonText) || "Register now"}
              </a>
            )}
          </div>
        </section>
      );
    default:
      return null;
  }
}
