import { z } from "zod";
import type { CashAdvanceTypeDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-type/CashAdvanceTypeTypes";
import { CashAdvanceLimitTextSchema } from "@gr8books/frontend/products/books/validations/financial-maintenance/CashAdvanceLimitValidation";

export const CashAdvanceTypeStatusSchema = z.enum(["ACTIVE", "INACTIVE"], { message: "Status is required." });
export const CashAdvanceTypeDueDateBasisSchema = z.enum(["CASH_RELEASE", "ACTUAL_ARRIVAL"], { message: "Select a valid Due Date Basis." });

const NullableIdSchema = z
  .string()
  .trim()
  .nullable()
  .transform((value) => value || null);

export function createCashAdvanceTypeFormSchema({ requireCode }: { requireCode: boolean }) {
  return z.object({
    code: requireCode
      ? z.string().trim().min(1, "Enter a Cash Advance Type Code.").max(120, "Cash Advance Type Code must be 120 characters or fewer.")
      : z.string().trim().max(120, "Cash Advance Type Code must be 120 characters or fewer."),
    name: z.string().trim().min(1, "Enter a Cash Advance Type name.").max(150, "Cash Advance Type name must be 150 characters or fewer."),
    description: z
      .string()
      .trim()
      .max(500, "Description must be 500 characters or fewer.")
      .nullable()
      .transform((value) => value ?? ""),
    advanceDisbursementTypeId: z.string({ error: "Select an Advance Disbursement Type." }).trim().min(1, "Select an Advance Disbursement Type."),
    liquidationTermId: NullableIdSchema,
    limitText: CashAdvanceLimitTextSchema,
    dueDateBasis: CashAdvanceTypeDueDateBasisSchema.nullable(),
    defaultPaymentTypeId: NullableIdSchema,
    defaultDisbursementMethod: z.enum(["CASH"]).nullable().catch(null),
    status: CashAdvanceTypeStatusSchema,
  });
}

export type CashAdvanceTypeFormValues = z.output<ReturnType<typeof createCashAdvanceTypeFormSchema>>;

export function validateCashAdvanceTypeForm(
  draft: CashAdvanceTypeDraft,
  options: { requireCode: boolean },
): { success: true; data: CashAdvanceTypeFormValues } | { success: false; error: string } {
  const result = createCashAdvanceTypeFormSchema(options).safeParse(draft);
  return result.success
    ? { success: true, data: result.data }
    : { success: false, error: result.error.issues[0]?.message ?? "Check the Cash Advance Type details." };
}
