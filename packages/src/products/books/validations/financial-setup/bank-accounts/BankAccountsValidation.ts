import { z } from "zod";
import {
  BankAccountsAccountTypeOptions,
  BankAccountsStatusOptions,
  MaxSeriesDigits,
} from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { BankOtherMaxDigits } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountFormatConstants";
import {
  findBankAccountFormat,
  getBankAccountDigits,
} from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankAccountFormatData";
import type {
  BankImportCellErrors,
  BankImportColumnId,
  BankImportPreviewRow,
  BankAccounts,
  BankAccountsFormErrors,
  BankAccountsFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { getBankImportAccountCodeError } from "@gr8books/frontend/products/books/validations/financial-setup/bank-accounts/BankImportAccountCodeValidation";

const DigitsOnlyPattern = /^\d+$/;
const BankAccountsAccountTypeSchema = z.enum(BankAccountsAccountTypeOptions);
const BankAccountsStatusSchema = z.enum(BankAccountsStatusOptions);
// Base currency autofills 1.00; a foreign currency autofills from Multi-Currency Setup and may be edited.
const BankAccountsExchangeRateSchema = z
  .string()
  .trim()
  .refine((value) => Number(value.replace(/,/g, "")) > 0, "Exchange rate is required.");

const BankAccountsFormSchema = z
  .object({
    coaId: z.string().trim().min(1, "Account title is required."),
    bankName: z.string().trim().min(1, "Bank is required.").max(100, "Bank must be 100 characters or fewer."),
    branch: z.string().trim().max(100, "Branch must be 100 characters or fewer."),
    accountNumber: z.string().trim().max(100, "Account number must be 100 characters or fewer."),
    accountType: BankAccountsAccountTypeSchema,
    currencyCode: z.string().trim().min(1, "Currency is required.").max(10, "Currency must be 10 characters or fewer."),
    currencyExchangeRate: BankAccountsExchangeRateSchema,
    isDefault: z.boolean(),
    seriesStart: z.string().trim().min(1, "Series start is required.").max(50, "Series start must be 50 characters or fewer."),
    seriesEnd: z.string().trim().min(1, "Series end is required.").max(50, "Series end must be 50 characters or fewer."),
    seriesDigits: z.string().trim().min(1, "Series digits are required."),
    status: BankAccountsStatusSchema,
  })
  .superRefine((values, ctx) => {
    addBankAccountsIssues(values, ctx, {
      accountNumberRequiredMessage: "Account number is required before activating.",
    });
  });

const BankImportRowSchema = z
  .object({
    accountCode: z.string().trim(),
    bankName: z.string().trim().min(1, "Bank is required.").max(100, "Bank must be 100 characters or fewer."),
    branch: z.string().trim().max(100, "Branch must be 100 characters or fewer."),
    accountNumber: z.string().trim().max(100, "Account number must be 100 characters or fewer."),
    accountType: BankAccountsAccountTypeSchema,
    currencyCode: z.string().trim().min(1, "Currency is required.").max(10, "Currency must be 10 characters or fewer."),
    currencyExchangeRate: BankAccountsExchangeRateSchema,
    isDefault: z.boolean(),
    seriesStart: z.string().trim().max(50, "Series start must be 50 characters or fewer."),
    seriesEnd: z.string().trim().max(50, "Series end must be 50 characters or fewer."),
    seriesDigits: z.string().trim().min(1, "Series digits are required."),
    status: BankAccountsStatusSchema,
  })
  .superRefine((values, ctx) => {
    addBankAccountsIssues(values, ctx, {
      accountNumberRequiredMessage: "Account number is required before activating.",
    });
  });

export function validateBankAccountsForm(values: BankAccountsFormValues): BankAccountsFormErrors {
  const parsed = BankAccountsFormSchema.safeParse(values);

  return parsed.success ? {} : mapFormIssues(parsed.error.issues);
}

export function validateBankImportValues(values: Omit<BankAccountsFormValues, "coaId">): Record<string, string> {
  const parsed = BankImportRowSchema.safeParse(values);
  if (parsed.success) return {};
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0] ?? "accountNumber");
    errors[field] ??= issue.message;
  }
  return errors;
}

export function validateBankImportRows(
  rows: BankImportPreviewRow[],
  existingBanks: BankAccounts[],
  activePostingCodes?: ReadonlySet<string>,
  accountLookupFailed = false,
) {
  const existingKeys = new Set(existingBanks.map(getBankKey));
  const importCounts = new Map<string, number>();

  rows.forEach((row) => {
    if (isBlankBankImportRow(row)) {
      return;
    }

    const key = getBankKey(row.values);
    importCounts.set(key, (importCounts.get(key) ?? 0) + 1);
  });

  return rows.map((row) => {
    const rowErrors: string[] = [];
    const values = row.values;
    const key = getBankKey(values);
    const isBlank = isBlankBankImportRow(row);
    const parsed = isBlank ? null : BankImportRowSchema.safeParse(values);
    const cellErrors: BankImportCellErrors = !parsed || parsed.success ? {} : mapImportIssues(parsed.error.issues);
    if (!isBlank) {
      const accountCodeError = getBankImportAccountCodeError(values.accountCode, activePostingCodes, accountLookupFailed);
      if (accountCodeError) cellErrors.accountCode = [accountCodeError];
    }

    if (!isBlank && existingKeys.has(key)) rowErrors.push("This bank account already exists.");
    if (!isBlank && (importCounts.get(key) ?? 0) > 1) rowErrors.push("Duplicate bank account in import.");

    return { ...row, cellErrors, rowErrors };
  });
}

