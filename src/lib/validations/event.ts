import { z } from "zod";

const organizerSchema = z.object({
  name: z.string().max(120).optional().default(""),
  email: z.string().email().optional().or(z.literal("")).default(""),
  phone: z.string().max(30).optional().default(""),
});

export const eventBaseSchema = z.object({
  name: z.string().min(2, "Event name is required").max(160),
  description: z.string().max(5000).optional().default(""),
  category: z.string().max(80).optional().default("General"),
  startDate: z.string().optional().default(""),
  endDate: z.string().optional().default(""),
  startTime: z.string().optional().default(""),
  endTime: z.string().optional().default(""),
  timezone: z.string().optional().default("UTC"),
  eventType: z.enum(["offline", "online"]).default("offline"),
  venue: z.string().max(300).optional().default(""),
  onlineUrl: z.string().url().optional().or(z.literal("")).default(""),
  organizer: organizerSchema.optional().default({ name: "", email: "", phone: "" }),
  banner: z.string().url().optional().or(z.literal("")).default(""),
  logo: z.string().url().optional().or(z.literal("")).default(""),
  registrationOpen: z.boolean().optional().default(true),
  maxRegistrations: z.number().int().min(0).optional().default(0),
  registrationStart: z.string().optional().default(""),
  registrationEnd: z.string().optional().default(""),
  status: z.enum(["draft", "published", "cancelled"]).optional(),
});

export const eventUpdateSchema = eventBaseSchema.partial().extend({
  name: z.string().min(2).max(160).optional(),
});

export type EventInput = z.infer<typeof eventBaseSchema>;
