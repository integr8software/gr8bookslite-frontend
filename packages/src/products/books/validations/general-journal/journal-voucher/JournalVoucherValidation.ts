import { z } from "zod";
import { JournalVoucherEmployeePayableLineId } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { getJournalVoucherTotals } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import type {
  JournalVoucherFormErrors,
  JournalVoucherFormValues,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";

const journalVoucherHeaderSchema = z.object({
  transactionNo: z.string().trim().min(1, "Enter a transaction number."),
  documentDate: z.string().trim().min(1, "Select a document date."),
  currencyType: z.string().trim().min(1, "Select a currency."),
  currencyRate: z.number().positive("Enter an exchange rate greater than zero."),
  remarks: z.string().max(500, "Remarks must be 500 characters or less."),
  status: z.string().trim().min(1, "Select a status."),
});

const journalVoucherLineSchema = z.object({
  accountCode: z.string().trim().min(1, "Enter an account code."),
  accountTitle: z.string().trim().min(1, "Enter an account title."),
  debit: z.number().min(0, "Debit cannot be negative."),
  credit: z.number().min(0, "Credit cannot be negative."),
});

const journalVoucherDetailSchema = z.object({
  transactionDetail: z.string().trim().min(1, "Select an Account Name with a posting account."),
  grossAmount: z.number({ error: "Enter a valid amount." }).refine((amount) => amount !== 0, "Enter a non-zero amount."),
});

export function validateJournalVoucherForm(
  values: JournalVoucherFormValues,
): JournalVoucherFormErrors {
  const errors: JournalVoucherFormErrors = {};
  const headerResult = journalVoucherHeaderSchema.safeParse(values);

  if (!headerResult.success) {
    for (const issue of headerResult.error.issues) {
      const field = issue.path[0] as keyof JournalVoucherFormValues | undefined;

      if (field) {
        errors[field] = issue.message;
      }
    }
  }

  // Drafts retain header validation while allowing incomplete transaction/accounting rows.
  if (values.status === "Draft") return errors;

  if (values.lines.length <= 1) {
    errors.lines = "Add at least two journal voucher entry rows.";
  }
  const copiedAdvanceDetails = values.sourceDetails.filter((detail) => detail.source === "CV" || detail.source === "DV");
  const copiedEmployees = new Set(copiedAdvanceDetails
    .filter((detail) => Number(detail.debit) > 0 && detail.partyCode)
    .map((detail) => detail.partyCode));
  const requiresEmployeeAssignment = copiedEmployees.size > 1 && copiedAdvanceDetails.every((detail) => Number(detail.credit) === 0);
  const activeDetail = (detail: JournalVoucherFormValues["sourceDetails"][number]) => Boolean(
    detail.maintenanceTypeId || detail.accountCode || detail.partyName?.trim() || Number(detail.grossAmount ?? 0) !== 0 || Number(detail.debit) !== 0 || Number(detail.credit) !== 0,
  );
  const hasActiveDetails = values.sourceDetails.some((detail) => detail.source === "JV" && activeDetail(detail));
  const firstManualDetail = values.sourceDetails.findIndex((detail) => detail.source === "JV");
  const needsFirstDetail = !hasActiveDetails && (
    (copiedAdvanceDetails.some((detail) => Number(detail.debit) > 0) && copiedAdvanceDetails.every((detail) => Number(detail.credit) === 0)) ||
    values.lines.every((line) => !line.accountCode && !line.accountTitle)
  );
  values.sourceDetails.forEach((detail, index) => {
    if (detail.source !== "JV" || (!activeDetail(detail) && !(needsFirstDetail && index === firstManualDetail))) return;
    const result = journalVoucherDetailSchema.safeParse({
      transactionDetail: detail.accountCode?.trim() && detail.accountTitle?.trim() ? detail.accountCode : "",
      grossAmount: Number(detail.grossAmount ?? 0) || Number(detail.debit || 0) || Number(detail.credit || 0),
    });
    const detailErrors: NonNullable<JournalVoucherFormErrors["detailErrors"]>[string] = {};
    for (const issue of result.success ? [] : result.error.issues) {
      const field = issue.path[0] as "transactionDetail" | "grossAmount";
      detailErrors[field] = issue.message;
    }
    if (requiresEmployeeAssignment && !copiedEmployees.has(detail.partyCode)) {
      detailErrors.partyName = "Assign this expense to the matching cash advance employee.";
    }
    if (Object.keys(detailErrors).length) {
      errors.detailErrors ??= {};
      errors.detailErrors[detail.id ?? `${detail.source}:${detail.voucherNo}:${index}`] = detailErrors;
      errors.sourceDetails = "Complete the highlighted Transaction Details fields.";
    }
  });
  if (copiedEmployees.size > 1 && copiedAdvanceDetails.every((detail) => Number(detail.credit) === 0) &&
    values.sourceDetails.some((detail) =>
    detail.source === "JV" && Number(detail.grossAmount) !== 0 && !copiedEmployees.has(detail.partyCode))) {
    errors.lines = "Assign each liquidation expense to the matching employee.";
  }

  for (const line of values.lines) {
    if (line.id.startsWith(JournalVoucherEmployeePayableLineId) && !line.accountCode) {
      errors.lines = "Configure the employee's Employee Payable Account in Party Management before posting excess liquidation.";
    }
    const lineResult = journalVoucherLineSchema.safeParse(line);
    const hasDebit = Number(line.debit || 0) > 0;
    const hasCredit = Number(line.credit || 0) > 0;

    if (!lineResult.success || (!hasDebit && !hasCredit)) {
      errors.lineErrors = errors.lineErrors ?? {};
      errors.lineErrors[line.id] = errors.lineErrors[line.id] ?? {};

      for (const issue of lineResult.success ? [] : lineResult.error.issues) {
        const field = issue.path[0] as keyof typeof line | undefined;

        if (field) {
          errors.lineErrors[line.id][field] = issue.message;
        }
      }

      if (!hasDebit && !hasCredit) {
        const amountError = "Enter either a debit or credit amount.";

        errors.lineErrors[line.id].debit = amountError;
        errors.lineErrors[line.id].credit = amountError;
      }
    }

    if (hasDebit && hasCredit) {
      errors.lineErrors = errors.lineErrors ?? {};
      errors.lineErrors[line.id] = {
        ...errors.lineErrors[line.id],
        credit: "Use only one amount side per line.",
      };
    }
  }

  const totals = getJournalVoucherTotals(values.lines);

  if (!errors.lines && errors.lineErrors) {
    errors.lines = values.lines.filter((line) => errors.lineErrors?.[line.id]).map((line) =>
      `Accounting row ${line.lineNumber}: ${[...new Set(Object.values(errors.lineErrors?.[line.id] ?? {}))].join(" ")}`,
    ).join(" ");
  }

  if (Math.abs(totals.variance) >= 0.001) {
    errors.balance = "Variance must be zero before saving.";
  }

  return errors;
}
