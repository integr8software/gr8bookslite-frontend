import { z } from "zod";

export const OpportunityFormSchema = z.object({
  title: z.string().trim().min(1, "Opportunity title is required").max(255),
  description: z.string().trim().max(1000).optional(),
  accountName: z.string().trim().min(1, "Account name is required").max(255),
  contactPerson: z.string().trim().max(255).optional(),
  contactEmail: z.string().trim().email("Invalid email format").max(255).optional().or(z.literal("")),
  contactPhone: z.string().trim().max(50).optional(),
  stage: z.enum([
    "DISCOVERY",
    "QUALIFICATION",
    "PROPOSAL",
    "NEGOTIATION",
    "CLOSED_WON",
    "CLOSED_LOST",
  ]),
  stageId: z.string().optional(),
  customStageName: z.string().optional(),
  productName: z.string().optional(),
  type: z.enum([
    "NEW_BUSINESS",
    "EXISTING_BUSINESS",
    "UPSELL",
    "RENEWAL",
  ]),
  amount: z.coerce.number().min(0, "Amount must be positive"),
  probability: z.coerce.number().min(0).max(100),
  expectedCloseDate: z.string().optional(),
  assignedToName: z.string().trim().max(255).optional(),
  notes: z.string().trim().max(2000).optional(),
  winLossReason: z.string().trim().max(255).optional(),
  competitionNotes: z.string().trim().max(2000).optional(),
});

export type OpportunityFormValues = {
  title: string;
  description: string;
  accountName: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  stage: "DISCOVERY" | "QUALIFICATION" | "PROPOSAL" | "NEGOTIATION" | "CLOSED_WON" | "CLOSED_LOST";
  stageId?: string;
  customStageName?: string;
  productName?: string;
  type: "NEW_BUSINESS" | "EXISTING_BUSINESS" | "UPSELL" | "RENEWAL";
  amount: number;
  probability: number;
  expectedCloseDate: string;
  assignedToName: string;
  notes: string;
  winLossReason: string;
  competitionNotes: string;
};

export type OpportunityFieldErrors = Partial<Record<keyof OpportunityFormValues, string>>;

export function validateOpportunityForm(values: OpportunityFormValues): {
  isValid: boolean;
  errors: OpportunityFieldErrors;
} {
  const errors: OpportunityFieldErrors = {};

  if (!values.title?.trim()) {
    errors.title = "Opportunity title is required.";
  }
  if (!values.accountName?.trim()) {
    errors.accountName = "Account name is required.";
  }
  if (values.amount < 0) {
    errors.amount = "Deal amount cannot be negative.";
  }
  if (values.probability < 0 || values.probability > 100) {
    errors.probability = "Probability must be between 0 and 100%.";
  }
  if (values.contactEmail && values.contactEmail.trim() !== "") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(values.contactEmail)) {
      errors.contactEmail = "Invalid email format.";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
