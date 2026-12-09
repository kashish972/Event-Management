import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { LandingPage } from "@/models/LandingPage";
import { RegistrationForm } from "@/models/RegistrationForm";
import { TicketCategory } from "@/models/TicketCategory";
import { PageRenderer } from "@/components/page-builder/page-renderer";
import { RegistrationSection } from "@/components/registration/registration-section";
import { serializeEvent, serializeForm, serializeLandingPage, serializeTicket } from "@/lib/serializers";
import { CalendarDays, MapPin, Globe } from "lucide-react";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PublicEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connectDB();
  const event = await Event.findOne({ slug: slug.toLowerCase() }).lean();
  if (!event || event.status !== "published") notFound();

  const [landing, form, tickets] = await Promise.all([
    LandingPage.findOne({ eventId: event._id }).lean(),
    RegistrationForm.findOne({ eventId: event._id }).lean(),
    TicketCategory.find({ eventId: event._id, isActive: true }).sort({ createdAt: 1 }).lean(),
  ]);

  const eventInfo = serializeEvent(event as never);
  const landingData = serializeLandingPage(landing as never);
  const formData = serializeForm(form as never);
  const ticketData = (tickets as never[]).map((t) => serializeTicket(t as never));

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{eventInfo.name}</p>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              {eventInfo.startDate && <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{formatDate(eventInfo.startDate)}</span>}
              <span className="inline-flex items-center gap-1">{eventInfo.eventType === "online" ? <Globe className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}{eventInfo.eventType === "online" ? "Online" : (eventInfo.venue || "In person")}</span>
            </div>
          </div>
          <a href="#register" className="inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-white hover:opacity-95" style={{ backgroundColor: landingData?.theme?.primaryColor || "#0f172a" }}>
            Register
          </a>
        </div>
      </header>

      <PageRenderer
        sections={(landingData?.sections || []) as unknown as import("@/types").BuilderSection[]}
        theme={landingData?.theme || { primaryColor: "#0f172a", backgroundColor: "#ffffff", accentColor: "#f8fafc", fontFamily: "Inter" }}
        event={eventInfo}
      />

      <section id="register" className="border-t border-slate-200 bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-5xl grid gap-8 lg:grid-cols-[1fr_420px]">
          <div>
            <p className="text-sm font-medium text-slate-500">Registration</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Save your spot</h2>
            <p className="mt-3 text-slate-600">Complete the form to register for this event. Tickets are free.</p>
            <div className="mt-8 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-semibold text-slate-900">Event details</h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-slate-500">Date</dt><dd className="text-slate-900">{formatDate(eventInfo.startDate) || "TBD"}{eventInfo.startTime ? ` · ${eventInfo.startTime}` : ""}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-slate-500">Location</dt><dd className="text-slate-900 text-right">{eventInfo.eventType === "online" ? (eventInfo.onlineUrl || "Online") : (eventInfo.venue || "TBD")}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-slate-500">Capacity</dt><dd className="text-slate-900">{eventInfo.maxRegistrations > 0 ? `${Math.max(0, eventInfo.maxRegistrations - (eventInfo.registrationCount || 0))} of ${eventInfo.maxRegistrations} remaining` : "Open"}</dd></div>
                </dl>
              </div>
            </div>
          </div>
          <RegistrationSection
            slug={eventInfo.slug}
            eventName={eventInfo.name}
            primaryColor={landingData?.theme?.primaryColor || "#0f172a"}
            fields={formData?.fields || []}
            tickets={ticketData}
            registrationOpen={eventInfo.registrationOpen}
            status={eventInfo.status}
            registrationStart={eventInfo.registrationStart}
            registrationEnd={eventInfo.registrationEnd}
            maxRegistrations={eventInfo.maxRegistrations}
            registrationCount={eventInfo.registrationCount}
          />
        </div>
      </section>
      <footer className="border-t border-slate-200 px-6 py-8 text-center text-sm text-slate-500">
        Powered by <span className="font-medium text-slate-700">Evently</span>
      </footer>
    </div>
  );
}
