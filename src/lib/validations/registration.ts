import { z } from "zod";

export const publicRegistrationSchema = z.object({
  slug: z.string().min(1),
  ticketCategoryId: z.string().min(1, "Ticket category is required"),
  responses: z.record(z.string(), z.unknown()).default({}),
});
