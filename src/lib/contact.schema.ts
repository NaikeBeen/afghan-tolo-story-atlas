import { z } from "zod";
import { phoneText } from "./forms";

export const INQUIRY_TYPES = ["general", "product", "wholesale", "distribution", "manufacturer", "equipment", "other"] as const;

export const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.union([z.literal(""), phoneText]),
  organization: z.string().trim().max(160),
  inquiryType: z.enum(INQUIRY_TYPES),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(4000),
  productSlug: z.string().trim().max(120),
  locale: z.enum(["en", "fa", "ps"]),
  /** Honeypot: real visitors leave this empty. */
  website: z.string().max(200),
});

export type ContactInput = z.infer<typeof contactSchema>;
