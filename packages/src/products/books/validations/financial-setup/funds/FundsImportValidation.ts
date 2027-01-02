import type { FundDefaultAccount } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import type { FundClassification } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsTypes";
import type { FundsImportColumnId, FundsImportPreviewRow, FundImportLookups } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsImportTypes";
import { formatFundImportOption, matchFundImportOptions } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsImportLookupData";
import { FundFormSchema } from "@gr8books/frontend/products/books/validations/financial-setup/funds/FundsValidation";

const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

export function fundsImportRowHasErrors(row: FundsImportPreviewRow) {
  return row.rowErrors.length > 0 || Object.values(row.cellErrors).some((errors) => errors.length > 0);
}

export function validateFundsImportRows(rows: FundsImportPreviewRow[], existing: string[], lookups: FundImportLookups,
  defaults: Record<FundClassification, FundDefaultAccount> | undefined, ready: boolean): FundsImportPreviewRow[] {
  const existingNames = new Set(existing.map(normalize));
  const counts = new Map<string, number>();
  for (const row of rows) {
    const name = normalize(row.values.fundName);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return rows.map((row) => {
    const values = { ...row.values };
    const lookupSuggestions: FundImportLookups = {};
    const cellErrors: FundsImportPreviewRow["cellErrors"] = {};
    const rowErrors: string[] = [];
    const addError = (field: FundsImportColumnId, message: string) => {
      (cellErrors[field] ??= []).push(message);
    };
    const resolve = (field: FundsImportColumnId, fallbackId?: string | null) => {
      const text = values[field].trim();
      const options = lookups[field] ?? [];
      const matches = text ? matchFundImportOptions(text, options, field !== "currency")
        : options.filter((option) => option.id === fallbackId);
      if (matches.length === 1) {
        values[field] = formatFundImportOption(matches[0]);
        return matches[0].id;
      }
      if (text) {
        lookupSuggestions[field] = matches.length ? matches : options.slice(0, 50);
        addError(field, matches.length ? "Multiple matches. Select one of the suggestions." : "Select an available value from the lookup.");
      }
      return "";
    };

    if (!ready) rowErrors.push("Fund validation references are unavailable.");
    const custodianPartyId = resolve("custodian");
    const custodian = lookups.custodian?.find((option) => option.id === custodianPartyId);
    const classification = values.classification as FundClassification;
    const form = FundFormSchema.safeParse({
      classification, accountingMethod: values.accountingMethod, fundName: values.fundName,
      custodianPartyId, responsibilityCenterId: resolve("responsibilityCenter", custodian?.defaultCenterId),
      fundAccountId: resolve("fundAccount", defaults?.[classification]?.accountId),
      cashOverAccountId: resolve("cashOverAccount"), cashShortAccountId: resolve("cashShortAccount"),
      projectId: resolve("project"), currencyCode: resolve("currency", "PHP"), remarks: values.remarks,
    });
    const schemaFields: Record<string, FundsImportColumnId> = {
      classification: "classification", accountingMethod: "accountingMethod", fundName: "fundName",
      custodianPartyId: "custodian", responsibilityCenterId: "responsibilityCenter", fundAccountId: "fundAccount",
      cashOverAccountId: "cashOverAccount", cashShortAccountId: "cashShortAccount", projectId: "project", currencyCode: "currency", remarks: "remarks",
    };
    if (!form.success) for (const issue of form.error.issues) {
      const field = schemaFields[String(issue.path[0])];
      if (field && !cellErrors[field]) addError(field, issue.message);
    }
    const name = normalize(values.fundName);
    if (name && (existingNames.has(name) || (counts.get(name) ?? 0) > 1)) addError("fundName", "Fund name already exists or is duplicated in this upload.");
    return { ...row, values, lookupSuggestions, cellErrors, rowErrors, formValues: form.success && !Object.keys(cellErrors).length && !rowErrors.length ? form.data : undefined };
  });
}
