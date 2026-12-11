import {
  BeginningBalanceUploaderAccountingColumnIds,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import {
  createBeginningBalanceUploaderRow,
  detectHeaderField,
  getNextBeginningBalanceUploaderRowId,
} from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderData";
import type {
  BeginningBalanceUploaderAccountingColumnId,
  BeginningBalanceUploaderRow,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import { flattenAccounts } from "@gr8books/frontend/shared/data/accounts/ChartAccountDropdownData";

export type BeginningBalanceImportField = Exclude<BeginningBalanceUploaderAccountingColumnId, "accountCode">;
export type BeginningBalanceImportMapping = Record<BeginningBalanceImportField, number>;
export const BeginningBalanceImportFields: BeginningBalanceImportField[] = BeginningBalanceUploaderAccountingColumnIds.filter(
  (field): field is BeginningBalanceImportField => field !== "accountCode",
);

export type BeginningBalanceImportPreviewRow = {
  sourceRow: number;
  source: string[];
  accountText: string;
  account?: ModuleChartAccount;
  accountCandidates: ModuleChartAccount[];
  debit: string;
  credit: string;
  values: BeginningBalanceUploaderRow;
  errors: string[];
  excluded: boolean;
};

export function createBeginningBalanceImportMapping(): BeginningBalanceImportMapping {
  return Object.fromEntries(BeginningBalanceImportFields.map((id) => [id, -1])) as BeginningBalanceImportMapping;
}

export function suggestBeginningBalanceImportMapping(headers: string[]): BeginningBalanceImportMapping {
  const mapping = createBeginningBalanceImportMapping();
  const titleIndex = headers.findIndex((header) => detectHeaderField(header) === "accountTitle");
  if (titleIndex >= 0) mapping.accountTitle = titleIndex;
  headers.forEach((header, index) => {
    const detected = detectHeaderField(header);
    const field = detected === "accountCode" ? "accountTitle" : detected;
    if (field && field in mapping && mapping[field as BeginningBalanceImportField] < 0 && index !== titleIndex) {
      mapping[field as BeginningBalanceImportField] = index;
    }
  });
  return mapping;
}

export function getBeginningBalanceImportAccounts(accounts: ModuleChartAccount[]): ModuleChartAccount[] {
  return flattenAccounts(accounts).filter((account) =>
    account.status === "Active" && !account.children?.length && account.accountCategory !== "Header",
  );
}

const accountKey = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase();
const codeKey = (value: string) => value.trim().replace(/[\s-]/g, "").toLocaleLowerCase();

function editDistance(left: string, right: string) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let index = 1; index <= left.length; index++) {
    let diagonal = previous[0];
    previous[0] = index;
    for (let offset = 1; offset <= right.length; offset++) {
      const above = previous[offset];
      previous[offset] = Math.min(previous[offset] + 1, previous[offset - 1] + 1, diagonal + (left[index - 1] === right[offset - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return previous[right.length];
}

export function suggestBeginningBalanceAccounts(
  uploaded: string,
  accounts: ModuleChartAccount[],
): { account?: ModuleChartAccount; candidates: ModuleChartAccount[] } {
  const available = getBeginningBalanceImportAccounts(accounts);
  const normalizedCode = codeKey(uploaded);
  const normalizedTitle = accountKey(uploaded);
  const exact = normalizedTitle ? available.filter((account) =>
    codeKey(account.accountNumber) === normalizedCode ||
    [account.accountName, account.accountTitle ?? ""].some((value) => accountKey(value) === normalizedTitle),
  ) : [];
  if (exact.length === 1) return { account: exact[0], candidates: exact };

  const shortened = normalizedTitle && exact.length === 0 &&
    (normalizedTitle.includes(" ") || normalizedTitle.length >= 5)
    ? available.filter((account) => accountKey(account.accountName).startsWith(normalizedTitle))
    : [];
  if (shortened.length === 1) return { account: shortened[0], candidates: shortened };

  const related = available.filter((account) =>
    exact.includes(account) ||
    (normalizedCode.length >= 3 && codeKey(account.accountNumber).includes(normalizedCode)) ||
    (normalizedTitle.length >= 4 && (
      accountKey(account.accountName).includes(normalizedTitle) ||
      editDistance(normalizedTitle, accountKey(account.accountName)) <= 2 ||
      accountKey(account.accountType).includes(normalizedTitle) ||
      accountKey(account.accountCategory).includes(normalizedTitle)
    )),
  );
  return { candidates: related.length ? related.slice(0, 12) : available };
}

export function parseBeginningBalanceImportAmount(value: string): number {
  const trimmed = value.trim();
  if (!trimmed || trimmed === "-") return 0;
  const unsigned = trimmed.replace(/^₱\s*/, "").replace(/,/g, "").trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(unsigned)) return NaN;
  return Number(unsigned);
}

export function previewBeginningBalanceImport(
  rows: string[][],
  mapping: BeginningBalanceImportMapping,
  hasHeader: boolean,
  accounts: ModuleChartAccount[],
  choices: Record<number, string> = {},
  excluded: number[] = [],
): BeginningBalanceImportPreviewRow[] {
  const data = rows.map((cells, index) => ({ cells, sourceRow: index + 1 }))
    .slice(hasHeader ? 1 : 0)
    .filter(({ cells }) => cells.some((cell) => cell.trim()));
  return data.map(({ cells, sourceRow }) => {
    const get = (field: BeginningBalanceImportField) =>
      mapping[field] < 0 ? "" : (cells[mapping[field]] ?? "").trim();
    const accountText = get("accountTitle");
    const suggestion = suggestBeginningBalanceAccounts(accountText, accounts);
    const account = getBeginningBalanceImportAccounts(accounts).find((candidate) => candidate.id === choices[sourceRow]) ?? suggestion.account;
    const debit = parseBeginningBalanceImportAmount(get("debit"));
    const credit = parseBeginningBalanceImportAmount(get("credit"));
    const errors = [
      !account && "Choose a valid account for Account Title",
      (!Number.isFinite(debit) || debit < 0) && "Debit must be a nonnegative amount with at most two decimal places",
      (!Number.isFinite(credit) || credit < 0) && "Credit must be a nonnegative amount with at most two decimal places",
      Number.isFinite(debit) && Number.isFinite(credit) && debit > 0 && credit > 0 && "Enter a debit or a credit, not both",
      Number.isFinite(debit) && Number.isFinite(credit) && debit === 0 && credit === 0 && "Enter a debit or credit amount",
    ].filter((value): value is string => Boolean(value));
    const values = createBeginningBalanceUploaderRow(String(sourceRow));
    for (const field of BeginningBalanceImportFields) {
      if (field !== "accountTitle" && field !== "debit" && field !== "credit") {
        values[field] = get(field);
      }
    }
    values.accountCode = account?.accountNumber ?? "";
    values.accountTitle = account?.accountName ?? "";
    values.accntCode = values.accountCode;
    values.accntTitle = values.accountTitle;
    values.debit = Number.isFinite(debit) && debit > 0 ? debit.toFixed(2) : "";
    values.credit = Number.isFinite(credit) && credit > 0 ? credit.toFixed(2) : "";
    return { sourceRow, source: cells, accountText, account, accountCandidates: suggestion.candidates, debit: get("debit"), credit: get("credit"), values, errors, excluded: excluded.includes(sourceRow) };
  });
}

export function mergeBeginningBalanceImportRows(
  current: BeginningBalanceUploaderRow[],
  imported: BeginningBalanceUploaderRow[],
): BeginningBalanceUploaderRow[] {
  if (!imported.length) return current;
  const last = current.at(-1);
  const retained = last && Object.entries(last).every(([key, value]) => key === "id" || !String(value ?? "").trim())
    ? current.slice(0, -1) : current;
  let nextId = Number(getNextBeginningBalanceUploaderRowId(current));
  return [...retained, ...imported.map((row) => ({ ...row, id: String(nextId++) }))];
}
