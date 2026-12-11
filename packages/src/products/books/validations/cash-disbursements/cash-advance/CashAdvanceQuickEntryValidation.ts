import { z } from "zod";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { toArrivalInputValue } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import { createCashAdvanceQuickEntryRow } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceQuickEntryData";
import type { CashAdvanceImportRecord } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceImportData";
import type {
  CashAdvanceQuickEntryLookupOption,
  CashAdvanceQuickEntryLookups,
  CashAdvanceQuickEntryRow,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceQuickEntryTypes";

const IsoDate = /^\d{4}-\d{2}-\d{2}$/;
const optionalIsoDate = (label: string) => z.string().refine((value) => !value || IsoDate.test(value), `${label} must be a valid date (YYYY-MM-DD).`);

const CashAdvanceQuickEntryRowSchema = z
  .object({
    cashAdvanceTypeId: z.string().min(1, "Select a Cash Advance Type."),
    requestorCode: z.string().min(1, "Select a Requestor."),
    recipientCode: z.string().min(1, "Select an Advance Recipient."),
    amount: z.string().refine((value) => parseMoneyNumberInput(value) > 0, "Enter an Amount greater than zero."),
    documentDate: z.string().regex(IsoDate, "Enter a CA Date."),
    dateNeeded: optionalIsoDate("Date Needed"),
    expectedEventDate: z.string().refine((value) => !value || IsoDate.test(value) || (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}+08:00`).getTime())), "Enter a valid Expected Event Date & Time."),
    particulars: z.string().max(500, "Particulars must be 500 characters or fewer."),
    remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
  })
  .refine((row) => !row.dateNeeded || row.dateNeeded >= row.documentDate, { message: "Date Needed cannot be before the CA Date.", path: ["dateNeeded"] });

/** First problem per row, keyed by row ID. */
export function validateCashAdvanceQuickEntryRows(rows: CashAdvanceQuickEntryRow[]): Record<string, string> {
  return Object.fromEntries(
    rows.flatMap((row) => {
      const result = CashAdvanceQuickEntryRowSchema.safeParse(row);
      return result.success ? [] : [[row.id, result.error.issues[0].message]];
    }),
  );
}

const normalize = (value: string) => value.trim().toLowerCase();

function resolveLookup(options: CashAdvanceQuickEntryLookupOption[], raw: string, label: string, rowNumber: number) {
  if (!raw.trim()) return "";
  const key = normalize(raw);
  const match = options.find((option) => normalize(option.value) === key || normalize(option.name) === key || (option.code && normalize(option.code) === key));
  if (!match) throw new Error(`Row ${rowNumber}: ${label} "${raw}" was not found.`);
  return match.value;
}

function normalizeImportDate(raw: string, label: string, rowNumber: number, allowTime = false) {
  const value = raw.trim();
  if (!value) return "";
  if (IsoDate.test(value)) return value;
  if (allowTime && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const instant = /(?:Z|[+-]\d{2}:\d{2})$/.test(value) ? value : `${value}+08:00`;
    const local = toArrivalInputValue(instant);
    if (local) return local;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) throw new Error(`Row ${rowNumber}: ${label} "${raw}" is not a valid date. Use YYYY-MM-DD.`);
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
}

/** Resolves uploaded names/codes to IDs. Stops at the first bad row; row numbers count the header as row 1. */
export function mapCashAdvanceQuickEntryImportRows(records: CashAdvanceImportRecord[], lookups: CashAdvanceQuickEntryLookups): CashAdvanceQuickEntryRow[] {
  return records.map((record, index) => {
    const rowNumber = index + 2;
    const amount = record.amount.replaceAll(",", "").trim();
    if (amount && !(Number(amount) >= 0)) throw new Error(`Row ${rowNumber}: Amount "${record.amount}" is not a number.`);
    return createCashAdvanceQuickEntryRow({
      cashAdvanceTypeId: resolveLookup(lookups.cashAdvanceTypes, record.cashAdvanceTypeId, "Cash Advance Type", rowNumber),
      requestorCode: resolveLookup(lookups.employees, record.requestorCode, "Requestor", rowNumber),
      recipientCode: resolveLookup(lookups.employees, record.recipientCode, "Advance Recipient", rowNumber),
      amount,
      documentDate: normalizeImportDate(record.documentDate, "CA Date", rowNumber) || new Date().toISOString().slice(0, 10),
      dateNeeded: normalizeImportDate(record.dateNeeded, "Date Needed", rowNumber),
      expectedEventDate: normalizeImportDate(record.expectedEventDate, "Expected Event Date", rowNumber, true),
      responsibilityCenter: resolveLookup(lookups.responsibilityCenters, record.responsibilityCenter, "Responsibility Center", rowNumber),
      projectName: resolveLookup(lookups.projects, record.projectName, "Project", rowNumber),
      paymentMethod: resolveLookup(lookups.paymentMethods, record.paymentMethod, "Payment Method", rowNumber),
      fromBankId: resolveLookup(lookups.banks, record.fromBankId, "From Bank", rowNumber),
      toBank: record.toBank,
      toAccountNo: record.toAccountNo,
      particulars: record.particulars.slice(0, 500),
      remarks: record.remarks.slice(0, 500),
    });
  });
}
