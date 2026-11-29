import { CashAdvanceStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { ResponsibilityCenterInitialFormValues } from "@gr8books/frontend/products/books/data/financial-maintenance/responsibility-center/ResponsibilityCenterData";
import type {
  CashAdvanceAccountingEntry,
  CashAdvanceFormValues,
  CashAdvanceItem,
  CashAdvanceRecord,
  CashAdvanceStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type {
  ResponsibilityCenter,
  ResponsibilityCenterClassification,
  ResponsibilityCenterFormValues,
  ResponsibilityCenterTypeOption,
} from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseFiniteNumber } from "@gr8books/frontend/shared/utils/number.util";
import { createVoucherPaymentTypeOptions } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import { isCashPaymentClassification } from "@gr8books/frontend/products/books/data/financial-maintenance/payment-type/PaymentTypeData";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";

/** Manila date + 24h time, e.g. "22 Nov 2026, 17:00". */
export function formatCashAdvanceDueAt(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

/** Value for a datetime-local input from a stored date (YYYY-MM-DD) or ISO date-time, in local time. */
export function toArrivalInputValue(value?: string) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
}

/**
 * Liquidation due for a Cash Advance Type, mirroring the backend:
 * fund-release basis waits for the first posted release; arrival basis is provisional
 * from the expected arrival until the actual arrival is recorded. Hour terms are elapsed hours.
 */
export function describeCashAdvanceTypeDue({
  basis,
  expectedEventDate,
  savedDueAt,
  term,
  termUnit,
}: {
  basis: string;
  expectedEventDate?: string;
  savedDueAt?: string;
  term: number;
  termUnit: string;
}): { label: string; hint: string; dueDate: string } {
  const unit = termUnit === "HOURS" ? "HOUR" : termUnit;
  const termLabel = `${term} ${unit.toLowerCase()}${term === 1 ? "" : "s"}`;
  if (savedDueAt) {
    const due = new Date(savedDueAt);
    return { label: formatCashAdvanceDueAt(due), hint: `Liquidate within ${termLabel}.`, dueDate: due.toISOString().slice(0, 10) };
  }
  if (basis === "CASH_RELEASE") {
    return { label: "Awaiting fund release", hint: `Due ${termLabel} after the first fund release posts.`, dueDate: "" };
  }
  if (!expectedEventDate) {
    return { label: "Enter the expected arrival", hint: `Due ${termLabel} after arrival.`, dueDate: "" };
  }
  const start = new Date(expectedEventDate.includes("T") ? expectedEventDate : `${expectedEventDate}T00:00:00.000Z`);
  const due =
    unit === "HOUR"
      ? new Date(start.getTime() + term * 3600000)
      : new Date(`${calculateCashAdvanceLiquidationDueDate(expectedEventDate.includes("T") ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date(expectedEventDate)) : expectedEventDate, term, unit)}T00:00:00.000Z`);
  if (Number.isNaN(due.getTime())) return { label: "", hint: "", dueDate: "" };
  return {
    label: formatCashAdvanceDueAt(due),
    hint: `Provisional from the expected arrival; recalculated when the actual arrival is recorded (${termLabel}).`,
    dueDate: due.toISOString().slice(0, 10),
  };
}

export function replaceCashAdvanceRow<TRow extends { id: string }>(rows: TRow[], rowId: string, updates: Partial<TRow>) {
  return rows.map((row) => (row.id === rowId ? { ...row, ...updates } : row));
}

export function removeCashAdvanceRow<TRow extends { id: string }>(rows: TRow[], rowId: string) {
  return rows.length > 1 ? rows.filter((row) => row.id !== rowId) : rows;
}

export function calculateCashAdvanceLiquidationDueDate(
  documentDate: string,
  period: number,
  dateMode: string,
): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(documentDate) || !Number.isInteger(period) || period < 0) return "";
  const start = new Date(`${documentDate}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) return "";
  const result = new Date(start);
  if (dateMode === "DAY") {
    result.setUTCDate(result.getUTCDate() + period);
  } else if (dateMode === "MONTH" || dateMode === "YEAR") {
    const targetMonth = result.getUTCMonth() + (dateMode === "MONTH" ? period : period * 12);
    const lastDay = new Date(Date.UTC(result.getUTCFullYear(), targetMonth + 1, 0)).getUTCDate();
    result.setUTCDate(1);
    result.setUTCMonth(targetMonth);
    result.setUTCDate(Math.min(start.getUTCDate(), lastDay));
  } else {
    return "";
  }
  return result.toISOString().slice(0, 10);
}

export function withCashAdvanceRemarksFallback<T extends { particulars?: string }>(row: T, remarks: string): T {
  const particulars = row.particulars?.trim() || remarks.trim();
  return { ...row, particulars };
}

export function syncCashAdvanceRemarks(values: CashAdvanceFormValues, remarks: string): CashAdvanceFormValues {
  const syncRow = <T extends { particulars?: string }>(row: T): T => {
    const particulars = row.particulars?.trim() || "";
    return !particulars || particulars === values.remarks.trim()
      ? { ...row, particulars: remarks.trim() }
      : row;
  };
  return { ...syncRow(values), remarks, accountingEntries: values.accountingEntries.map(syncRow) };
}

/** One-line view of a Cash Advance (its single Advance Recipient) for tables, reports and approval. */
export function getCashAdvanceRecipientLine(values: CashAdvanceFormValues, id = "ca-recipient"): CashAdvanceItem {
  return {
    id,
    partyCode: values.partyCode,
    partyName: values.partyName,
    disbursementTypeId: values.disbursementTypeId,
    disbursementType: values.accountTitle,
    cashAdvanceBalance: values.cashAdvanceBalance,
    cashAdvanceLimit: values.cashAdvanceLimit,
    particulars: values.particulars,
    amount: values.amount,
    approvedAmount: values.approvedAmount ?? null,
    responsibilityCenter: values.responsibilityCenter,
  };
}

export function createBlankCashAdvanceAccountingEntry(
  values: Partial<CashAdvanceAccountingEntry> = {},
): CashAdvanceAccountingEntry {
  const particulars = values.particulars ?? "";
  return {
    accountCode: "",
    accountTitle: "",
    credit: "",
    debit: "",
    id: `ca-accounting-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    particulars,
    partyCode: "",
    partyName: "",
    responsibilityCenter: "",
    ...values,
  };
}

