import type { BuilderSection, FormField, LandingTheme } from "@/types";
import { nanoid } from "nanoid";

const id = () => nanoid(10);

export const defaultTheme: LandingTheme = {
  primaryColor: "#0f172a",
  backgroundColor: "#ffffff",
  accentColor: "#f8fafc",
  fontFamily: "Inter",
};

export type LandingTemplateId = "default" | "spotlight" | "conference";

export function templatePresets(name = "Your Event"): Record<LandingTemplateId, { theme: LandingTheme; sections: BuilderSection[] }> {
  return {
    default: {
      theme: { primaryColor: "#0f172a", backgroundColor: "#ffffff", accentColor: "#f8fafc", fontFamily: "Inter" },
      sections: defaultLandingSections(name),
    },
    spotlight: {
      theme: { primaryColor: "#7c3aed", backgroundColor: "#ffffff", accentColor: "#faf5ff", fontFamily: "Inter" },
      sections: [
        { id: id(), type: "hero", visible: true, data: { heading: name, subheading: "A focused experience for people who care about what’s next.", ctaText: "Save my seat", align: "center" } },
        { id: id(), type: "highlights", visible: true, data: { heading: "Why attend", items: ["Curated sessions", "Hands-on learning", "Meaningful networking"] } },
        { id: id(), type: "speakers", visible: true, data: { heading: "Featured speakers", speakers: [{ name: "Speaker Name", title: "Role / Company", bio: "Short bio." }] } },
        { id: id(), type: "schedule", visible: true, data: { heading: "Agenda", items: [{ time: "10:00 AM", title: "Opening" }, { time: "11:30 AM", title: "Featured session" }] } },
        { id: id(), type: "venue", visible: true, data: { heading: "Where", venueName: "", address: "", mapNote: "" } },
        { id: id(), type: "cta", visible: true, data: { heading: "Spots are limited", body: "Register now to reserve your free ticket.", buttonText: "Register now" } },
      ],
    },
    conference: {
      theme: { primaryColor: "#0f766e", backgroundColor: "#ffffff", accentColor: "#f0fdfa", fontFamily: "Georgia" },
      sections: [
        { id: id(), type: "hero", visible: true, data: { heading: name, subheading: "Learn, connect, and build with the community.", ctaText: "Get your pass", align: "left" } },
        { id: id(), type: "about", visible: true, data: { heading: "About the conference", body: "Share the mission, audience, and outcomes of your event." } },
        { id: id(), type: "schedule", visible: true, data: { heading: "Program schedule", items: [{ time: "09:00 AM", title: "Registration" }, { time: "10:00 AM", title: "Keynote" }, { time: "01:00 PM", title: "Workshops" }] } },
        { id: id(), type: "speakers", visible: true, data: { heading: "Speakers", speakers: [{ name: "Speaker Name", title: "Title", bio: "Bio" }] } },
        { id: id(), type: "sponsors", visible: true, data: { heading: "Sponsors", sponsors: [{ name: "Sponsor name", tier: "Partner" }] } },
        { id: id(), type: "faq", visible: true, data: { heading: "FAQs", items: [{ q: "Is this free?", a: "Yes, registration is free." }] } },
        { id: id(), type: "contact", visible: true, data: { heading: "Contact", email: "", phone: "", website: "" } },
        { id: id(), type: "cta", visible: true, data: { heading: "Join us", body: "Secure your place today.", buttonText: "Register now" } },
      ],
    },
  };
}

export function defaultLandingSections(eventName = "Your Event"): BuilderSection[] {
  return [
    { id: id(), type: "hero", visible: true, data: { heading: eventName, subheading: "Join us for an experience worth remembering.", ctaText: "Register now", align: "left" } },
    { id: id(), type: "about", visible: true, data: { heading: "About the event", body: "Share what makes this event special, who should attend, and what participants will gain." } },
    { id: id(), type: "highlights", visible: true, data: { heading: "Highlights", items: ["Insightful sessions", "Great networking", "Practical takeaways"] } },
    { id: id(), type: "schedule", visible: true, data: { heading: "Schedule", items: [{ time: "10:00 AM", title: "Opening" }, { time: "11:00 AM", title: "Main session" }] } },
    { id: id(), type: "speakers", visible: true, data: { heading: "Speakers", speakers: [{ name: "Speaker Name", title: "Role / Company", bio: "Short bio." }] } },
    { id: id(), type: "venue", visible: true, data: { heading: "Venue", venueName: "", address: "", mapNote: "Add venue or joining details." } },
    { id: id(), type: "faq", visible: true, data: { heading: "FAQs", items: [{ q: "Is registration free?", a: "Yes, tickets are free unless stated otherwise." }] } },
    { id: id(), type: "cta", visible: true, data: { heading: "Ready to join?", body: "Save your seat before registrations close.", buttonText: "Register now" } },
  ];
}

export function defaultFormFields(): FormField[] {
  return [
    { id: "full_name", type: "short_text", label: "Full name", placeholder: "Jane Doe", required: true },
    { id: "email", type: "email", label: "Email address", placeholder: "jane@example.com", required: true },
    { id: "phone", type: "phone", label: "Phone number", placeholder: "+1 555 000 0000", required: true },
  ];
}

export function makeSection(type: BuilderSection["type"]): BuilderSection {
  const base = { id: id(), type, visible: true } as BuilderSection;
  const map: Record<string, Record<string, unknown>> = {
    hero: { heading: "Event title", subheading: "A short compelling description.", ctaText: "Register now", align: "left" },
    about: { heading: "About the event", body: "Describe your event." },
    highlights: { heading: "Highlights", items: ["Highlight one", "Highlight two"] },
    schedule: { heading: "Schedule", items: [{ time: "09:00 AM", title: "Session title" }] },
    speakers: { heading: "Speakers", speakers: [{ name: "Name", title: "Title", bio: "Bio" }] },
    sponsors: { heading: "Sponsors", sponsors: [{ name: "Sponsor name", tier: "Partner" }] },
    venue: { heading: "Venue", venueName: "", address: "", mapNote: "" },
    faq: { heading: "FAQs", items: [{ q: "Question?", a: "Answer." }] },
    contact: { heading: "Contact", email: "", phone: "", website: "" },
    cta: { heading: "Ready to join?", body: "Register before seats run out.", buttonText: "Register now" },
  };
  return { ...base, data: map[type] || {} };
}
