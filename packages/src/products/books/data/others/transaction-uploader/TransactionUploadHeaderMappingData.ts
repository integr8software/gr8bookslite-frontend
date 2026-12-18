import { parseCsvRows, parseTransactionUploadTable } from "@gr8books/frontend/products/books/data/others/transaction-uploader/TransactionUploaderImportData";
import type { TransactionUploadCode } from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploaderConstants";

export type TransactionUploadColumnMapping = Record<string, number>;

const aliases: Record<string, string[]> = {
  documentDate: ["date", "transaction date", "voucher date", "dv date"],
  partyName: ["supplier", "supplier name", "vendor", "vendor name", "payee", "payee name"],
  partyCode: ["supplier code", "vendor code", "payee code"],
  customerName: ["customer", "client", "client name"],
  customerCode: ["client code"],
  amount: ["total", "total amount", "gross amount"],
  remarks: ["notes", "memo", "description"],
  "Line 1 Party Name": ["detail party", "detail party name", "line party", "line party name"],
  "Line 1 Disbursement Type": ["disbursement type", "expense type", "expense category", "type"],
  "Line 1 Amount": ["detail amount", "line amount", "expense amount"],
  "Line 1 Particulars": ["detail particulars", "line particulars", "description", "particulars"],
};

const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");

function score(header: string, field: string) {
  const input = normalize(header);
  const target = normalize(field);
  if (!input) return 0;
  if (input === target || input.replaceAll(" ", "") === target.replaceAll(" ", "")) return 100;
  if ((aliases[field] ?? []).some((alias) => input === normalize(alias))) return 85;
  if (input.length >= 5 && target.startsWith(input)) return 60;
  return 0;
}

export function suggestTransactionUploadMapping(headers: string[], fields: readonly string[]): TransactionUploadColumnMapping {
  const mapping: TransactionUploadColumnMapping = {};
  const used = new Set<number>();
  for (const field of fields) {
    const ranked = headers.map((header, index) => ({ index, value: score(header, field) }))
      .filter(({ index, value }) => value > 0 && !used.has(index))
      .sort((left, right) => right.value - left.value || left.index - right.index);
    mapping[field] = ranked[0]?.index ?? -1;
    if (ranked[0]) used.add(ranked[0].index);
  }
  return mapping;
}

export function mapTransactionUploadRows(sourceRows: string[][], fields: readonly string[], mapping: TransactionUploadColumnMapping, moduleCode: TransactionUploadCode, hasHeader = true) {
  const mapped = [Array.from(fields), ...sourceRows.slice(hasHeader ? 1 : 0).map((row) => fields.map((field) => {
    const column = mapping[field] ?? -1;
    return column >= 0 ? row[column] ?? "" : "";
  }))];
  return parseTransactionUploadTable(mapped, moduleCode);
}

export function parsePastedTransactionTable(source: string): string[][] {
  const rows = source.replace(/^\uFEFF/, "").split(/\r?\n/).filter((row) => row.trim());
  if (!rows.length) return [];
  if (rows[0].includes("\t")) return rows.map((row) => row.split("\t"));
  return parseCsvRows(source);
}
