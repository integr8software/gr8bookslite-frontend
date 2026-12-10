import { z } from "zod";
import type {
  BeginningBalanceUploaderFormErrors,
  BeginningBalanceUploaderFormValues,
  BeginningBalanceUploaderRow,
  BeginningBalanceUploaderStatus,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

const requiredText = (message: string) => z.string().trim().min(1, message);

export const BeginningBalanceUploaderRowSchema = z.object({
  accntCode: requiredText("Account code is required."),
  accntTitle: requiredText("Account title is required."),
  partyCode: z.string().optional(),
  partyName: requiredText("Party name is required."),
  particulars: requiredText("Particulars are required."),
  debit: z.string().optional(),
  credit: z.string().optional(),
});

export type ValidationResult = {
  isValid: boolean;
  errors: BeginningBalanceUploaderFormErrors;
  summaryError?: string;
};

export function validateBeginningBalanceUploaderForm(
  values: BeginningBalanceUploaderFormValues,
  targetStatus: BeginningBalanceUploaderStatus = "Posted",
): ValidationResult {
  const errors: BeginningBalanceUploaderFormErrors = {};

  // Lightweight checks for draft mode
  if (!values.documentDate) {
    errors.documentDate = "Select a BB date.";
  }

  if (!values.currencyType) {
    errors.currencyType = "Select a currency type.";
  }

  if (targetStatus === "Draft") {
    const hasErrors = Object.keys(errors).length > 0;
    return {
      isValid: !hasErrors,
      errors,
      summaryError: hasErrors ? "Please enter a valid BB date and currency." : undefined,
    };
  }

  // Full validation for final save / post
  const parsedRate = Number.parseFloat(values.currencyRate.replace(/,/g, ""));
  if (!Number.isFinite(parsedRate) || parsedRate <= 0) {
    errors.currencyRate = "Enter an exchange rate greater than 0.";
  }

  const populatedRows = values.rows.filter((row) =>
    Object.entries(row).some(([key, value]) => key !== "id" && typeof value === "string" && value.trim() !== ""),
  );

  if (populatedRows.length === 0) {
    errors.rows = "Add at least one accounting entry.";
    return {
      isValid: false,
      errors,
      summaryError: "Add at least one accounting entry with account, party, and amount.",
    };
  }

  for (const row of populatedRows) {
    const accountTitle = row.accountTitle || row.accntTitle || "";
    if (!accountTitle.trim()) {
      errors[`row_${row.id}_accountTitle`] = "Select an account title.";
      return {
        isValid: false,
        errors,
        summaryError: `Row ${row.id}: Select an account title.`,
      };
    }

    if (!row.partyName.trim()) {
      errors[`row_${row.id}_partyName`] = "Select a party name.";
      return {
        isValid: false,
        errors,
        summaryError: `Row ${row.id}: Select a party name.`,
      };
    }

    if (!row.particulars.trim()) {
      errors[`row_${row.id}_particulars`] = "Enter particulars.";
      return {
        isValid: false,
        errors,
        summaryError: `Row ${row.id}: Enter particulars for the entry.`,
      };
    }

    const debit = parseAmount(row.debit);
    const credit = parseAmount(row.credit);

    if ((debit > 0 && credit > 0) || (debit === 0 && credit === 0) || debit < 0 || credit < 0) {
      errors[`row_${row.id}_amount`] = "Enter either a debit or credit amount.";
      return {
        isValid: false,
        errors,
        summaryError: `Row ${row.id}: Enter either a debit or a credit amount, not both.`,
      };
    }
  }

  const totalDebit = populatedRows.reduce((sum, r) => sum + parseAmount(r.debit), 0);
  const totalCredit = populatedRows.reduce((sum, r) => sum + parseAmount(r.credit), 0);
  const variance = Math.abs(totalDebit - totalCredit);

  if (variance >= 0.001) {
    errors.rows = `Debit and credit totals must balance. Variance: ${formatCurrency(variance)}`;
    return {
      isValid: false,
      errors,
      summaryError: `Debit (${formatCurrency(totalDebit)}) and credit (${formatCurrency(totalCredit)}) totals must balance. Variance: ${formatCurrency(variance)}`,
    };
  }

  const isValid = Object.keys(errors).length === 0;
  return {
    isValid,
    errors,
  };
}

// Backward compatibility helper
export function validateBeginningBalanceUploader(
  documentDate: string,
  currencyType: string,
  currencyRate: string,
  rows: BeginningBalanceUploaderRow[],
) {
  const result = validateBeginningBalanceUploaderForm({
    documentDate,
    currencyType,
    currencyRate,
    remarks: "",
    rows,
    transactionNumber: "",
    status: "Posted",
    attachments: [],
  });
  return result.summaryError;
}

function parseAmount(value?: string) {
  if (!value) return 0;
  const num = Number.parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(num) ? num : 0;
}
