import { z } from "zod";

export const sectionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["hero","about","highlights","schedule","speakers","sponsors","venue","faq","contact","cta"]),
  visible: z.boolean().default(true),
  data: z.record(z.string(), z.unknown()).default({}),
});

export const themeSchema = z.object({
  primaryColor: z.string().default("#111827"),
  backgroundColor: z.string().default("#ffffff"),
  accentColor: z.string().default("#f3f4f6"),
  fontFamily: z.string().default("Inter"),
});

export const landingPageSchema = z.object({
  template: z.string().default("default"),
  sections: z.array(sectionSchema).default([]),
  theme: themeSchema.default({ primaryColor: "#111827", backgroundColor: "#ffffff", accentColor: "#f3f4f6", fontFamily: "Inter" }),
});
