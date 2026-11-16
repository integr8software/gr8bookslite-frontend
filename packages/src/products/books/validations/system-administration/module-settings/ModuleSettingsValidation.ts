import { z } from "zod";
import { CashAdvanceRefundDocumentOptions } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";

const dueOffsetMessage = "Enter a whole-number Date Needed offset from 1 to 8760.";
const liquidationDaysMessage = "Enter a whole-number liquidation term from 0 to 3650 days.";
const reminderDaysMessage = "Enter a whole number of days before the due date from 1 to 365.";

export const CashAdvanceSettingsNumericSchema = z.object({
  dueOffset: z.number({ error: dueOffsetMessage }).int(dueOffsetMessage).min(1, dueOffsetMessage).max(8760, dueOffsetMessage),
  defaultLiquidationDueDays: z
    .number({ error: liquidationDaysMessage })
    .int(liquidationDaysMessage)
    .min(0, liquidationDaysMessage)
    .max(3650, liquidationDaysMessage),
  reminderDaysBefore: z
    .number({ error: reminderDaysMessage })
    .int(reminderDaysMessage)
    .min(1, reminderDaysMessage)
    .max(365, reminderDaysMessage),
  defaultLimit: z.number({ error: "Enter a valid default limit." }).nonnegative("Enter a valid default limit.").nullable(),
});

export function validateCashAdvanceSettingsNumbers(values: z.input<typeof CashAdvanceSettingsNumericSchema>) {
  const result = CashAdvanceSettingsNumericSchema.safeParse(values);
  return result.success ? null : (result.error.issues[0]?.message ?? "Enter valid Cash Advance settings.");
}

export const CashAdvanceRefundDocumentTypesSchema = z
  .array(z.enum(CashAdvanceRefundDocumentOptions.map((option) => option.value)))
  .min(1, "Select at least one receipt module for Cash Advance returns.")
  .max(CashAdvanceRefundDocumentOptions.length)
  .refine((types) => new Set(types).size === types.length, "Select each receipt module only once.");