export function createCashAdvanceFormValues(baseCurrencyCode = "PHP"): CashAdvanceFormValues {
  const today = new Date().toISOString().slice(0, 10);

  return {
    cashAdvanceTypeId: "",
    expectedEventDate: "",
    accountCode: "",
    accountTitle: "",
    disbursementTypeId: "",
    accountingEntries: [createBlankCashAdvanceAccountingEntry()],
    attachments: [],
    contractNo: "",
    costCenter: "",
    currency: baseCurrencyCode,
    documentDate: today,
    liquidationDueDate: "",
    dateNeededAt: "",
    exchangeRate: "1.00",
    partyCode: "",
    partyName: "",
    requestorCode: "",
    requestorName: "",
    amount: "",
    approvedAmount: null,
    particulars: "",
    responsibilityCenter: "",
    cashAdvanceBalance: "",
    cashAdvanceLimit: "",
    paymentMethod: "",
    fromBankId: "",
    fromAccountNo: "",
    toBank: "",
    toAccountNo: "",
    projectCode: "",
    projectName: "",
    projectRef: "",
    remarks: "",
    status: CashAdvanceStatuses.Open,
    totalAmount: "",
    transNo: "",
  };
}

export function createCashAdvanceFormValuesFromRecord(
  record: CashAdvanceRecord,
): CashAdvanceFormValues {
  const remarks = (record.formValues?.remarks ?? record.remarks).trim();
  if (record.formValues) {
    return {
      ...createCashAdvanceFormValues(),
      ...record.formValues,
      remarks,
      expectedEventAt: record.expectedEventAt ?? record.formValues.expectedEventAt ?? "",
      actualEventAt: record.actualEventAt ?? record.formValues.actualEventAt ?? "",
      actualEventDate: record.actualEventDate ?? record.formValues.actualEventDate ?? "",
      requestorCode: record.formValues.requestorCode ?? record.requestorCode ?? "",
      requestorName: record.formValues.requestorName ?? record.requestorName ?? "",
      amount: record.formValues.amount ?? String(record.amount || ""),
      approvedAmount: record.formValues.approvedAmount ?? record.approvedAmount ?? null,
      particulars: withCashAdvanceRemarksFallback({ particulars: record.formValues.particulars ?? record.particulars ?? "" }, remarks).particulars,
      responsibilityCenter: record.formValues.responsibilityCenter ?? record.costCenter ?? "",
      cashAdvanceBalance: record.formValues.cashAdvanceBalance ?? "",
      cashAdvanceLimit: record.formValues.cashAdvanceLimit ?? "",
      accountingEntries: (record.formValues.accountingEntries ?? []).map((entry) => withCashAdvanceRemarksFallback(entry, remarks)),
      paymentMethod: record.formValues.paymentMethod ?? record.paymentMethod ?? "",
      fromBankId: record.formValues.fromBankId ?? record.fromBankId ?? "",
      fromAccountNo: record.formValues.fromAccountNo ?? record.fromAccountNo ?? "",
      toBank: record.formValues.toBank ?? record.toBank ?? "",
      toAccountNo: record.formValues.toAccountNo ?? record.toAccountNo ?? "",
      projectCode: record.formValues.projectCode ?? record.projectCode ?? "",
      projectName: record.formValues.projectName ?? record.formValues.projectRef ?? record.projectName ?? record.projectRef ?? "",
      projectRef: record.formValues.projectName ?? record.formValues.projectRef ?? record.projectName ?? record.projectRef ?? "",
      currency: record.currency ?? record.formValues.currency ?? "PHP",
      exchangeRate: String(record.exchangeRate ?? record.formValues.exchangeRate ?? "1.00"),
      status: normalizeCashAdvanceStatus(record.formValues.status),
      transNo: record.formValues.transNo || record.transNo,
    };
  }

  return {
    ...createCashAdvanceFormValues(),
    accountCode: record.accountCode,
    accountTitle: record.accountTitle,
    disbursementTypeId: record.disbursementTypeId ?? "",
    costCenter: record.costCenter,
    currency: record.currency ?? "PHP",
    documentDate: record.documentDate,
    cashAdvanceTypeId: record.cashAdvanceTypeId ?? "",
    expectedEventDate: record.expectedEventDate ?? "",
    actualEventDate: record.actualEventDate ?? "",
    expectedEventAt: record.expectedEventAt ?? "",
    actualEventAt: record.actualEventAt ?? "",
    dateNeededAt: record.dateNeededAt ?? "",
    liquidationDueDate: record.liquidationDueDate ?? "",
    liquidationDueAt: record.liquidationDueAt ?? "",
    releasedAt: record.releasedAt ?? "",
    dueDateBasis: record.dueDateBasis ?? "",
    liquidationTermId: record.liquidationTermId ?? "",
    liquidationTermName: record.liquidationTermName ?? "",
    exchangeRate: String(record.exchangeRate ?? "1.00"),
    partyCode: record.partyCode,
    partyName: record.partyName,
    requestorCode: record.requestorCode ?? "",
    requestorName: record.requestorName ?? "",
    amount: String(record.amount || ""),
    approvedAmount: record.approvedAmount ?? null,
    particulars: record.particulars?.trim() || remarks,
    responsibilityCenter: record.costCenter ?? "",
    paymentMethod: record.paymentMethod ?? "",
    fromBankId: record.fromBankId ?? "",
    fromAccountNo: record.fromAccountNo ?? "",
    toBank: record.toBank ?? "",
    toAccountNo: record.toAccountNo ?? "",
    projectCode: record.projectCode ?? "",
    projectName: record.projectName ?? record.projectRef ?? "",
    projectRef: record.projectName ?? record.projectRef ?? "",
    remarks,
    accountingEntries: [createBlankCashAdvanceAccountingEntry({ particulars: remarks })],
    status: normalizeCashAdvanceStatus(record.status),
    totalAmount: String(record.amount || ""),
    transNo: record.transNo,
  };
}

