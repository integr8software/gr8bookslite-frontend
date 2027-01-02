import type { ImportHeaderAliases } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
export const FundsImportHeaderAliases = {
  "Fund Name": ["name", "fund description"],
  "Fund Type": ["classification", "type"],
  "Custodian Name": ["custodian", "employee", "employee code", "custodian code", "custodian code / name", "employee name", "party code", "party name"],
  "Responsibility Center": ["RC", "RC code", "responsibility center code", "center code", "center", "department"],
  "Accounting Method": ["method"],
  "Fund Account Title": ["fund account", "fund account code", "account code", "account title", "GL code"],
  "Cash Over Account Title": ["cash over account", "cash over account code", "overage account", "cash over code"],
  "Cash Short Account Title": ["cash short account", "cash short account code", "shortage account", "cash short code"],
  "Project Name": ["project", "project code"],
  Currency: ["currency code"],
  Remarks: ["notes", "description"],
} as const satisfies ImportHeaderAliases;
