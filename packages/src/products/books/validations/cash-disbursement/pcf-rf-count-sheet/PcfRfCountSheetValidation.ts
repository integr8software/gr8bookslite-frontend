import { z } from "zod";
import { PcfRfCountSheetMaxQuantity } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type {
  PcfRfCountSheetFormErrors,
  PcfRfCountSheetFormValues,
  PcfRfCountSheetSaveStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";

const ValidatedFields = new Set<keyof PcfRfCountSheetFormErrors>([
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
  custodianPartyId: z.string().trim().min(1, "Select a Custodian."),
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

/** Same rules as the server: a draft may keep a zero authorized amount, but submitting needs one. */
export function validatePcfRfCountSheetForm(
  values: PcfRfCountSheetFormValues,
  status: PcfRfCountSheetSaveStatus = "DRAFT",
): { success: true } | { success: false; errors: PcfRfCountSheetFormErrors; message: string } {
  const schema =
    status === "DRAFT"
      ? PcfRfCountSheetFormSchema
      : PcfRfCountSheetFormSchema.extend({ authorizedFundAmount: z.number().positive("Enter the Authorized Fund Amount.") });
  const result = schema.safeParse(values);
  if (result.success) return { success: true };
  const errors: PcfRfCountSheetFormErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof PcfRfCountSheetFormErrors;
    if (ValidatedFields.has(field) && !errors[field]) errors[field] = issue.message;
  }
  return { success: false, errors, message: result.error.issues[0]?.message ?? "Check the count sheet details." };
}
