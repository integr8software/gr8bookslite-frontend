import { z } from "zod";
import { getCreditDebitTypeNameKey } from "@gr8books/frontend/products/books/data/financial-setup/credit-debit-types/CreditDebitTypesData";
import type {
  CreditDebitTypesFormErrors,
  CreditDebitTypesFormValues,
  CreditDebitTypesImportAccount,
  CreditDebitTypesImportCellErrors,
  CreditDebitTypesImportPreviewRow,
  CreditDebitTypesRecord,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";

export const CreditDebitTypesFormSchema = z.object({
  memoKind: z.enum(["Credit", "Debit"]),
  name: z.string().trim().min(1, "Enter a memo type.").max(250),
  description: z.string().trim().min(1, "Enter the purpose.").max(500),
  defaultCoaId: z.string().trim().min(1, "Select a default account."),
  status: z.enum(["Active", "Inactive"]),
});

export function validateCreditDebitTypesForm(values: CreditDebitTypesFormValues, records: CreditDebitTypesRecord[], id?: string) {
  const result = CreditDebitTypesFormSchema.safeParse(values);
  const errors: CreditDebitTypesFormErrors = {};
  if (!result.success) for (const issue of result.error.issues) errors[issue.path[0] as keyof CreditDebitTypesFormValues] = issue.message;
  if (records.some((record) => record.id !== id && record.memoKind === values.memoKind && record.name.trim().toLowerCase() === values.name.trim().toLowerCase())) {
    errors.name = "This memo type already exists for the selected Credit / Debit category.";
  }
  return { errors, values: result.success ? result.data : null, isValid: Object.keys(errors).length === 0 };
}

const ImportRowSchema = z.object({
  name: z.string().trim().min(1, "Memo type is required.").max(250, "Memo type must be 250 characters or fewer."),
  memoKind: z.enum(["Credit", "Debit"], { message: "Choose Credit or Debit." }),
  description: z.string().trim().min(1, "Purpose is required.").max(500, "Purpose must be 500 characters or fewer."),
  status: z.enum(["Active", "Inactive"], { message: "Choose Active or Inactive status." }),
});

const addError = (errors: CreditDebitTypesImportCellErrors, field: keyof CreditDebitTypesImportCellErrors, message: string) => {
  errors[field] = [...(errors[field] ?? []), message];
};

/**
 * Validates import rows like the Add form does, and links each row to a posting account by code or title.
 * Names must be unique within their memo category, against saved records and other rows in the file.
 */
export function validateCreditDebitTypesImportRows(
  rows: CreditDebitTypesImportPreviewRow[],
  existingRecords: CreditDebitTypesRecord[],
  accounts: CreditDebitTypesImportAccount[],
  accountsReady: boolean,
): CreditDebitTypesImportPreviewRow[] {
  const existingNames = new Map(existingRecords.map((record) => [getCreditDebitTypeNameKey(record.memoKind, record.name), record.name]));
  const importedNameCounts = new Map<string, number>();
  rows.forEach((row) => {
    const key = getCreditDebitTypeNameKey(row.values.memoKind, row.values.name);
    if (key) importedNameCounts.set(key, (importedNameCounts.get(key) ?? 0) + 1);
  });

  return rows.map((row) => {
    const cellErrors: CreditDebitTypesImportCellErrors = {};
    const values = { ...row.values, defaultCoaId: "" };
    const result = ImportRowSchema.safeParse(values);
    if (!result.success) {
      for (const issue of result.error.issues) addError(cellErrors, issue.path[0] as keyof CreditDebitTypesImportCellErrors, issue.message);
    }

    const nameKey = getCreditDebitTypeNameKey(values.memoKind, values.name);
    const existingName = existingNames.get(nameKey);
    if (nameKey && existingName) addError(cellErrors, "name", `${values.memoKind} memo type already exists: ${existingName}.`);
    if (nameKey && (importedNameCounts.get(nameKey) ?? 0) > 1) addError(cellErrors, "name", "Duplicate memo type and category in import.");

    const code = values.accountCode.trim().toLowerCase();
    const title = values.accountTitle.trim().toLowerCase();
    if (!accountsReady) {
      addError(cellErrors, "accountTitle", "Account suggestions are loading or unavailable.");
    } else if (!code && !title) {
      addError(cellErrors, "accountCode", "Select an active posting account from the Chart of Accounts.");
      addError(cellErrors, "accountTitle", "Enter a Default Account Code or Default Account Title.");
    } else {
      const byCode = code ? accounts.find((account) => account.accountCode.trim().toLowerCase() === code) : undefined;
      const titleMatches = title ? accounts.filter((account) => account.accountTitle.trim().toLowerCase() === title) : [];
      const byTitle = byCode && titleMatches.some((account) => account.accountId === byCode.accountId) ? byCode : titleMatches[0];
      if (code && !byCode) addError(cellErrors, "accountCode", "Account Code was not found among active posting accounts.");
      if (title && !byTitle) addError(cellErrors, "accountTitle", "Account Title was not found among active posting accounts.");
      if (!code && titleMatches.length > 1) addError(cellErrors, "accountTitle", "Multiple accounts have this title. Enter Account Code to choose one.");
      if (byCode && byTitle && byCode.accountId !== byTitle.accountId) {
        addError(cellErrors, "accountCode", "Account Code and Account Title refer to different accounts.");
        addError(cellErrors, "accountTitle", "Account Code and Account Title refer to different accounts.");
      }
      const account = byCode ?? byTitle;
      if (account && !cellErrors.accountCode && !cellErrors.accountTitle) {
        values.accountCode = account.accountCode;
        values.accountTitle = account.accountTitle;
        values.defaultCoaId = account.accountId;
      }
    }

    return { ...row, values, cellErrors };
  });
}