export function calculateCashAdvanceTotal(rows: CashAdvanceItem[]) {
  return rows.reduce((total, row) => total + parseFiniteNumber(row.amount), 0);
}

export function createCashAdvanceAccountingRows(
  items: CashAdvanceItem[],
  accountCode: string,
  accountTitle: string,
  remarks: string,
): CashAdvanceAccountingEntry[] {
  const advanceRows = [...items]
    .filter((item) => item.partyCode.trim() || item.partyName.trim() || parseFiniteNumber(item.amount) > 0)
    .sort((left, right) => left.partyName.localeCompare(right.partyName) || left.partyCode.localeCompare(right.partyCode))
    .map((item) => {
      const amount = parseFiniteNumber(item.amount).toFixed(2);
      const particulars = item.particulars.trim() || remarks.trim();
      const party = { partyCode: item.partyCode, partyName: item.partyName, particulars, responsibilityCenter: item.responsibilityCenter };
      return { ...party, id: `${item.id}-advance`, accountCode, accountTitle, debit: amount, credit: "0.00" };
    });
  if (!advanceRows.length) return [];

  const cashCredit = advanceRows.reduce((total, row) => total + Math.round(parseFiniteNumber(row.debit) * 100), 0) / 100;
  return [...advanceRows, {
    id: "ca-accounting-cash", partyCode: "", partyName: "", accountCode: "", accountTitle: "Cash",
    debit: "0.00", credit: cashCredit.toFixed(2), particulars: remarks.trim(), responsibilityCenter: "",
  }];
}

