import { z } from "zod";
import {
  DisbursementTypeStatusOptions,
  DisbursementTypeTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/disbursement-types/DisbursementTypeConstants";
import type {
  DisbursementTypeFormErrors,
  DisbursementTypeFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes";

const DisbursementTypeTypeValues = DisbursementTypeTypeOptions.map((option) => option.value);

export const DisbursementTypeFormValidationSchema = z.object({
  type: z.enum(DisbursementTypeTypeValues, {
    message: "Disbursement Type Type is required.",
  }),
  disbursementTypeName: z
    .string()
    .trim()
    .min(1, "Expense/Disbursement Type Name is required.")
    .max(250, "Expense/Disbursement Type Name must be 250 characters or fewer."),
  description: z.string().trim().max(500, "Description must be 500 characters or fewer."),
  status: z.enum(DisbursementTypeStatusOptions, {
    message: "Status is required.",
  }),
  expenseCoaId: z.string().trim().min(1, "Account Title is required."),
});

export function validateDisbursementTypeForm(values: DisbursementTypeFormValues): DisbursementTypeFormErrors {
  const result = DisbursementTypeFormValidationSchema.safeParse(values);

  return result.success ? {} : mapDisbursementTypeIssues(result.error.issues);
}

function mapDisbursementTypeIssues(issues: z.ZodIssue[]) {
  return issues.reduce<DisbursementTypeFormErrors>((errors, issue) => {
    const field = issue.path[0] as keyof DisbursementTypeFormValues | undefined;

    if (field && !errors[field]) {
      errors[field] = issue.message;
    }

    return errors;
  }, {});
}
