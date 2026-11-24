import { z } from "zod";
import { PcfRfCountSheetMaxQuantity } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type {
  PcfRfCountSheetFormErrors,
  PcfRfCountSheetFormValues,
  PcfRfCountSheetSaveStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";

const ValidatedFields = new Set<keyof PcfRfCountSheetFormErrors>([
  "sheetNo",
  "countDate",
  "countTime",
  "custodianPartyId",
  "fundType",
  "authorizedFundAmount",
  "denominations",
]);

export const PcfRfCountSheetFormSchema = z.object({
  fundType: z.enum(["PETTY_CASH", "REVOLVING_FUND"], { message: "Select Petty Cash or Revolving Fund." }),
  countDate: z.string().trim().min(1, "Enter the date of count."),
  countTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter the time of count."),
  custodianPartyId: z.string().trim().min(1, "Select a Custodian Name."),
  authorizedFundAmount: z.number().min(0, "The Authorized Fund Amount cannot be negative."),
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
 * Same rules as the server: a draft may keep a zero authorized amount, but submitting needs one,
 * and under manual numbering submitting needs a real sheet number.
 */
export function validatePcfRfCountSheetForm(
  values: PcfRfCountSheetFormValues,
  status: PcfRfCountSheetSaveStatus = "DRAFT",
  options: { isManualNumbering?: boolean } = {},
): { success: true } | { success: false; errors: PcfRfCountSheetFormErrors; message: string } {
  const schema =
    status === "DRAFT"
      ? PcfRfCountSheetFormSchema
      : PcfRfCountSheetFormSchema.extend({
          authorizedFundAmount: z.number().positive("Enter the Authorized Fund Amount."),
          ...(options.isManualNumbering ? { sheetNo: ManualSheetNoSchema } : {}),
        });
  const result = schema.safeParse(values);
  if (result.success) return { success: true };
  const errors: PcfRfCountSheetFormErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof PcfRfCountSheetFormErrors;
    if (ValidatedFields.has(field) && !errors[field]) errors[field] = issue.message;
  }
  return { success: false, errors, message: result.error.issues[0]?.message ?? "Check the count sheet details." };
}
