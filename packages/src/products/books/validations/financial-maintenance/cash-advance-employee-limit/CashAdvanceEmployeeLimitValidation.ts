import { CashAdvanceLimitTextSchema } from "@gr8books/frontend/products/books/validations/financial-maintenance/CashAdvanceLimitValidation";

export type EmployeeCashAdvanceLimitTextResult = { success: true; value: number | null } | { success: false; error: string };

/** Parses an inline or bulk limit entry. Blank means "no limit" (`null`). */
export function parseEmployeeCashAdvanceLimitText(text: string): EmployeeCashAdvanceLimitTextResult {
  const result = CashAdvanceLimitTextSchema.safeParse(text);
  return result.success
    ? { success: true, value: result.data }
    : { success: false, error: result.error.issues[0]?.message ?? "Enter a valid Cash Advance limit." };
}
