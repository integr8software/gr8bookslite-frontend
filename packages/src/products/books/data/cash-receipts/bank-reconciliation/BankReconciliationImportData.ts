import { z } from "zod";
import type { BankReconciliationCheckingItem, BankReconciliationItemType } from "@gr8books/frontend/products/books/types/cash-receipts/bank-reconciliation/BankReconciliationTypes";

export function parseBankReconciliationImportRows(source: string): string[][] {
  const text = source.replace(/^\uFEFF/, "");
  const delimiter = text.split(/\r?\n/, 1)[0]?.includes("\t") ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') { cell += '"'; index += 1; }
      else quoted = !quoted;
    } else if (char === delimiter && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; cell = "";
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}
export const bankReconciliationImportFields = [
  { id: "appDate", label: "AppDate", aliases: ["app date", "date", "application date"] },
  { id: "vceName", label: "VCEName", aliases: ["vce name", "party", "payee", "name"] },
  { id: "refType", label: "RefType", aliases: ["ref type", "reference type"] },
  { id: "transNo", label: "TransNo", aliases: ["trans no", "transaction number", "transaction no", "reference no"] },
  { id: "checkNo", label: "CheckNo", aliases: ["check no", "check number", "cheque number"] },
  { id: "remarks", label: "Remarks", aliases: ["description", "memo"] },
  { id: "amount", label: "Amount", aliases: ["deposit amount", "check amount", "value"] },
  { id: "transacted", label: "Transacted", aliases: ["posted", "transaction status"] },
] as const;

export type BankReconciliationImportField = (typeof bankReconciliationImportFields)[number]["id"];
export type BankReconciliationImportMapping = Record<BankReconciliationImportField, number>;
const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
const dateSchema = z.iso.date();

export function emptyBankReconciliationImportMapping(): BankReconciliationImportMapping {
  return Object.fromEntries(bankReconciliationImportFields.map(({ id }) => [id, -1])) as BankReconciliationImportMapping;
}

export function positionalBankReconciliationImportMapping(itemType: BankReconciliationItemType): BankReconciliationImportMapping {
  const mapping = emptyBankReconciliationImportMapping();
  bankReconciliationImportFields.filter((field) => itemType === "check" || field.id !== "checkNo")
    .forEach(({ id }, index) => { mapping[id] = index; });
  return mapping;
}

export function suggestBankReconciliationImportMapping(headers: string[]): BankReconciliationImportMapping {
  const mapping = emptyBankReconciliationImportMapping();
  const used = new Set<number>();
  for (const field of bankReconciliationImportFields) {
    const index = headers.findIndex((header, position) => !used.has(position) && [field.label, ...field.aliases].some((alias) => normalize(header) === normalize(alias)));
    if (index >= 0) { mapping[field.id] = index; used.add(index); }
  }
  return mapping;
}

export type BankReconciliationImportPreview = { row: number; values: Record<BankReconciliationImportField, string>; item?: BankReconciliationCheckingItem; error: string };

export function previewBankReconciliationImportRows(source: string[][], mapping: BankReconciliationImportMapping, hasHeader: boolean, itemType: BankReconciliationItemType, existing: BankReconciliationCheckingItem[], excluded: number[] = []): BankReconciliationImportPreview[] {
  const seen = new Set(existing.filter((item) => item.itemType === itemType).map((item) => `${normalize(item.transNo)}|${normalize(item.checkNo ?? "")}`));
  return source.slice(hasHeader ? 1 : 0).map((cells, index) => {
    const row = index + (hasHeader ? 2 : 1);
    const values = Object.fromEntries(bankReconciliationImportFields.map(({ id }) => [id, mapping[id] >= 0 ? (cells[mapping[id]] ?? "").trim() : ""])) as Record<BankReconciliationImportField, string>;
    const amount = Number(values.amount.replace(/[,₱$\s]/g, ""));
    const key = `${normalize(values.transNo)}|${normalize(values.checkNo)}`;
    const error = excluded.includes(row) ? "Removed by user"
      : !dateSchema.safeParse(values.appDate).success ? "AppDate must be YYYY-MM-DD."
      : !values.vceName ? "VCEName is required."
      : !values.refType ? "RefType is required."
      : !values.transNo ? "TransNo is required."
      : !values.amount || !Number.isFinite(amount) || amount <= 0 ? "Amount must be greater than zero."
      : seen.has(key) ? "This transaction is already in the reconciliation or import." : "";
    if (!error) seen.add(key);
    const item: BankReconciliationCheckingItem | undefined = !error ? {
      id: `br-import-${crypto.randomUUID()}`, appDate: values.appDate, vceName: values.vceName,
      refType: values.refType, transNo: values.transNo, checkNo: values.checkNo || undefined,
      remarks: values.remarks, amount, transacted: values.transacted || "Yes", itemType, isCleared: false,
    } : undefined;
    return { row, values, item, error };
  });
}
