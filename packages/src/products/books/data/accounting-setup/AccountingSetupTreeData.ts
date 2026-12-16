import { BankImportTemplateHeaders } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { ItemCategoryAccountRoles } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { SetupItemCategoryNodeDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  ItemCategoryAccountsPreview,
  SetupBankRow,
  SetupCategoryAccountPicks,
  SetupItemCategoryNode,
  StandardRecordPreview,
} from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

/** The standard starting tree from the default list (the backend's ItemCategorySeedRecords). Keys follow the seed path. */
export function toStandardCategoryTree(records: readonly StandardRecordPreview[]): SetupItemCategoryNode[] {
  const toNode = (record: StandardRecordPreview, path: number[]): SetupItemCategoryNode => ({
    key: `std-cat:${path.join("-")}`,
    name: record.name,
    seedPath: record.seedPath ?? path,
    source: "standard",
    children: (record.children ?? []).map((child, index) => toNode(child, [...path, index])),
  });
  return records.map((record, index) => toNode(record, record.seedPath ?? [index]));
}

/** Categories in a branch, the node itself included. */
export const countCategoryNodes = (node: SetupItemCategoryNode): number => 1 + node.children.reduce((total, child) => total + countCategoryNodes(child), 0);

/** Applies change to the node with the key, anywhere in the tree. */
export function updateCategoryNode(
  nodes: readonly SetupItemCategoryNode[],
  key: string,
  change: (node: SetupItemCategoryNode) => SetupItemCategoryNode,
): SetupItemCategoryNode[] {
  return nodes.map((node) => (node.key === key ? change(node) : { ...node, children: updateCategoryNode(node.children, key, change) }));
}

/** Removes the node with the key and its sub-categories from the draft tree. */
export function removeCategoryNode(nodes: readonly SetupItemCategoryNode[], key: string): SetupItemCategoryNode[] {
  return nodes.filter((node) => node.key !== key).map((node) => ({ ...node, children: removeCategoryNode(node.children, key) }));
}

/** A category as Finish sends it: names trimmed, the approved children only. */
export const toCategoryPayload = (node: SetupItemCategoryNode): SetupItemCategoryNodeDto => ({
  name: node.name.trim(),
  seedPath: node.seedPath,
  children: node.children.map(toCategoryPayload),
});

/**
 * Titles of the accounts Finish would create for a top-level category: roles with no picked account and no account found by
 * title. Empty while the preview is not loaded.
 */
export function categoryNewAccounts(preview: ItemCategoryAccountsPreview | undefined, picks: SetupCategoryAccountPicks = {}): string[] {
  return ItemCategoryAccountRoles.flatMap((role) => {
    const account = preview?.accounts.find((item) => item.label === role.label);
    return account && !account.accountId && !picks[role.field] ? [account.accountTitle] : [];
  });
}

/**
 * A bank name suggested from a posting account title: the text after the first " - " ("Cash in Bank - BDO" gives "BDO"),
 * else the whole title. Fills only an empty field; the user can change it.
 */
export function suggestBankName(accountTitle: string) {
  const separator = accountTitle.indexOf(" - ");
  return (separator >= 0 ? accountTitle.slice(separator + 3) : accountTitle).trim();
}

/** File and added bank rows are always in until removed; a suggested row only when ticked (decision 2026-12-16). */
export function isSetupBankRowIncluded(row: Pick<SetupBankRow, "source" | "selected">) {
  return row.source !== "suggested" || row.selected;
}

/**
 * Series Digits is how many digits a check number has (999999 has 6). Some files hold the checks per booklet there instead
 * (100 for 2000000401 to 2000000500), so when start and end have one length that differs from it, that length is suggested.
 */
export function suggestSeriesDigits(row: Pick<SetupBankRow, "seriesStart" | "seriesEnd" | "seriesDigits">): string | null {
  const start = row.seriesStart.trim();
  const end = row.seriesEnd.trim();
  if (!/^\d+$/.test(start) || !/^\d+$/.test(end) || Number(end) === 0 || start.length !== end.length) return null;
  return String(start.length) === row.seriesDigits.trim() ? null : String(start.length);
}

/**
 * Bank rows under the Bank Accounts import template headers, for its import preview, which validates and saves them through the
 * Bank Accounts module. Only rows with an account number are passed; the account is given by its code.
 */
export function toBankImportRowsFromSetup(rows: readonly SetupBankRow[], accountCodeById: ReadonlyMap<string, string>): string[][] {
  const toRow = (row: SetupBankRow) => {
    const values: Partial<Record<(typeof BankImportTemplateHeaders)[number], string>> = {
      "Bank Name": row.bankName.trim(),
      Branch: row.branch.trim(),
      "Account Number": row.accountNumber.trim(),
      "Account Type": row.accountType,
      "Series Start": row.seriesStart.trim(),
      "Series End": row.seriesEnd.trim(),
      "Series Digits": row.seriesDigits.trim(),
      Currency: row.currencyCode,
      "Account Code": accountCodeById.get(row.accountId) ?? "",
      Status: row.status ?? "Active",
    };
    return BankImportTemplateHeaders.map((header) => values[header] ?? "");
  };
  return [[...BankImportTemplateHeaders], ...rows.filter((row) => row.accountNumber.trim()).map(toRow)];
}
