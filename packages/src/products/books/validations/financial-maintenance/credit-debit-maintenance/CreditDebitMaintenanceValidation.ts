import { z } from "zod";
import type { CreditDebitMaintenanceFormErrors, CreditDebitMaintenanceFormValues, CreditDebitMaintenanceRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";

export const CreditDebitMaintenanceFormSchema = z.object({
  memoKind: z.enum(["Credit", "Debit"]),
  memoType: z.string().trim().min(1, "Enter a memo type.").max(150),
  purpose: z.string().trim().min(1, "Enter the purpose.").max(500),
  defaultAccount: z.string().trim().min(1, "Enter a default account.").max(250),
  status: z.enum(["Active", "Inactive"]),
});
export const CreditDebitMaintenanceRecordsSchema = z.array(CreditDebitMaintenanceFormSchema.extend({ id: z.string().min(1) }));

export function validateCreditDebitMaintenanceForm(values: CreditDebitMaintenanceFormValues, records: CreditDebitMaintenanceRecord[], id?: string) {
  const result = CreditDebitMaintenanceFormSchema.safeParse(values);
  const errors: CreditDebitMaintenanceFormErrors = {};
  if (!result.success) for (const issue of result.error.issues) errors[issue.path[0] as keyof CreditDebitMaintenanceFormValues] = issue.message;
  if (records.some((record) => record.id !== id && record.memoKind === values.memoKind && record.memoType.trim().toLowerCase() === values.memoType.trim().toLowerCase())) {
    errors.memoType = "This memo type already exists for the selected Credit / Debit category.";
  }
  return { errors, values: result.success ? result.data : null, isValid: Object.keys(errors).length === 0 };
}
