import { z } from "zod";
import { PcfRfCountSheetMaxQuantity } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type {
  PcfRfCountSheetFormErrors,
  PcfRfCountSheetFormValues,
} from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";

export const PcfRfCountSheetFormSchema = z.object({
  fundType: z.enum(["PETTY_CASH", "REVOLVING_FUND"], { message: "Select Petty Cash or Revolving Fund." }),
  fundId: z.string().trim().min(1, "Select a Fund."),
  countDate: z.string().trim().min(1, "Enter the count date."),
  countTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter the count time."),
  custodianPartyId: z.string().trim().min(1, "Select a Custodian."),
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

export function validatePcfRfCountSheetForm(values: PcfRfCountSheetFormValues): { success: true } | { success: false; errors: PcfRfCountSheetFormErrors; message: string } {
  const result = PcfRfCountSheetFormSchema.safeParse(values);
  if (result.success) return { success: true };
  const errors: PcfRfCountSheetFormErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (
      (field === "countDate" || field === "countTime" || field === "fundId" || field === "custodianPartyId" || field === "fundType" || field === "denominations") &&
      !errors[field]
    ) {
      errors[field] = issue.message;
    }
  }
  return { success: false, errors, message: result.error.issues[0]?.message ?? "Check the count sheet details." };
}
