import type { ImportHeaderAliases } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
import type { DisbursementTypeImportColumnId } from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes";

export const DisbursementTypeImportHeaderAliases = {
  "Disbursement Type Name": [
    "expense/disbursement type name", "expense type name", "disbursement type", "expense type",
    "type name", "type", "name", "default name", "default account name", "disbursement name",
    "expense name", "expense/disbursement name", "disbursement category", "expense category",
  ],
  "Account Code": ["coa code", "chart account code", "account number", "acct code"],
  "Account Title": ["account name", "coa title", "chart account title", "expense account", "expense account title"],
  Description: ["remarks", "remark", "notes", "note", "details", "type description"],
  Status: ["active status", "record status", "is active", "state"],
} as const satisfies ImportHeaderAliases;

const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");

export function getDisbursementTypeImportHeaderField(value: string): DisbursementTypeImportColumnId | null {
  const header = normalize(value);
  const fields = {
    "Disbursement Type Name": "disbursementTypeName",
    "Account Code": "accountCode",
    "Account Title": "accountTitle",
    Description: "description",
    Status: "status",
  } as const;
  for (const [label, field] of Object.entries(fields)) {
    const aliases = DisbursementTypeImportHeaderAliases[label as keyof typeof DisbursementTypeImportHeaderAliases];
    if ([label, ...aliases].some((candidate) => normalize(candidate) === header)) return field;
  }
  return null;
}
