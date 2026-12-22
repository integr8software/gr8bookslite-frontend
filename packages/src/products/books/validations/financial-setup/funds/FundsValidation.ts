import { z } from "zod";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { FundDraft } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsTypes";

export const FundFormSchema = z.object({
  classification: z.enum(["PETTY_CASH", "REVOLVING_FUND"], { message: "Select a Fund Type." }),
  accountingMethod: z.enum(["IMPREST", "FLUCTUATING"], { message: "Select an Accounting Method." }).default("IMPREST"),
  fundName: z.string().trim().min(1, "Enter a Fund Name.").max(150, "Fund Name must be 150 characters or fewer."),
  custodianPartyId: z.string().trim().min(1, "Select a Custodian."),
  responsibilityCenterId: z.string().trim().min(1, "Select a Responsibility Center."),
  fundAccountId: z.string().trim().min(1, "Select a Fund Account."),
  cashOverAccountId: z.string().trim().default(""),
  cashShortAccountId: z.string().trim().default(""),
  projectId: z.string().trim().default(""),
  currencyCode: z.string().trim().min(1, "Select a Currency."),
  authorizedLimitAmount: z
    .string()
    .trim()
    .min(1, "Enter the Authorized Fund Amount.")
    .refine((value) => parseMoneyNumberInput(value) > 0, "The Authorized Fund Amount must be greater than zero."),
  remarks: z.string().trim().max(500, "Remarks must be 500 characters or fewer."),
  responsibilityCenterReason: z.string().trim().max(500, "The reason must be 500 characters or fewer.").default(""),
});

export type FundFormValues = z.output<typeof FundFormSchema>;

export function isFundCenterReasonRequired(draft: FundDraft, savedCenterId: string | undefined, isFundingLocked: boolean) {
  return isFundingLocked && Boolean(savedCenterId) && draft.responsibilityCenterId !== savedCenterId;
}

export function validateFundForm(
  draft: FundDraft,
  options: { savedCenterId?: string; isFundingLocked?: boolean } = {},
): { success: true; data: FundFormValues } | { success: false; error: string } {
  const result = FundFormSchema.safeParse(draft);
  if (!result.success) return { success: false, error: result.error.issues[0]?.message ?? "Check the fund details." };
  if (isFundCenterReasonRequired(draft, options.savedCenterId, Boolean(options.isFundingLocked)) && !result.data.responsibilityCenterReason) {
    return { success: false, error: "Enter the reason for changing the Responsibility Center." };
  }
  return { success: true, data: result.data };
}
