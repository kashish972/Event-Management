import type { EventDoc } from "@/models/Event";
import type { LandingPageDoc } from "@/models/LandingPage";
import type { RegistrationFormDoc } from "@/models/RegistrationForm";
import type { TicketCategoryDoc } from "@/models/TicketCategory";
import type { RegistrationDoc } from "@/models/Registration";

export function serializeEvent(e: EventDoc) {
  return {
    id: String(e._id),
    organizationId: String(e.organizationId),
    name: e.name,
    slug: e.slug,
    description: e.description || "",
    category: e.category || "General",
    startDate: e.startDate || "",
    endDate: e.endDate || "",
    startTime: e.startTime || "",
    endTime: e.endTime || "",
    timezone: e.timezone || "UTC",
    eventType: e.eventType,
    venue: e.venue || "",
    onlineUrl: e.onlineUrl || "",
    organizer: {
      name: e.organizer?.name || "",
      email: e.organizer?.email || "",
      phone: e.organizer?.phone || "",
    },
    banner: e.banner || "",
    logo: e.logo || "",
    status: e.status,
    registrationOpen: e.registrationOpen ?? true,
    maxRegistrations: e.maxRegistrations ?? 0,
    registrationCount: e.registrationCount ?? 0,
    registrationStart: e.registrationStart || "",
    registrationEnd: e.registrationEnd || "",
    createdAt: (e as unknown as { createdAt?: Date }).createdAt?.toISOString?.() || "",
    updatedAt: (e as unknown as { updatedAt?: Date }).updatedAt?.toISOString?.() || "",
  };
}

export function serializeLandingPage(p: LandingPageDoc | null) {
  if (!p) return null;
  return {
    id: String(p._id),
    eventId: String(p.eventId),
    template: p.template || "default",
    theme: {
      primaryColor: p.theme?.primaryColor || "#111827",
      backgroundColor: p.theme?.backgroundColor || "#ffffff",
      accentColor: p.theme?.accentColor || "#f3f4f6",
      fontFamily: p.theme?.fontFamily || "Inter",
    },
    sections: (p.sections || []).map((s) => ({ id: s.id, type: s.type, visible: s.visible !== false, data: (s.data || {}) as Record<string, unknown> })),
    updatedAt: (p as unknown as { updatedAt?: Date }).updatedAt?.toISOString?.() || "",
  };
}

export function serializeForm(f: RegistrationFormDoc | null) {
  if (!f) return null;
  return {
    id: String(f._id),
    eventId: String(f.eventId),
    fields: (f.fields || []).map((field) => ({
      id: field.id,
      type: field.type,
      label: field.label,
      placeholder: field.placeholder || "",
      required: !!field.required,
      options: field.options || [],
      helpText: field.helpText || "",
    })),
  };
}

export function serializeTicket(t: TicketCategoryDoc) {
  const quantity = t.quantity ?? 0;
  const registeredCount = t.registeredCount ?? 0;
  return {
    id: String(t._id),
    eventId: String(t.eventId),
    name: t.name,
    description: t.description || "",
    quantity,
    registeredCount,
    remaining: Math.max(0, quantity - registeredCount),
    isActive: t.isActive !== false,
  };
}

export function serializeRegistration(r: RegistrationDoc) {
  return {
    id: String(r._id),
    eventId: String(r.eventId),
    organizationId: String(r.organizationId),
    ticketCategoryId: String(r.ticketCategoryId),
    registrationId: r.registrationId,
    participantName: r.participantName || "",
    participantEmail: r.participantEmail || "",
    participantPhone: r.participantPhone || "",
    responses: (r.responses || {}) as Record<string, unknown>,
    status: r.status,
    createdAt: (r as unknown as { createdAt?: Date }).createdAt?.toISOString?.() || "",
  };
}
