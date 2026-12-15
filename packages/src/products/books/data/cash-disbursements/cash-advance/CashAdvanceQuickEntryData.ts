import type { CreateCashAdvanceDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  CashAdvanceQuickEntryLookups,
  CashAdvanceQuickEntryRow,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceQuickEntryTypes";

export function createCashAdvanceQuickEntryRow(values: Partial<CashAdvanceQuickEntryRow> = {}): CashAdvanceQuickEntryRow {
  return {
    id: `ca-quick-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    cashAdvanceTypeId: "",
    requestorCode: "",
    recipientCode: "",
    amount: "",
    documentDate: new Date().toISOString().slice(0, 10),
    dateNeeded: "",
    expectedEventDate: "",
    responsibilityCenter: "",
    projectName: "",
    paymentMethod: "",
    fromBankId: "",
    toBank: "",
    toAccountNo: "",
    particulars: "",
    remarks: "",
    ...values,
  };
}

/** A row counts as an entry once anything besides its defaults is filled in. */
export function isCashAdvanceQuickEntryRowPopulated(row: CashAdvanceQuickEntryRow) {
  return Boolean(
    row.cashAdvanceTypeId || row.requestorCode || row.recipientCode || row.amount.trim() || row.dateNeeded ||
      row.expectedEventDate || row.responsibilityCenter || row.projectName || row.paymentMethod || row.fromBankId ||
      row.toBank.trim() || row.toAccountNo.trim() || row.particulars.trim() || row.remarks.trim(),
  );
}

/** Advance Recipients that appear on more than one row: allowed, but worth a warning. */
export function findRepeatedCashAdvanceRecipients(rows: CashAdvanceQuickEntryRow[], employees: CashAdvanceQuickEntryLookups["employees"]) {
  const counts = new Map<string, number>();
  for (const row of rows) if (row.recipientCode) counts.set(row.recipientCode, (counts.get(row.recipientCode) ?? 0) + 1);
  return [...counts].filter(([, count]) => count > 1).map(([code]) => employees.find((employee) => employee.value === code)?.name || code);
}

/** One draft Cash Advance per row; the backend derives the advance account and due date from the Cash Advance Type. */
export function mapCashAdvanceQuickEntryRowToDto(
  row: CashAdvanceQuickEntryRow,
  lookups: CashAdvanceQuickEntryLookups,
  currency: string,
): CreateCashAdvanceDto {
  const nameOf = (options: { value: string; name: string }[], value: string) => options.find((option) => option.value === value)?.name ?? "";
  const project = lookups.projects.find((option) => option.value === row.projectName);
  return {
    status: "DRAFT",
    documentDate: row.documentDate,
    cashAdvanceTypeId: row.cashAdvanceTypeId,
    requestorCode: row.requestorCode,
    requestorName: nameOf(lookups.employees, row.requestorCode),
    partyCode: row.recipientCode,
    partyName: nameOf(lookups.employees, row.recipientCode),
    amount: row.amount.replaceAll(",", "").trim(),
    currency,
    exchangeRate: "1.00",
    ...(row.dateNeeded ? { dateNeededAt: new Date(`${row.dateNeeded}T00:00:00`).toISOString() } : {}),
    ...(row.expectedEventDate ? { expectedEventDate: row.expectedEventDate.slice(0, 10), ...(row.expectedEventDate.includes("T") ? { expectedEventAt: new Date(`${row.expectedEventDate}+08:00`).toISOString() } : {}) } : {}),
    ...(row.responsibilityCenter ? { responsibilityCenter: row.responsibilityCenter } : {}),
    ...(row.projectName ? { projectName: row.projectName, projectCode: project?.code && project.code !== row.projectName ? project.code : undefined } : {}),
    ...(row.paymentMethod ? { paymentMethod: row.paymentMethod } : {}),
    ...(row.fromBankId ? { fromBankId: row.fromBankId } : {}),
    ...(row.toBank.trim() ? { toBank: row.toBank.trim() } : {}),
    ...(row.toAccountNo.trim() ? { toAccountNo: row.toAccountNo.trim() } : {}),
    ...(row.particulars.trim() || row.remarks.trim() ? { particulars: row.particulars.trim() || row.remarks.trim() } : {}),
    ...(row.remarks.trim() ? { remarks: row.remarks.trim() } : {}),
  };
}

/** Splits a backend "Row N: message" error so it can be shown on that row. */
export function parseCashAdvanceQuickEntryRowError(message: string): { rowNumber: number; message: string } | null {
  const match = /^Row (\d+): ([\s\S]+)$/.exec(message.trim());
  return match ? { rowNumber: Number(match[1]), message: match[2] } : null;
}
