import { z } from "zod";
import {
  accountsPayableVoucherExpenseLineHasItem,
  accountsPayableVoucherExpenseLinesHaveItems,
  getAccountsPayableVoucherAccountingTotals,
  getAccountsPayableVoucherExpenseTotals,
} from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import type {
  AccountsPayableVoucherAccountingEntry,
  AccountsPayableVoucherExpenseLine,
  AccountsPayableVoucherFormErrors,
  AccountsPayableVoucherFormValues,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";

const accountsPayableVoucherHeaderSchema = z.object({
  transactionNo: z.string().trim().min(1, "Enter a transaction number."),
  documentDate: z.string().trim().min(1, "Select a document date."),
  supplierInvoiceNo: z.string(),
  supplierInvoiceDate: z.string(),
  partyCode: z.string().trim().min(1, "Select a party."),
  partyName: z.string().trim().min(1, "Select a party name."),
  address: z.string(),
  contactPerson: z.string(),
  contactNo: z.string(),
  projectCode: z.string(),
  projectName: z.string(),
  responsibilityCenter: z.string(),
  currency: z.string().trim().min(1, "Select a currency."),
  exchangeRate: z.number().positive("Enter an exchange rate greater than zero."),
  amount: z.number(),
  termId: z.string().trim().min(1, "Select terms."),
  terms: z.string().trim().min(1, "Select terms."),
  dueDate: z.string().trim().min(1, "Select a due date."),
  creditAccountCode: z.string().trim().min(1, "Select a payable account."),
  creditAccountTitle: z.string().trim().min(1, "Select a payable account."),
  payableType: z.string().trim().min(1, "Select a payable type."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
  status: z.string().trim().min(1, "Enter a status."),
});

const AccountsPayableVoucherInvalidEwtPercentMessage = "EWT % must be between 0 and 100. Re-select the EWT code.";
const AccountsPayableVoucherInvalidVatPercentMessage = "VAT % must be between 0 and 100. Re-select the VAT code.";

function isValidTaxPercent(value: number | undefined) {
  const percent = Number(value || 0);
  return Number.isFinite(percent) && percent >= 0 && percent <= 100;
}

const accountsPayableVoucherExpenseLineSchema = z
  .object({
    expenseAccountCode: z.string().trim().min(1, "Enter an account code."),
    expenseType: z.string().trim().min(1, "Enter an expense type."),
    amount: z.number().refine((value) => Math.abs(value) > 0, "Enter a non-zero amount."),
    atcPercent: z.number().optional(),
    vatPercent: z.number().optional(),
  })
  // Tax rates are reported on the code dropdowns, which are where the user fixes them.
  .superRefine((line, context) => {
    if (!isValidTaxPercent(line.atcPercent)) {
      context.addIssue({ code: "custom", path: ["atc"], message: AccountsPayableVoucherInvalidEwtPercentMessage });
    }
    if (!isValidTaxPercent(line.vatPercent)) {
      context.addIssue({ code: "custom", path: ["vat"], message: AccountsPayableVoucherInvalidVatPercentMessage });
    }
  });

const accountsPayableVoucherAccountingEntrySchema = z.object({
  accountCode: z.string().trim().min(1, "Enter an account code."),
  accountTitle: z.string().trim().min(1, "Enter an account title."),
  debit: z.number().min(0, "Debit cannot be negative."),
  credit: z.number().min(0, "Credit cannot be negative."),
});

export function validateAccountsPayableVoucherForm(values: AccountsPayableVoucherFormValues): AccountsPayableVoucherFormErrors {
  const errors: AccountsPayableVoucherFormErrors = {};
  const headerResult = accountsPayableVoucherHeaderSchema.safeParse(values);

  if (!headerResult.success) {
    for (const issue of headerResult.error.issues) {
      const field = issue.path[0] as keyof AccountsPayableVoucherFormValues | undefined;

      if (field) {
        errors[field] = issue.message;
      }
    }
  }

  validateExpenseLines(values, errors);
  validateAccountingEntries(values, errors);

  return errors;
}

function validateExpenseLines(values: AccountsPayableVoucherFormValues, errors: AccountsPayableVoucherFormErrors) {
  const hasExpenseItems = accountsPayableVoucherExpenseLinesHaveItems(values.expenseLines);

  if (!hasExpenseItems) {
    return;
  }

  for (const line of values.expenseLines) {
    if (!accountsPayableVoucherExpenseLineHasItem(line)) {
      continue;
    }

    const lineResult = accountsPayableVoucherExpenseLineSchema.safeParse(line);

    if (lineResult.success) {
      continue;
    }

    errors.expenseLineErrors = errors.expenseLineErrors ?? {};
    errors.expenseLineErrors[line.id] = errors.expenseLineErrors[line.id] ?? {};

    for (const issue of lineResult.error.issues) {
      const field = issue.path[0] as keyof typeof line | undefined;

      if (field) {
        errors.expenseLineErrors[line.id][field] = issue.message;
      }
    }
  }

  const expenseTotals = getAccountsPayableVoucherExpenseTotals(values.expenseLines);

  if (Math.abs(expenseTotals.totalAmountDue - values.amount) >= 0.001) {
    errors.expenseLines = "Expense total payable must match the voucher amount.";
  }

  const lineErrors = Object.values(errors.expenseLineErrors ?? {});
  if (lineErrors.some((lineError) => lineError.atc === AccountsPayableVoucherInvalidEwtPercentMessage)) {
    errors.expenseLines = AccountsPayableVoucherInvalidEwtPercentMessage;
  } else if (lineErrors.some((lineError) => lineError.vat === AccountsPayableVoucherInvalidVatPercentMessage)) {
    errors.expenseLines = AccountsPayableVoucherInvalidVatPercentMessage;
  }
}

function validateAccountingEntries(values: AccountsPayableVoucherFormValues, errors: AccountsPayableVoucherFormErrors) {
  if (values.accountingEntries.length <= 1) {
    errors.accountingEntries = "Add at least two accounting entry rows.";
  }

  for (const entry of values.accountingEntries) {
    const entryResult = accountsPayableVoucherAccountingEntrySchema.safeParse(entry);
    const hasDebit = Number(entry.debit || 0) > 0;
    const hasCredit = Number(entry.credit || 0) > 0;

    if (!entryResult.success || (!hasDebit && !hasCredit)) {
      errors.accountingEntryErrors = errors.accountingEntryErrors ?? {};
      errors.accountingEntryErrors[entry.id] = errors.accountingEntryErrors[entry.id] ?? {};

      for (const issue of entryResult.success ? [] : entryResult.error.issues) {
        const field = issue.path[0] as keyof typeof entry | undefined;

        if (field) {
          errors.accountingEntryErrors[entry.id][field] = issue.message;
        }
      }

      if (!hasDebit && !hasCredit) {
        const amountError = "Enter either a debit or credit amount.";

        errors.accountingEntryErrors[entry.id].debit = amountError;
        errors.accountingEntryErrors[entry.id].credit = amountError;
      }
    }

    if (hasDebit && hasCredit) {
      errors.accountingEntryErrors = errors.accountingEntryErrors ?? {};
      errors.accountingEntryErrors[entry.id] = {
        ...errors.accountingEntryErrors[entry.id],
        credit: "Use only one amount side per line.",
      };
    }
  }

  const totals = getAccountsPayableVoucherAccountingTotals(values.accountingEntries);

  if (Math.abs(totals.variance) >= 0.001) {
    errors.balance = "Debit and credit difference must be zero before saving.";
  }

  const expectedAccountingTotal = getAccountsPayableVoucherAccountingControlTotal(values);

  if (
    expectedAccountingTotal > 0 &&
    (Math.abs(totals.totalDebit - expectedAccountingTotal) >= 0.001 || Math.abs(totals.totalCredit - expectedAccountingTotal) >= 0.001)
  ) {
    errors.accountingEntries = "Accounting debit and credit totals must match the expense total.";
  }
}

function getAccountsPayableVoucherAccountingControlTotal(values: AccountsPayableVoucherFormValues) {
  const total = values.expenseLines.reduce((sum, line) => sum + Math.abs(Number(line.amount || 0)), 0);

  return Math.round(total * 100) / 100;
}

export function expenseLineIsComplete(line: AccountsPayableVoucherExpenseLine) {
  return line.expenseAccountCode.trim() !== "" && line.expenseType.trim() !== "" && Math.abs(Number(line.amount || 0)) > 0;
}

export function accountingEntryIsComplete(entry: AccountsPayableVoucherAccountingEntry) {
  const hasDebit = Number(entry.debit || 0) > 0;
  const hasCredit = Number(entry.credit || 0) > 0;

  return entry.accountCode.trim() !== "" && entry.accountTitle.trim() !== "" && (hasDebit || hasCredit) && !(hasDebit && hasCredit);
}
