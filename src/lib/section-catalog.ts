import type { BuilderSectionType } from "@/types";

export const SECTION_CATALOG: { type: BuilderSectionType; label: string; description: string }[] = [
  { type: "hero", label: "Hero", description: "Main banner with title and call to action" },
  { type: "about", label: "About the Event", description: "Describe the event and its purpose" },
  { type: "highlights", label: "Highlights", description: "Key benefits or features" },
  { type: "schedule", label: "Schedule", description: "Timeline of sessions" },
  { type: "speakers", label: "Speakers / Guests", description: "Featured speakers" },
  { type: "sponsors", label: "Sponsors", description: "Sponsor logos/names" },
  { type: "venue", label: "Venue Details", description: "Location or online joining info" },
  { type: "faq", label: "FAQs", description: "Common questions" },
  { type: "contact", label: "Contact Information", description: "Organizer contact details" },
  { type: "cta", label: "Registration CTA", description: "Final call to register" },
];
