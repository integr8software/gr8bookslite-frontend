import { z } from "zod";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { CashAdvanceStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import type {
  CashAdvanceFormErrors,
  CashAdvanceFormValues,
  CashAdvanceItem,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";

export function validateCashAdvanceApprovedAmount(value: string, requested: string): string | undefined {
  const result = z.string().regex(/^\d{1,16}(\.\d{1,2})?$/, "Enter a valid Approved Amount with up to two decimal places.")
    .refine((amount) => Number(amount) >= 0, "Approved Amount cannot be negative.")
    .refine((amount) => Number(amount) <= parseMoneyNumberInput(requested), "Approved Amount cannot exceed the Requested Amount.")
    .safeParse(value.replaceAll(",", "").trim());
  return result.success ? undefined : result.error.issues[0].message;
}

export function validateCashAdvanceRowApprovals(rows: CashAdvanceItem[], amounts: Record<string, string>) {
  const errors = Object.fromEntries(rows.map((row) => {
    const error = validateCashAdvanceApprovedAmount(amounts[row.id] ?? "", row.amount);
    return [row.id, error ? `${row.partyName}: ${error}` : undefined];
  }));
  const total = rows.reduce((sum, row) => sum + Math.round(parseMoneyNumberInput(amounts[row.id]) * 100), 0);
  const error = rows.length === 0 ? "The Cash Advance is not available."
    : Object.values(errors).find(Boolean) ?? (total > 0 ? undefined : "Total Approved Amount must be greater than zero. Disapprove the request if no amount is authorized.");
  return { errors, error };
}

const CashAdvanceDraftSchema = z.object({
  // Cash Advance Type is required on every save, drafts included.
  cashAdvanceTypeId: z.string().trim().min(1, "Select a Cash Advance Type."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
  documentDate: z.string().trim().min(1, "Select a CA Date."),
  transNo: z.string().trim().min(1, "CA No. is required."),
});

const CashAdvanceSchema = z.object({
  cashAdvanceTypeId: z.string().trim().min(1, "Select a Cash Advance Type."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
  accountCode: z.string().trim().min(1, "Configure an Advance Account on the selected Cash Advance Type."),
  accountTitle: z.string().trim().min(1, "Disbursement Type is required."),
  currency: z.string().trim().min(1, "Currency is required."),
  documentDate: z.string().trim().min(1, "Select a CA Date."),
  exchangeRate: z
    .string()
    .trim()
    .refine((value) => Number(value) > 0, "Exchange Rate must be greater than zero."),
  requestorName: z.string().trim().min(1, "Select a Requestor."),
  partyCode: z.string().trim().min(1, "Select an Advance Recipient."),
  partyName: z.string().trim().min(1, "Select an Advance Recipient."),
  amount: z.string().refine((value) => parseMoneyNumberInput(value) > 0, "Enter a Cash Advance Amount greater than zero."),
  particulars: z.string().max(500, "Particulars must be 500 characters or fewer."),
  transNo: z.string().trim().min(1, "CA No. is required."),
});

export function validateCashAdvanceForm(values: CashAdvanceFormValues): CashAdvanceFormErrors {
  const isDraft = values.status === CashAdvanceStatuses.Draft;
  const result = (isDraft ? CashAdvanceDraftSchema : CashAdvanceSchema).safeParse(values);
  const errors: CashAdvanceFormErrors = {};

  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !errors[field as keyof CashAdvanceFormErrors]) {
        errors[field as keyof CashAdvanceFormErrors] = issue.message;
      }
    }
  }

  if (!isDraft && values.dueDateBasis === "ACTUAL_ARRIVAL") {
    const arrival = z.iso.datetime({ offset: true }).safeParse(values.expectedEventAt ?? "");
    if (!arrival.success) errors.expectedEventAt = "Enter the expected arrival date and time.";
  }
  return errors;
}

// Uses the Advance Recipient's server-computed Cash Advance Balance: the applicable limit less outstanding
// advances, already excluding the record being edited. An empty balance means no limit applies.
export function getCashAdvanceAvailabilityWarning(values: CashAdvanceFormValues): string | null {
  const available = values.cashAdvanceBalance?.trim() ?? "";
  if (!available || !values.partyCode.trim()) return null;
  return parseMoneyNumberInput(values.amount) > parseMoneyNumberInput(available)
    ? `${values.partyName || "The Advance Recipient"} has a Cash Advance Amount that exceeds the Cash Advance Balance.`
    : null;
}

export function validateCashAdvanceAmountsWithinBalances(values: CashAdvanceFormValues) {
  const warning = getCashAdvanceAvailabilityWarning(values);
  if (warning) {
    return {
      isValid: false,
      message: warning,
    };
  }

  return { isValid: true, message: null };
}
