import type { ImportHeaderAliases } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";

export const CreditDebitTypesImportHeaderAliases = {
  "Memo Type": ["memo type name", "credit/debit type", "type name", "name", "memo name"],
  "Memo Category": ["category", "memo kind", "credit or debit", "credit/debit", "transaction type", "memo classification"],
  Purpose: ["description", "details", "remarks", "notes", "reason"],
  "Default Account Code": ["account code", "coa code", "chart account code", "account number", "acct code"],
  "Default Account Title": ["default account", "account title", "account name", "coa title", "chart account title"],
  Status: ["active status", "record status", "is active", "state"],
} as const satisfies ImportHeaderAliases;
