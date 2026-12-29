import { z } from "zod";
import {
  DiscountAccountTypes,
  RecordAccountTypes,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { DiscountsMaxPercentage } from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import { BankAccountsAccountTypeOptions } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { getBankImportCurrencyDefaults } from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankImportCurrencyDefaults";
import { validateBankImportValues } from "@gr8books/frontend/products/books/validations/financial-setup/bank-accounts/BankAccountsValidation";
import type {
  SetupBankRow,
  SetupItemCategoryNode,
  SetupRecordItem,
} from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

/** An account the wizard can offer: id plus the fields its rules need. */
type SetupAccountOption = { accountId: string; accountType?: string };

const name = z.string().trim().min(1, "Enter a name.").max(250, "Use at most 250 characters.");
// Services, Cash Advance Types and Discounts take at most 150 characters.
const shortName = z.string().trim().min(1, "Enter a name.").max(150, "Use at most 150 characters.");
const account = z.string().min(1, "Choose an account.");

/** What each record kind needs before Finish can create it; each module checks the same again when it saves. */
const RecordSchemas: Record<SetupRecordItem["kind"], z.ZodType> = {
  disbursementTypes: z.object({ name, accountId: account }),
  collectionTypes: z.object({ name, accountId: account }),
  services: z.object({ name: shortName, accountId: account }),
  cashAdvanceTypes: z.object({ name: shortName, accountId: account }),
  discounts: z
    .object({
      name: shortName,
      discountType: z.enum(["SALES", "PURCHASES"], { message: "Choose Sales or Purchases." }),
      valueType: z.enum(["PERCENTAGE", "FIXED"], { message: "Choose a value type." }),
      value: z.number({ message: "Enter a value." }).min(0, "Enter 0 or more."),
    })
    .refine((discount) => discount.valueType !== "PERCENTAGE" || discount.value <= DiscountsMaxPercentage, {
      message: `Use at most ${DiscountsMaxPercentage}%.`,
      path: ["value"],
    }),
  creditDebitTypes: z.object({
    name,
    memoKind: z.enum(["CREDIT", "DEBIT"], { message: "Choose Credit or Debit." }),
    description: z.string().trim().min(1, "Enter its purpose.").max(500, "Use at most 500 characters."),
    accountId: account,
  }),
  itemCategories: z.object({ name }),
};

/** Problems with one record row, by field (name, accountId, value...). Empty when Finish can create it. */
export function validateSetupRecord(item: SetupRecordItem, postingAccounts?: readonly SetupAccountOption[]): Record<string, string> {
  const parsed = RecordSchemas[item.kind].safeParse(item);
  const errors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "name");
      errors[field] ??= issue.message;
    }
  }
  // An account removed from the chart, deactivated or of the wrong type after a chart change is flagged again.
  // A discount's account is optional (empty: the Discounts module creates one); a picked one must fit the discount's group.
  if (
    !errors.accountId &&
    item.accountId &&
    postingAccounts &&
    (item.kind in RecordAccountTypes || item.kind === "creditDebitTypes" || item.kind === "discounts")
  ) {
    const match = postingAccounts.find((option) => option.accountId === item.accountId);
    const type = item.kind === "discounts" ? DiscountAccountTypes[item.discountType ?? "SALES"] : RecordAccountTypes[item.kind];
    if (!match) errors.accountId = "This account is no longer an active posting account. Choose another.";
    else if (type && match.accountType !== type) errors.accountId = `Choose a ${type.toLowerCase()} account.`;
  }
  return errors;
}

/** A row Finish can send: named, with the account or values its kind needs. */
export const isRecordReady = (item: SetupRecordItem, postingAccounts?: readonly SetupAccountOption[]) =>
  Object.keys(validateSetupRecord(item, postingAccounts)).length === 0;

/**
 * A bank row needs a linked posting account, a bank name, an account type and a real account number; one without a number is never
 * created. The Bank Accounts import rules (number format and each bank's length, series) are checked too, so a row marked ready also
 * passes the import (decision 2026-12-15).
 */
export function validateSetupBankRow(row: SetupBankRow): Record<string, string> {
  const errors: Record<string, string> = {};
  const moduleErrors = validateBankImportValues({
    // The account is checked below; the import gets its code from the chosen account.
    accountCode: row.accountId || "-",
    bankName: row.bankName,
    branch: row.branch,
    accountNumber: row.accountNumber,
    accountType: row.accountType as (typeof BankAccountsAccountTypeOptions)[number],
    currencyCode: row.currencyCode,
    // The setup row has no rate; check the rate the import will really get (only PHP gets 1.00).
    currencyExchangeRate: getBankImportCurrencyDefaults(row.currencyCode, "").currencyExchangeRate,
    isDefault: false,
    seriesStart: row.seriesStart,
    seriesEnd: row.seriesEnd,
    seriesDigits: row.seriesDigits,
    status: "Active",
  });
  if (!row.accountId) errors.accountId = "Choose the account this bank links to.";
  if (!row.bankName.trim()) errors.bankName = "Enter the bank name.";
  if (!row.accountNumber.trim()) errors.accountNumber = "Number missing. Enter it, or untick the row to skip it.";
  else if (row.accountNumber.trim().length > 100) errors.accountNumber = "Use at most 100 characters.";
  if (!(BankAccountsAccountTypeOptions as readonly string[]).includes(row.accountType)) errors.accountType = "Choose the account type.";
  // The Bank Accounts module requires a check series for every bank account.
  if (!row.seriesStart.trim()) errors.seriesStart = "Enter the first number.";
  if (!row.seriesEnd.trim()) errors.seriesEnd = "Enter the last number.";
  if (!/^\d+$/.test(row.seriesDigits.trim()) || Number(row.seriesDigits) < 1) errors.seriesDigits = "Enter the number of digits.";
  if (!row.currencyCode.trim()) errors.currencyCode = "Choose a currency.";
  else if (moduleErrors.currencyExchangeRate)
    errors.currencyCode = "A foreign-currency bank needs an exchange rate. Untick this row and add it later in Bank Accounts.";
  // The wizard's own message wins for a missing value; the module's rule shows for a value that is there but wrong.
  for (const [field, message] of Object.entries(moduleErrors)) {
    if (message && !errors[field]) errors[field] = message;
  }
  return errors;
}

/** Category names must be filled and unique among siblings, as the Item Categories module requires. */
export function validateCategoryTree(nodes: readonly SetupItemCategoryNode[]): Record<string, string> {
  const errors: Record<string, string> = {};
  const walk = (siblings: readonly SetupItemCategoryNode[]) => {
    const seen = new Set<string>();
    for (const node of siblings) {
      const key = node.name.trim().toLowerCase();
      if (!key) errors[node.key] = "Enter a name.";
      else if (seen.has(key)) errors[node.key] = "Another category at this level has this name.";
      seen.add(key);
      walk(node.children);
    }
  };
  walk(nodes);
  return errors;
}
