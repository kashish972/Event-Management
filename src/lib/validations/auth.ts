import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Organization name is required").max(120),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(7, "Phone is required").max(30),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  description: z.string().max(2000).optional().default(""),
  logo: z.string().url().optional().or(z.literal("")).default(""),
});

export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
