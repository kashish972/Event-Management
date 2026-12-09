import { z } from "zod";

export const ticketCategorySchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional().default(""),
  quantity: z.number().int().min(0),
  isActive: z.boolean().optional().default(true),
});

export const ticketCategoriesSchema = z.object({
  categories: z.array(ticketCategorySchema).min(1, "At least one ticket category is required"),
});
