import type { ImportHeaderAliases } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";

export const ServicesImportHeaderAliases = {
  "Service Name": ["name of service", "service title", "services", "name"],
  "Type of Service": ["service type", "type", "purchase or sale", "transaction type"],
  Description: ["details", "remarks", "notes", "service description"],
  "Account Code": ["acct code", "accnt code", "coa code", "account number", "revenue account code", "revenue account id", "account id"],
  "Account Title": ["account name", "coa title", "revenue account title", "expense account title", "revenue account"],
  Status: ["active status", "record status", "is active", "state"],
} as const satisfies ImportHeaderAliases;

export const CashAdvanceTypeImportHeaderAliases = {
  Code: ["type code", "cash advance code", "cash advance type code"],
  Name: ["type name", "cash advance type", "cash advance type name", "advance name"],
  Description: ["details", "remarks", "notes"],
  "Liquidation Term": ["term", "liquidation", "liquidation period"],
  Limit: ["cash advance limit", "amount limit", "maximum amount", "max limit"],
  "Due Date Basis": ["due basis", "basis", "due date", "date basis"],
  "Default Disbursement Method": ["disbursement method", "default payment method", "payment method", "payment type"],
  Status: ["active status", "record status", "is active", "state"],
  "Account Code": ["advance account", "advance account code", "acct code", "accnt code", "coa code", "account number"],
  "Account Title": ["advance account title", "account name", "coa title", "advance account name"],
} as const satisfies ImportHeaderAliases;

export const DiscountImportHeaderAliases = {
  "Discount Name": ["name", "discount", "discount title"],
  Type: ["transaction type", "purchase or sale", "applies to"],
  Description: ["details", "remarks", "notes", "discount description"],
  "Discount Type": ["value type", "value kind", "percentage or fixed"],
  "Discount Value": ["value", "amount", "discount amount", "rate", "percentage"],
  Status: ["active status", "record status", "is active", "state"],
} as const satisfies ImportHeaderAliases;

export const PaymentTermsImportHeaderAliases = {
  "Term Name": ["name", "term", "payment term", "payment terms", "terms name"],
  Datemode: ["date mode", "date basis", "mode", "period unit", "day month year"],
  Period: ["term period", "duration", "days", "number of days", "length"],
  Description: ["details", "remarks", "notes", "term description"],
  Status: ["active status", "record status", "is active", "state"],
} as const satisfies ImportHeaderAliases;

export const ResponsibilityCenterImportHeaderAliases = {
  Code: ["center code", "responsibility code", "responsibility center code", "rc code"],
  Name: ["center name", "responsibility center", "responsibility center name", "rc name", "cost center name", "revenue center name", "profit center name", "investment center name"],
  Classification: ["center classification", "responsibility center classification", "financial type", "financial classification", "class"],
  Type: ["center type", "responsibility type", "responsibility center type", "category"],
  "Parent Center": ["parent", "parent code", "parent name", "parent responsibility center", "parent responsibility center code", "parent responsibility center name"],
  Manager: ["person in charge", "head", "center manager"],
  Status: ["active status", "record status", "is active", "state"],
  Description: ["details", "remarks", "notes"],
} as const satisfies ImportHeaderAliases;

export function getFinancialSetupImportHeaderField<T extends string>(
  value: string,
  labels: readonly string[],
  fields: readonly T[],
  aliases: ImportHeaderAliases,
): T | null {
  const normalize = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");
  const normalized = normalize(value);
  for (const [index, label] of labels.entries()) {
    if ([label, ...(aliases[label] ?? [])].some((candidate) => normalize(candidate) === normalized)) return fields[index] ?? null;
  }
  return null;
}
