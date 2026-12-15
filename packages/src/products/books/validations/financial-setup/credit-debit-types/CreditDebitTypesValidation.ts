import { z } from "zod";
import type { CreditDebitTypesFormErrors, CreditDebitTypesFormValues, CreditDebitTypesRecord } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";

export const CreditDebitTypesFormSchema = z.object({
  memoKind: z.enum(["Credit", "Debit"]),
  memoType: z.string().trim().min(1, "Enter a memo type.").max(150),
  purpose: z.string().trim().min(1, "Enter the purpose.").max(500),
  defaultAccount: z.string().trim().min(1, "Enter a default account.").max(250),
  status: z.enum(["Active", "Inactive"]),
});
export const CreditDebitTypesRecordsSchema = z.array(CreditDebitTypesFormSchema.extend({ id: z.string().min(1) }));

export function validateCreditDebitTypesForm(values: CreditDebitTypesFormValues, records: CreditDebitTypesRecord[], id?: string) {
  const result = CreditDebitTypesFormSchema.safeParse(values);
  const errors: CreditDebitTypesFormErrors = {};
  if (!result.success) for (const issue of result.error.issues) errors[issue.path[0] as keyof CreditDebitTypesFormValues] = issue.message;
  if (records.some((record) => record.id !== id && record.memoKind === values.memoKind && record.memoType.trim().toLowerCase() === values.memoType.trim().toLowerCase())) {
    errors.memoType = "This memo type already exists for the selected Credit / Debit category.";
  }
  return { errors, values: result.success ? result.data : null, isValid: Object.keys(errors).length === 0 };
}