export function rowHasBankImportErrors(row: BankImportPreviewRow) {
  return row.rowErrors.length > 0 || Object.keys(row.cellErrors).length > 0;
}

export function isBlankBankImportRow(row: BankImportPreviewRow) {
  const values = row.values;

  return (
    !values.accountCode.trim() &&
    !values.bankName.trim() &&
    !values.branch.trim() &&
    !values.accountNumber.trim() &&
    values.accountType === "Checking" &&
    values.currencyCode === "PHP" &&
    !values.seriesStart.trim() &&
    !values.seriesEnd.trim() &&
    !values.seriesDigits.trim() &&
    !values.isDefault &&
    values.status === "Active"
  );
}

function getBankKey(bank: Pick<BankAccountsFormValues, "bankName" | "branch" | "accountNumber">) {
  // Dashes are display-only, so "1234-5678" and "12345678" are the same account.
  return [bank.bankName, bank.branch, getBankAccountDigits(bank.accountNumber)].map((value) => value.trim().toLowerCase()).join("|");
}

function addBankAccountsIssues(
  values: Omit<BankAccountsFormValues, "coaId" | "accountCode">,
  ctx: z.RefinementCtx,
  messages: {
    accountNumberRequiredMessage: string;
  },
) {
  if (values.status === "Active" && !values.accountNumber.trim()) {
    addIssue(ctx, "accountNumber", messages.accountNumberRequiredMessage);
  }

  const accountNumber = values.accountNumber.trim();
  if (accountNumber) {
    const bankFormat = findBankAccountFormat(values.bankName);
    const digitCount = getBankAccountDigits(accountNumber).length;

    if (!/^[\d-]+$/.test(accountNumber)) {
      addIssue(ctx, "accountNumber", "Account number can only contain digits and dashes.");
    } else if (bankFormat && digitCount !== bankFormat.digits) {
      addIssue(ctx, "accountNumber", `${bankFormat.name} account numbers must have ${bankFormat.digits} digits.`);
    } else if (!bankFormat && digitCount > BankOtherMaxDigits) {
      addIssue(ctx, "accountNumber", `Account number must have ${BankOtherMaxDigits} digits or fewer.`);
    }
  }

  if (values.seriesDigits.trim() && !isPositiveInteger(values.seriesDigits)) {
    addIssue(ctx, "seriesDigits", "Series digits must be a positive whole number.");
  } else if (values.seriesDigits.trim()) {
    const startLength = values.seriesStart.trim().length;
    const digits = Number(values.seriesDigits);
    if (digits < startLength || digits > MaxSeriesDigits) {
      addIssue(ctx, "seriesDigits", `Series digits must be from ${startLength} to ${MaxSeriesDigits} (Series Start has ${startLength} digit${startLength === 1 ? "" : "s"}).`);
    }
  }

  if (values.seriesStart.trim() && !DigitsOnlyPattern.test(values.seriesStart)) {
    addIssue(ctx, "seriesStart", "Series start must contain digits only.");
  }

  if (values.seriesEnd.trim() && !DigitsOnlyPattern.test(values.seriesEnd)) {
    addIssue(ctx, "seriesEnd", "Series end must contain digits only.");
  }

  if (
    DigitsOnlyPattern.test(values.seriesStart) &&
    DigitsOnlyPattern.test(values.seriesEnd) &&
    Number(values.seriesStart) > Number(values.seriesEnd)
  ) {
    addIssue(ctx, "seriesEnd", "Series end must be greater than or equal to series start.");
  }
}

function addIssue(ctx: z.RefinementCtx, path: BankImportColumnId, message: string) {
  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    message,
    path: [path],
  });
}

function mapFormIssues(issues: z.ZodIssue[]) {
  const errors: BankAccountsFormErrors = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (isBankAccountsField(field) && !errors[field]) {
      errors[field] = getBankAccountsIssueMessage(field, issue.message);
    }
  }

  return errors;
}

function mapImportIssues(issues: z.ZodIssue[]) {
  const errors: BankImportCellErrors = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (isBankAccountsField(field)) {
      errors[field] = [...(errors[field] ?? []), getBankAccountsIssueMessage(field, issue.message)];
    }
  }

  return errors;
}

function getBankAccountsIssueMessage(field: BankImportColumnId, message: string) {
  if ((field === "accountType" || field === "status") && (message === "Invalid input" || message.toLowerCase().includes("invalid"))) {
    return field === "accountType" ? "Choose a valid account type from the list." : "Choose a valid status from the list.";
  }

  if (message !== "Invalid input") {
    return message;
  }

  switch (field) {
    case "bankName":
      return "Bank is required.";
    case "accountType":
      return "Choose a valid account type from the list.";
    case "currencyCode":
      return "Currency is required.";
    case "currencyExchangeRate":
      return "Exchange rate is required.";
    case "seriesStart":
      return "Series start is required.";
    case "seriesEnd":
      return "Series end is required.";
    case "seriesDigits":
      return "Series digits are required.";
    case "status":
      return "Choose a valid status from the list.";
    default:
      return message;
  }
}

function isBankAccountsField(value: unknown): value is BankImportColumnId {
  return (
    typeof value === "string" &&
    [
      "coaId",
      "accountCode",
      "bankName",
      "branch",
      "accountNumber",
      "accountType",
      "currencyCode",
      "currencyExchangeRate",
      "isDefault",
      "seriesStart",
      "seriesEnd",
      "seriesDigits",
      "status",
    ].includes(value)
  );
}

function isPositiveInteger(value: string) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0;
}
