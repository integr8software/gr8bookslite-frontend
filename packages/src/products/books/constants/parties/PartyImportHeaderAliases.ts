import type { ImportHeaderAliases } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";

export const PartyImportHeaderAliases = {
  "Party Code": ["code", "party no", "party number", "customer code", "vendor code", "client code"],
  Classification: ["class", "party class", "party classification"],
  "Party Entity Type": ["entity type", "person type", "organization type"],
  "Party Types": ["type", "party type", "roles", "party role"],
  "Party Name": ["name", "full name", "legal name", "customer name", "vendor name", "client name"],
  "Trade Name": ["business name", "doing business as", "dba"],
  "First Name": ["given name", "firstname"],
  "Middle Name": ["middle initial", "middlename"],
  "Last Name": ["surname", "family name", "lastname"],
  "TIN No": ["tin", "tin number", "tax id", "tax identification number", "tax number"],
  "ATC Code": ["atc", "tax code"],
  "Contact Person": ["contact", "contact name", "primary contact", "contact person name"],
  Email: ["email address", "e-mail", "mail"],
  "Mobile Number": ["mobile", "mobile no", "cellphone", "phone", "phone number", "contact no", "contact number"],
  Landline: ["telephone", "telephone number", "landline no"],
  "Member Registration Date": ["registration date", "member date", "date registered"],
  Terms: ["payment terms", "term name"],
  "Cash Advance Limit": ["advance limit", "cash limit"],
  "Default Bank Account No": ["default bank account", "bank account no", "bank account number"],
} as const satisfies ImportHeaderAliases;
