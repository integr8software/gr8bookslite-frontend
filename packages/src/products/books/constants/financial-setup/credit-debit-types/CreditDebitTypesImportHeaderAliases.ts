import type { ImportHeaderAliases } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
import type { CreditDebitTypesImportColumnId } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";

export const CreditDebitTypesImportHeaderAliases = {
  "Memo Type": ["memo type name", "type name", "memo name", "name"],
  "Memo Category": ["category", "memo kind", "kind", "type", "credit/debit", "credit or debit", "credit debit"],
  Purpose: ["description", "remarks", "remark", "notes", "note", "details"],
  "Default Account Code": ["account code", "acct code", "accnt code", "coa code", "gl code", "account number"],
  "Default Account Title": ["account title", "account name", "coa title", "default account", "gl account"],
  Status: ["active status", "record status", "is active", "state"],
} as const satisfies ImportHeaderAliases;

const HeaderFields = {
  "Memo Type": "name",
  "Memo Category": "memoKind",
  Purpose: "description",
  "Default Account Code": "accountCode",
  "Default Account Title": "accountTitle",
  Status: "status",
} as const satisfies Record<keyof typeof CreditDebitTypesImportHeaderAliases, CreditDebitTypesImportColumnId>;

const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");

export function getCreditDebitTypesImportHeaderField(value: string): CreditDebitTypesImportColumnId | null {
  const header = normalize(value);
  for (const [label, field] of Object.entries(HeaderFields)) {
    const aliases = CreditDebitTypesImportHeaderAliases[label as keyof typeof CreditDebitTypesImportHeaderAliases];
    if ([label, ...aliases].some((candidate) => normalize(candidate) === header)) return field;
  }
  return null;
}
