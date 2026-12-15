import { z } from "zod";
import { PcfRfCountSheetMaxQuantity } from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { PcfRfCountSheetResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  PcfRfCountSheetFormErrors,
  PcfRfCountSheetFormValues,
  PcfRfCountSheetSaveStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";

const ValidatedFields = new Set<keyof PcfRfCountSheetFormErrors>([
  "sheetNo",
  "countDate",
  "countTime",
  "fundId",
  "fundType",
  "denominations",
  "incomingCustodianPartyId",
]);

export const PcfRfCountSheetFormSchema = z.object({
  fundType: z.enum(["PETTY_CASH", "REVOLVING_FUND"], { message: "Select Petty Cash or Revolving Fund." }),
  countDate: z.string().trim().min(1, "Enter the date of count."),
  countTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter the time of count."),
  fundId: z.string().trim().min(1, "Select the fund to count."),
  denominations: z.array(
    z.object({
      denomination: z.number().positive(),
      quantity: z
        .number()
        .int("Denomination quantities must be whole numbers.")
        .min(0, "Denomination quantities cannot be negative.")
        .max(PcfRfCountSheetMaxQuantity, "Denomination quantity is too large."),
    }),
  ),
});

/** Manual numbering: the server treats a temporary (TMP-) number as no number and rejects the submit. */
const ManualSheetNoSchema = z
  .string()
  .trim()
  .min(1, "Enter the Sheet No.")
  .refine((sheetNo) => !sheetNo.includes("TMP-"), "Enter the Sheet No.; a temporary number cannot be submitted.");

/**
 * Same rules as the server: a sheet counts one fund, and under manual numbering submitting needs a real sheet number.
 * The authorized amount comes from the fund, so it is not entered.
 */
export function validatePcfRfCountSheetForm(
  values: PcfRfCountSheetFormValues,
  status: PcfRfCountSheetSaveStatus = PcfRfCountSheetResponseDtoStatus.DRAFT,
  options: { isManualNumbering?: boolean } = {},
): { success: true } | { success: false; errors: PcfRfCountSheetFormErrors; message: string } {
  const schema =
    status === PcfRfCountSheetResponseDtoStatus.DRAFT
      ? PcfRfCountSheetFormSchema
      : PcfRfCountSheetFormSchema.extend(options.isManualNumbering ? { sheetNo: ManualSheetNoSchema } : {});
  const result = schema.safeParse(values);
  // A turnover count names who takes over (decision 2026-11-28, round 2); the server also checks it is a different, active employee.
  if (result.success && values.countPurpose === "TURNOVER" && !values.incomingCustodianPartyId.trim()) {
    const message = "Select the incoming custodian for the turnover count.";
    return { success: false, errors: { incomingCustodianPartyId: message }, message };
  }
  // Decision 2026-12-02: a check counts only when the counter confirms it is physically held (the server checks too).
  if (result.success && status !== PcfRfCountSheetResponseDtoStatus.DRAFT && values.onHandCheckKeys.length > 0 && !values.onHandChecksConfirmed) {
    return { success: false, errors: {}, message: "Confirm that the checks marked on hand are physically held." };
  }
  if (result.success) return { success: true };
  const errors: PcfRfCountSheetFormErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof PcfRfCountSheetFormErrors;
    if (ValidatedFields.has(field) && !errors[field]) errors[field] = issue.message;
  }
  return { success: false, errors, message: result.error.issues[0]?.message ?? "Check the count sheet details." };
}

/** Excess kept in the fund: a total from 0 (reverses the retention) up to the recognized excess not returned. */
export function validatePcfRfExcessRetention(amount: string, maxAmount: number): { success: true; amount: number } | { success: false; message: string } {
  const result = z.coerce
    .number({ message: "Enter the amount to keep in the fund." })
    .min(0, "The amount cannot be negative.")
    .max(maxAmount, `Only ${maxAmount.toFixed(2)} of the recognized excess can be kept.`)
    .safeParse(amount.trim() === "" ? Number.NaN : amount);
  return result.success ? { success: true, amount: Math.round(result.data * 100) / 100 } : { success: false, message: result.error.issues[0]?.message ?? "Check the amount." };
}