export function formatCashAdvanceAmount(value: number | string) {
  return formatAmount(parseFiniteNumber(value));
}

export function countCashAdvancesByStatus(records: CashAdvanceRecord[], status: CashAdvanceStatus) {
  return records.filter((record) => record.status === status).length;
}

export function createCashAdvanceSelectOptions(
  options: readonly { label: string; value: string }[],
): AppAdvancedDropdownOption[] {
  return options
    .filter((option) => option.value)
    .map((option) => ({
      label: option.value,
      name: option.label,
      value: option.value,
    }));
}

export function createCashAdvanceProjectOptions({
  centers,
  currentProjectCode,
  currentProjectName,
}: {
  centers: ResponsibilityCenter[];
  currentProjectCode: string;
  currentProjectName: string;
}): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = [];

  centers
    .filter((center) => center.status === "Active" && center.category === "Project")
    .forEach((center) => {
      addUniqueDropdownOption(options, {
        description: center.financialType,
        label: center.code,
        name: center.name,
        value: center.name,
      });
    });

  if (currentProjectName.trim() || currentProjectCode.trim()) {
    addUniqueDropdownOption(options, {
      description: "Current Cash Advance value",
      label: currentProjectCode || currentProjectName,
      name: currentProjectName || currentProjectCode,
      value: currentProjectName || currentProjectCode,
    });
  }

  return options;
}

export function createCashAdvanceResponsibilityCenterDropdownOptions({
  centers,
}: {
  centers: ResponsibilityCenter[];
}): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = [];

  centers
    .filter((center) => center.status === "Active")
    .forEach((center) => {
      addUniqueDropdownOption(options, {
        description: center.financialType,
        label: center.code,
        name: center.name,
        value: center.name,
      });
    });

  return options;
}

export function createCashAdvanceProjectInitialValues(
  classifications: ResponsibilityCenterClassification[],
  types: ResponsibilityCenterTypeOption[],
): ResponsibilityCenterFormValues {
  const projectType = types.find((type) => type.name === "Project");
  const projectClassification = classifications.find((classification) => classification.id === projectType?.classificationId);
  const costCenterClassification = classifications.find((classification) => classification.name === "Cost Center");
  const classification = projectClassification ?? costCenterClassification;

  return {
    ...ResponsibilityCenterInitialFormValues,
    category: "Project",
    classificationId: classification?.id ?? "",
    financialType: classification?.name ?? "Cost Center",
    typeId: projectType?.id ?? "",
  };
}

export function createCashAdvanceResponsibilityCenterInitialValues(
  classifications: ResponsibilityCenterClassification[],
  types: ResponsibilityCenterTypeOption[],
): ResponsibilityCenterFormValues {
  const responsibilityCenterClassification =
    classifications.find((classification) => classification.name === "Cost Center") ?? classifications[0];
  const responsibilityCenterType = types.find((type) => type.classificationId === responsibilityCenterClassification?.id);

  return {
    ...ResponsibilityCenterInitialFormValues,
    classificationId: responsibilityCenterClassification?.id ?? "",
    financialType: responsibilityCenterClassification?.name ?? "",
    typeId: responsibilityCenterType?.id ?? "",
  };
}

