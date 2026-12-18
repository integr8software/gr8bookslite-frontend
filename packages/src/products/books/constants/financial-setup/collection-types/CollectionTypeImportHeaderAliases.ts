import type { ImportHeaderAliases } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
import type { CollectionTypeImportColumnId } from "@gr8books/frontend/products/books/types/financial-setup/collection-types/CollectionTypeTypes";

export const CollectionTypeImportHeaderAliases = {
  "Collection Type Name": ["collection name", "receipt type name", "receipt type", "type name", "default name", "name"],
  "Account Code": ["acct code", "accnt code", "coa code", "chart account code", "account number"],
  "Account Title": ["account name", "coa title", "chart account title", "revenue account", "revenue account title"],
  Description: ["remarks", "remark", "notes", "note", "details", "type description"],
  Type: ["collection type", "category", "record type"],
  Status: ["active status", "record status", "is active", "state"],
} as const satisfies ImportHeaderAliases;

const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");

export function getCollectionTypeImportHeaderField(value: string): CollectionTypeImportColumnId | null {
  const header = normalize(value);
  const fields = {
    "Collection Type Name": "collectionTypeName",
    "Account Code": "accountCode",
    "Account Title": "accountTitle",
    Description: "description",
    Type: "type",
    Status: "status",
  } as const;
  for (const [label, field] of Object.entries(fields)) {
    const aliases = CollectionTypeImportHeaderAliases[label as keyof typeof CollectionTypeImportHeaderAliases];
    if ([label, ...aliases].some((candidate) => normalize(candidate) === header)) return field;
  }
  return null;
}
