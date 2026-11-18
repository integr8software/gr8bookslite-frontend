import { z } from "zod";

export const CashAdvanceReleaseReasonSchema = z
  .string()
  .trim()
  .min(10, "Explain why this additional release is intentional (at least 10 characters).")
  .max(500, "Reason must be 500 characters or fewer.");

export function validateCashAdvanceReleaseReason(reason: string): string | null {
  const result = CashAdvanceReleaseReasonSchema.safeParse(reason);
  return result.success ? null : (result.error.issues[0]?.message ?? "Enter a reason.");
}
