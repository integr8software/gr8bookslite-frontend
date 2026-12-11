import { z } from "zod";
import {
  PaymentTermsDatemodeOptions,
  PaymentTermsStatusOptions,
  PaymentTermsTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";
import type {
  PaymentTermsFormErrors,
  PaymentTermsFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";

const PaymentTermsFormSchema = z
  .object({
    name: z.string().trim().min(1, "Enter a name.").max(150, "Name must be 150 characters or fewer."),
    termType: z.enum(PaymentTermsTypeOptions, { message: "Select a term type." }),
    description: z.string().trim().max(500, "Description must be 500 characters or fewer."),
    datemode: z.enum(PaymentTermsDatemodeOptions, { message: "Select a datemode." }),
    period: z
      .string()
      .trim()
      .min(1, "Enter a period.")
      .refine((value) => /^\d+$/.test(value), "Enter a whole-number period of 0 or greater."),
    status: z.enum(PaymentTermsStatusOptions, { message: "Select a status." }),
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

export function validatePaymentTermsForm(values: PaymentTermsFormValues): PaymentTermsFormErrors {
  const errors: PaymentTermsFormErrors = {};
  const result = PaymentTermsFormSchema.safeParse(values);
  if (result.success) return errors;
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof PaymentTermsFormValues | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}
