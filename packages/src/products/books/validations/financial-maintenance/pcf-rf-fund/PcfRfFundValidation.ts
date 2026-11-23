import { z } from "zod";
import type { PcfRfFundDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/pcf-rf-fund/PcfRfFundTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export const PcfRfFundFormSchema = z.object({
  fundType: z.enum(["PETTY_CASH", "REVOLVING_FUND"], { message: "Select Petty Cash or Revolving Fund." }),
  fundCode: z.string().trim().min(1, "Enter a Fund Code.").max(50, "Fund Code cannot exceed 50 characters."),
  fundName: z.string().trim().min(1, "Enter a Fund Name.").max(150, "Fund Name cannot exceed 150 characters."),
  custodianPartyId: z.string(),
  authorizedAmount: z.number({ message: "Enter the Authorized Amount." }).min(0, "Authorized Amount cannot be negative."),
  location: z.string().trim().max(150, "Location cannot exceed 150 characters."),
  remarks: z.string().trim().max(500, "Remarks cannot exceed 500 characters."),
  isActive: z.boolean(),
});

export type PcfRfFundFormData = z.infer<typeof PcfRfFundFormSchema>;

export function validatePcfRfFundForm(draft: PcfRfFundDraft): { success: true; data: PcfRfFundFormData } | { success: false; error: string } {
  const authorizedAmount = draft.authorizedAmountText.trim() ? parseMoneyNumberInput(draft.authorizedAmountText) : Number.NaN;
  const result = PcfRfFundFormSchema.safeParse({ ...draft, authorizedAmount: Number.isFinite(authorizedAmount) ? authorizedAmount : undefined });
  return result.success ? { success: true, data: result.data } : { success: false, error: result.error.issues[0]?.message ?? "Check the fund details." };
}
