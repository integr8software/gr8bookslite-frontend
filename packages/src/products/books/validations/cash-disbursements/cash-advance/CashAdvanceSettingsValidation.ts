import { z } from "zod";
import { CashAdvanceRefundDocumentOptions } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { SaveCashAdvanceSettingsDtoOverLimitSubmission } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

const dueOffsetMessage = "Enter a whole-number Date Needed offset from 1 to 8760.";
const liquidationHoursMessage = "Enter whole-number default liquidation hours from 1 to 8760.";
const reminderDaysMessage = "Enter a whole number of days before the due date from 1 to 365.";

export const CashAdvanceSettingsNumericSchema = z.object({
  dueOffset: z.number({ error: dueOffsetMessage }).int(dueOffsetMessage).min(1, dueOffsetMessage).max(8760, dueOffsetMessage),
  defaultLiquidationHours: z
    .number({ error: liquidationHoursMessage })
    .int(liquidationHoursMessage)
    .min(1, liquidationHoursMessage)
    .max(8760, liquidationHoursMessage),
  reminderDaysBefore: z
    .number({ error: reminderDaysMessage })
    .int(reminderDaysMessage)
    .min(1, reminderDaysMessage)
    .max(365, reminderDaysMessage),
  defaultLimit: z.number({ error: "Enter a valid default limit." }).nonnegative("Enter a valid default limit.").nullable(),
});

export const CashAdvanceRefundDocumentTypesSchema = z
  .array(z.enum(CashAdvanceRefundDocumentOptions.map((option) => option.value)))
  .min(1, "Select at least one receipt module for Cash Advance returns.")
  .max(CashAdvanceRefundDocumentOptions.length)
  .refine((types) => new Set(types).size === types.length, "Select each receipt module only once.");

export const CashAdvanceOverLimitSubmissionSchema = z.enum(SaveCashAdvanceSettingsDtoOverLimitSubmission, {
  error: "Choose whether Cash Advances may be submitted above the limit.",
});

/** Returns the first validation message, or null when the settings can be saved. */
export function validateCashAdvanceSettings(values: z.input<typeof CashAdvanceSettingsNumericSchema> & {
  allowedRefundDocumentTypes: string[];
  overLimitSubmission: string;
}) {
  const result = CashAdvanceSettingsNumericSchema.extend({
    allowedRefundDocumentTypes: CashAdvanceRefundDocumentTypesSchema,
    overLimitSubmission: CashAdvanceOverLimitSubmissionSchema,
  }).safeParse(values);
  return result.success ? null : (result.error.issues[0]?.message ?? "Enter valid Cash Advance settings.");
}
