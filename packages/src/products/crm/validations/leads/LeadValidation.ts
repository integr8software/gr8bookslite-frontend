import { z } from "zod";
import type { LeadFormValues } from "../../types/leads/LeadTypes";

export const LeadFormSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters."),
  contactPerson: z
    .string()
    .trim()
    .min(2, "Contact person name must be at least 2 characters."),
  position: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Please enter a valid email address.",
    }),
  contactNo: z.string().trim().optional(),
  address: z.string().trim().optional(),
  status: z.enum([
    "NEW",
    "CONTACTED",
    "QUALIFIED",
    "PROPOSAL",
    "NEGOTIATION",
    "CONVERTED",
    "UNQUALIFIED",
  ]),
  source: z.enum([
    "WEBSITE",
    "FACEBOOK",
    "REFERRAL",
    "EMAIL_CAMPAIGN",
    "COLD_CALL",
    "EVENT",
    "OTHER",
  ]),
  customSource: z.string().trim().optional(),
  estimatedValue: z.coerce.number().min(0, "Value cannot be negative.").optional(),
  assignedToName: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export type LeadFieldErrors = Partial<Record<keyof LeadFormValues, string>>;

export function validateLeadForm(values: LeadFormValues): {
  isValid: boolean;
  errors: LeadFieldErrors;
} {
  const result = LeadFormSchema.safeParse(values);

  if (result.success) {
    return { isValid: true, errors: {} };
  }

  const errors: LeadFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof LeadFormValues;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return { isValid: false, errors };
}
