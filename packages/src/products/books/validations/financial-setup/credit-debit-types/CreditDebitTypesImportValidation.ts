import { validateCreditDebitTypesForm } from "@gr8books/frontend/products/books/validations/financial-setup/credit-debit-types/CreditDebitTypesValidation";
import type {
  CreditDebitTypesFormValues,
  CreditDebitTypesImportPreviewRow,
  CreditDebitTypesRecord,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import type { PostingAccountLookupOption } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsLookupTypes";

const key = (value: string) => value.trim().toLowerCase();
const rowKey = (values: { memoKind: string; name: string }) => `${key(values.memoKind)}:${key(values.name)}`;

export function creditDebitTypesImportRowHasErrors(row: CreditDebitTypesImportPreviewRow) {
  return row.rowErrors.length > 0 || Object.values(row.cellErrors).some((errors) => Boolean(errors?.length));
}

export function validateCreditDebitTypesImportRows(
  rows: CreditDebitTypesImportPreviewRow[],
  existing: CreditDebitTypesRecord[],
  accounts: PostingAccountLookupOption[],
  accountsReady: boolean,
) {
  const duplicateCounts = new Map<string, number>();
  for (const row of rows) {
    if (row.values.name.trim()) duplicateCounts.set(rowKey(row.values), (duplicateCounts.get(rowKey(row.values)) ?? 0) + 1);
  }

  return rows.map((row) => {
    const values = { ...row.values };
    const cellErrors: CreditDebitTypesImportPreviewRow["cellErrors"] = {};
    // A generic "Default Account" column can contain either identifier or the displayed code/title pair.
    if (Boolean(values.accountCode.trim()) !== Boolean(values.accountTitle.trim())) {
      const input = key(values.accountCode.trim() || values.accountTitle);
      const matches = accounts.filter((account) =>
        [account.accountCode, account.accountTitle, `${account.accountCode} - ${account.accountTitle}`].some(
          (candidate) => key(candidate) === input,
        ),
      );
      if (matches.length === 1) {
        values.accountCode = matches[0].accountCode;
        values.accountTitle = matches[0].accountTitle;
      }
    }
    const code = key(values.accountCode);
    const title = key(values.accountTitle);
    const byCode = code ? accounts.find((account) => key(account.accountCode) === code) : undefined;
    const byTitle = title ? accounts.filter((account) => key(account.accountTitle) === title) : [];
    const account = byCode ?? (byTitle.length === 1 ? byTitle[0] : undefined);

    if (!accountsReady) cellErrors.accountTitle = ["Chart of Accounts is loading or unavailable."];
    else if (!code && !title) cellErrors.accountTitle = ["Enter a default account code or title."];
    else {
      if (code && !byCode) cellErrors.accountCode = ["No active posting account found with this code."];
      if (title && !byTitle.length) cellErrors.accountTitle = ["No active posting account found with this title."];
      if (!code && byTitle.length > 1) cellErrors.accountTitle = ["Multiple accounts have this title. Enter the account code."];
      if (byCode && title && !byTitle.some((item) => item.accountId === byCode.accountId)) {
        cellErrors.accountCode = ["Account code and title do not match."];
        cellErrors.accountTitle = ["Account code and title do not match."];
      }
    }
    const accountValid = Boolean(account) && !cellErrors.accountCode && !cellErrors.accountTitle;
    if (accountValid && account) {
      values.accountCode = account.accountCode;
      values.accountTitle = account.accountTitle;
    }

    const result = validateCreditDebitTypesForm(
      {
        memoKind: values.memoKind as CreditDebitTypesFormValues["memoKind"],
        name: values.name,
        description: values.description,
        defaultCoaId: accountValid ? account!.accountId : "",
        status: values.status as CreditDebitTypesFormValues["status"],
      },
      existing,
    );
    for (const field of ["memoKind", "name", "description", "status"] as const) {
      if (result.errors[field]) cellErrors[field] = [result.errors[field]!];
    }
    if (result.errors.defaultCoaId && !cellErrors.accountCode && !cellErrors.accountTitle)
      cellErrors.accountTitle = [result.errors.defaultCoaId];
    if ((duplicateCounts.get(rowKey(values)) ?? 0) > 1)
      cellErrors.name = [...(cellErrors.name ?? []), "Duplicate memo type and category in import."];

    return {
      ...row,
      values,
      cellErrors,
      rowErrors: [],
      formValues: Object.keys(cellErrors).length === 0 && result.values ? result.values : undefined,
    };
  });
}