export function createCashAdvanceApprovalRecord(record: CashAdvanceRecord | null): CashAdvanceRecord | null {
  if (!record) {
    return null;
  }

  return {
    accountCode: record.accountCode,
    accountTitle: record.accountTitle,
    amount: record.amount,
    costCenter: record.costCenter,
    createdAt: record.createdAt,
    createdBy: record.createdBy,
    documentDate: record.documentDate,
    id: record.id,
    partyCode: record.partyCode,
    partyName: record.partyName,
    paymentMethod: record.paymentMethod,
    remarks: record.remarks,
    status: record.status,
    transNo: record.transNo,
    updatedAt: record.updatedAt,
    updatedBy: record.updatedBy,
  };
}

function normalizeCashAdvanceStatus(value: string): CashAdvanceStatus {
  if (value === "Posted") {
    return CashAdvanceStatuses.Saved;
  }
  if (value === CashAdvanceStatuses.Open) {
    return CashAdvanceStatuses.ForApproval;
  }

  const statuses: CashAdvanceStatus[] = [
    CashAdvanceStatuses.Cancelled,
    CashAdvanceStatuses.Disapproved,
    CashAdvanceStatuses.Draft,
    CashAdvanceStatuses.ForApproval,
    CashAdvanceStatuses.Saved,
  ];

  return statuses.includes(value as CashAdvanceStatus) ? (value as CashAdvanceStatus) : CashAdvanceStatuses.ForApproval;
}

function addUniqueDropdownOption(options: AppAdvancedDropdownOption[], option: AppAdvancedDropdownOption) {
  if (!option.value.trim() || options.some((currentOption) => currentOption.value === option.value)) {
    return;
  }

  options.push(option);
}

/**
 * Cash Advance Payment Method options: the Payment Types classified Cash (released through a Cash Voucher),
 * then the Disbursement Voucher Payment Types. The method is saved as the Payment Type name.
 */
export function createCashAdvancePaymentTypeOptions(paymentTypes: PaymentTypeRecord[], currentPaymentMethod: string): AppAdvancedDropdownOption[] {
  const cashOptions = paymentTypes
    .filter((record) => record.status === "Active" && isCashPaymentClassification(record.type))
    .sort((left, right) => left.sortOrder - right.sortOrder || left.paymentType.localeCompare(right.paymentType))
    .map((record) => ({ label: record.type, name: record.paymentType, value: record.paymentType }));
  const current = currentPaymentMethod.trim();
  const isCurrentCash = cashOptions.some((option) => option.value.toLowerCase() === current.toLowerCase());
  return [...cashOptions, ...createVoucherPaymentTypeOptions({ currentPaymentType: isCurrentCash ? "" : current, paymentTypeRecords: paymentTypes })];
}

/** True when the Cash Advance Payment Method is a Payment Type classified Cash. Decided by classification, never by name. */
export function isCashAdvanceCashPaymentMethod(paymentMethod: string | null | undefined, paymentTypes: PaymentTypeRecord[]): boolean {
  const method = (paymentMethod ?? "").trim().toLowerCase();
  if (!method) return false;
  return isCashPaymentClassification(paymentTypes.find((record) => record.paymentType.trim().toLowerCase() === method)?.type);
}

/** AI assistant prefill for a new CA: sets the total amount, and the first item's particulars, amount and party. */
export function applyCashAdvanceTransactionPrefill<T extends { items?: Array<Record<string, unknown>>; totalAmount?: string }>(
  values: T,
  prefill: { partyName?: string },
  { purpose, amount }: { purpose?: string; amount?: string },
): T {
  if (!values.items?.length) return values;
  const item = values.items[0];
  return { ...values, ...(amount ? { totalAmount: amount } : {}), items: [{ ...item,
    ...(purpose ? { particulars: purpose } : {}), ...(amount ? { amount } : {}),
    ...(prefill.partyName ? { partyName: prefill.partyName } : {}) }, ...values.items.slice(1)] } as T;
}
