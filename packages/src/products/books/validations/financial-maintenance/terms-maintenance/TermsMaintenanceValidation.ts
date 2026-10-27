import { z } from "zod";
import {
  TermsMaintenanceDatemodeOptions,
  TermsMaintenanceStatusOptions,
  TermsMaintenanceTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/terms-maintenance/TermsMaintenanceConstants";
import type {
  TermsMaintenanceFormErrors,
  TermsMaintenanceFormValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";

const TermsMaintenanceFormSchema = z
  .object({
    name: z.string().trim().min(1, "Enter a name.").max(150, "Name must be 150 characters or fewer."),
    termType: z.enum(TermsMaintenanceTypeOptions, { message: "Select a term type." }),
    description: z.string().trim().max(500, "Description must be 500 characters or fewer."),
    datemode: z.enum(TermsMaintenanceDatemodeOptions, { message: "Select a datemode." }),
    period: z
      .string()
      .trim()
      .min(1, "Enter a period.")
      .refine((value) => /^\d+$/.test(value), "Enter a whole-number period of 0 or greater."),
    status: z.enum(TermsMaintenanceStatusOptions, { message: "Select a status." }),
    downpayment: z
      .string()
      .optional()
      .refine((value) => !value || Number(value) >= 0, "Downpayment must be zero or greater."),
    downpaymentType: z.enum(["PERCENTAGE", "AMOUNT"]),
  })
  .superRefine((data, context) => {
    const downpayment = data.downpayment?.trim() ?? "";
    if (downpayment && (!Number.isFinite(Number(downpayment)) || Number(downpayment) < 0)) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["downpayment"], message: "Enter a valid downpayment amount." });
    }
    if (data.downpaymentType === "PERCENTAGE" && downpayment && Number(downpayment) > 100) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["downpayment"], message: "Percentage downpayment cannot exceed 100%." });
    }
    if (data.termType === "CREDIT" && Number(data.period) < 1) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["period"], message: "Credit terms must have a period of 1 or greater." });
    }
  });

export function validateTermsMaintenanceForm(values: TermsMaintenanceFormValues): TermsMaintenanceFormErrors {
  const errors: TermsMaintenanceFormErrors = {};
  const result = TermsMaintenanceFormSchema.safeParse(values);
  if (result.success) return errors;
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof TermsMaintenanceFormValues | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}
