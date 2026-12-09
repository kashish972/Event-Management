import { z } from "zod";

export const formFieldSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["short_text","long_text","email","phone","number","dropdown","radio","checkbox","date","url","file"]),
  label: z.string().min(1, "Label is required").max(120),
  placeholder: z.string().max(200).optional().default(""),
  required: z.boolean().default(false),
  options: z.array(z.string().min(1)).optional().default([]),
  helpText: z.string().max(300).optional().default(""),
}).superRefine((field, ctx) => {
  if (["dropdown", "radio", "checkbox"].includes(field.type) && (!field.options || field.options.length === 0)) {
    ctx.addIssue({ code: "custom", message: "Options are required for choice fields", path: ["options"] });
  }
});

export const registrationFormSchema = z.object({
  fields: z.array(formFieldSchema).min(1, "At least one field is required"),
});
