import { z } from "zod";
import type { FundDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";

export const FundFormSchema = z.object({
  classification: z.enum(["PETTY_CASH", "REVOLVING_FUND"], { message: "Select a Fund Type." }),
  // Defaults so a local draft saved before this field existed still validates.
  accountingMethod: z.enum(["IMPREST", "FLUCTUATING"], { message: "Select an Accounting Method." }).default("IMPREST"),
  fundName: z.string().trim().min(1, "Enter a Fund Name.").max(150, "Fund Name must be 150 characters or fewer."),
  custodianPartyId: z.string().trim().min(1, "Select a Custodian."),
  responsibilityCenterId: z.string().trim().min(1, "Select a Responsibility Center."),
  fundAccountId: z.string().trim().min(1, "Select a Fund Account."),
  // Optional: needed only before an overage is recognized; empty clears it.
  cashOverAccountId: z.string().trim().default(""),
  cashShortAccountId: z.string().trim().default(""),
  // Optional; defaults so a local draft saved before this field existed still validates.
  projectId: z.string().trim().default(""),
  currencyCode: z.string().trim().min(1, "Select a Currency."),
  remarks: z.string().trim().max(500, "Remarks must be 500 characters or fewer."),
});

export type FundFormValues = z.output<typeof FundFormSchema>;

export function validateFundForm(draft: FundDraft): { success: true; data: FundFormValues } | { success: false; error: string } {
  const result = FundFormSchema.safeParse(draft);
  return result.success ? { success: true, data: result.data } : { success: false, error: result.error.issues[0]?.message ?? "Check the fund details." };
}
