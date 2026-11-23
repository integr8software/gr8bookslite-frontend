import { z } from "zod";
import {
  CashAdvanceTypeCashDisbursementMethod,
  CashAdvanceTypeCashDisbursementMethodName,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-type/CashAdvanceTypeConstants";
import type {
  CashAdvanceTypeImportCellErrors,
  CashAdvanceTypeImportColumnId,
  CashAdvanceTypeImportLookups,
  CashAdvanceTypeImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-type/CashAdvanceTypeTypes";
import { CashAdvanceLimitTextSchema } from "@gr8books/frontend/products/books/validations/financial-maintenance/CashAdvanceLimitValidation";
import {
  CashAdvanceTypeDueDateBasisSchema,
  CashAdvanceTypeStatusSchema,
} from "@gr8books/frontend/products/books/validations/financial-maintenance/cash-advance-type/CashAdvanceTypeValidation";

export const CashAdvanceTypeImportSchema = z.object({
  advanceAccount: z.string().trim().min(1, "Advance Disbursement Type is required."),
  code: z.string().trim().max(120, "Code is too long."),
  name: z.string().trim().min(1, "Name is required.").max(150, "Name is too long."),
  description: z.string().trim().max(500, "Description is too long."),
  liquidationTerm: z.string().trim(),
  limit: CashAdvanceLimitTextSchema,
  dueDateBasis: z.union([z.literal(""), CashAdvanceTypeDueDateBasisSchema], { message: "Choose a Due Date Basis from the list." }),
  defaultPaymentMethod: z.string().trim(),
  status: CashAdvanceTypeStatusSchema,
});

const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

export function findCashAdvanceTypeImportTerm(value: string, terms: CashAdvanceTypeImportLookups["terms"]) {
  const normalized = normalize(value);
  return terms.find((term) => term.id === value.trim() || normalize(term.name) === normalized);
}

export function findCashAdvanceTypeImportPaymentMethod(value: string, paymentTypes: CashAdvanceTypeImportLookups["paymentTypes"]) {
  const normalized = normalize(value);
  return paymentTypes.find((payment) => String(payment.value) === value.trim() || normalize(payment.name) === normalized);
}

/** Validates every preview row and attaches per-cell errors plus the resolved import payload for valid rows. */
export function validateCashAdvanceTypeImportRows(
  rows: CashAdvanceTypeImportPreviewRow[],
  lookups: CashAdvanceTypeImportLookups,
): CashAdvanceTypeImportPreviewRow[] {
  const nameCounts = countBy(rows.map((row) => normalize(row.values.name)));
  const codeCounts = countBy(rows.map((row) => normalize(row.values.code)));
  const existingNames = new Map(lookups.existing.map((item) => [normalize(item.name), item.name]));
  const existingCodes = new Map(lookups.existing.filter((item) => item.code).map((item) => [normalize(item.code), item.code]));

  return rows.map((row) => {
    const cellErrors: CashAdvanceTypeImportCellErrors = {};
    const addError = (field: CashAdvanceTypeImportColumnId, message: string) => {
      cellErrors[field] = [...(cellErrors[field] ?? []), message];
    };
    const parsed = CashAdvanceTypeImportSchema.safeParse(row.values);

    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0] as CashAdvanceTypeImportColumnId | undefined;
        if (field) addError(field, field === "status" ? "Choose Active or Inactive." : issue.message);
      });
    }

    const name = normalize(row.values.name);
    const code = normalize(row.values.code);

    if (lookups.numberingMode === "Manual" && !code) addError("code", "Code is required for manual numbering.");
    if (code && existingCodes.has(code)) addError("code", `Code already exists: ${existingCodes.get(code)}.`);
    if (code && (codeCounts.get(code) ?? 0) > 1) addError("code", "Duplicate code in import.");
    if (name && existingNames.has(name)) addError("name", `Cash Advance Type already exists: ${existingNames.get(name)}.`);
    if (name && (nameCounts.get(name) ?? 0) > 1) addError("name", "Duplicate name in import.");

    const term = row.values.liquidationTerm.trim() ? findCashAdvanceTypeImportTerm(row.values.liquidationTerm, lookups.terms) : null;
    if (term === undefined) addError("liquidationTerm", `Liquidation Term "${row.values.liquidationTerm}" was not found.`);

    const isCashDisbursement = normalize(row.values.defaultPaymentMethod) === normalize(CashAdvanceTypeCashDisbursementMethodName);
    const payment = row.values.defaultPaymentMethod.trim() && !isCashDisbursement
      ? findCashAdvanceTypeImportPaymentMethod(row.values.defaultPaymentMethod, lookups.paymentTypes)
      : null;
    if (payment === undefined) addError("defaultPaymentMethod", `Disbursement Method "${row.values.defaultPaymentMethod}" was not found.`);

    const advanceAccounts = lookups.advanceAccounts.filter((account) =>
      account.value === row.values.advanceAccount.trim() ||
      normalize(account.name) === normalize(row.values.advanceAccount) ||
      normalize(account.code) === normalize(row.values.advanceAccount));
    if (advanceAccounts.length !== 1) addError("advanceAccount", "Select a unique active posting account by title, code or ID.");
    const hasErrors = Object.values(cellErrors).some((errors) => Boolean(errors?.length));
    const value =
      parsed.success && !hasErrors
        ? {
            advanceAccountId: advanceAccounts[0]?.value ?? null,
            code: parsed.data.code,
            name: parsed.data.name,
            description: parsed.data.description,
            liquidationTermId: term?.id ?? null,
            limit: parsed.data.limit,
            dueDateBasis: parsed.data.dueDateBasis || null,
            defaultPaymentTypeId: payment ? String(payment.value) : null,
            defaultDisbursementMethod: isCashDisbursement ? CashAdvanceTypeCashDisbursementMethod : null,
            status: parsed.data.status,
          }
        : undefined;

    return { ...row, cellErrors, cellWarnings: {}, rowErrors: [], value };
  });
}

export function cashAdvanceTypeImportRowHasErrors(row: CashAdvanceTypeImportPreviewRow) {
  return row.rowErrors.length > 0 || Object.values(row.cellErrors).some((errors) => Boolean(errors?.length));
}

function countBy(values: string[]) {
  const counts = new Map<string, number>();
  values.filter(Boolean).forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  return counts;
}
