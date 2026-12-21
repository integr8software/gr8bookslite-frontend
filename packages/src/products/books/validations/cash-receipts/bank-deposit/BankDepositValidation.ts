import { z } from "zod";

export const BankDepositSchema = z.object({
  bankAccountId: z.string().min(1, "Select a bank account."),
  depositDate: z.iso.date("Enter a valid deposit date."),
  depositNo: z.string().max(80, "Deposit No. must be 80 characters or fewer."),
  depositSlipNo: z.string().max(120),
  remarks: z.string().max(500),
  sources: z.array(z.object({ sourceType: z.enum(["OR", "CR"]), sourceId: z.string() })).min(1, "Select at least one receipt."),
});
