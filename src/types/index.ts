export type OrgSession = { orgId: string; email: string; name: string };

export type EventStatus = "draft" | "published" | "cancelled";
export type EventType = "offline" | "online";

export type BuilderSectionType =
  | "hero"
  | "about"
  | "highlights"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faq"
  | "contact"
  | "cta";

export type BuilderSection = {
  id: string;
  type: BuilderSectionType;
  visible: boolean;
  data: Record<string, unknown>;
};

export type LandingTheme = {
  primaryColor: string;
  backgroundColor: string;
  accentColor: string;
  fontFamily: string;
};

export type FieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "phone"
  | "number"
  | "dropdown"
  | "radio"
  | "checkbox"
  | "date"
  | "url"
  | "file";

export type FormField = {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  helpText?: string;
};

export type PublicEventPayload = {
  event: {
    id: string;
    name: string;
    slug: string;
    description: string;
    category: string;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
    timezone: string;
    eventType: EventType;
    venue: string;
    onlineUrl: string;
    organizer: { name: string; email: string; phone: string };
    banner: string;
    logo: string;
    status: EventStatus;
    registrationOpen: boolean;
    maxRegistrations: number;
    registrationCount: number;
    registrationStart: string;
    registrationEnd: string;
  };
  landingPage: { sections: BuilderSection[]; theme: LandingTheme; template: string } | null;
  form: { fields: FormField[] } | null;
  tickets: Array<{
    id: string;
    name: string;
    description: string;
    quantity: number;
    registeredCount: number;
    remaining: number;
    isActive: boolean;
  }>;
};
