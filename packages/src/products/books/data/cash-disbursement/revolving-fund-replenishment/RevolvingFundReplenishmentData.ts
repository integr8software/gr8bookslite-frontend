import { RevolvingFundReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { calculateRevolvingFundTotals } from "@gr8books/frontend/products/books/data/cash-disbursement/revolving-fund/RevolvingFundData";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { RevolvingFundRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type {
  RevolvingFundReplenishmentEntry,
  RevolvingFundReplenishmentFormValues,
  RevolvingFundReplenishmentRecord,
  RevolvingFundReplenishmentStatus,
  RevolvingFundReplenishmentAccountingEntry,
} from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { roundCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";

import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { ResponsibilityCenterLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";

export const RevolvingFundReplenishmentCashAccountCode = "1010101001";
export const RevolvingFundReplenishmentCashAccountTitle = "Cash";

export function formatRevolvingFundReplenishmentExchangeRate(value: number | string | null | undefined) {
  if (typeof value === "string" && !value.trim()) return "";
  const rate = Number(value ?? 1);
  if (!Number.isFinite(rate)) return String(value);
  const [wholePart, decimalPart = ""] = rate.toFixed(6).split(".");
  return `${wholePart}.${decimalPart.replace(/0+$/, "").padEnd(2, "0")}`;
}

export function getRevolvingFundReplenishmentPartyResponsibilityCenter(
  party: { defaultResponsibilityCenterId?: string; defaultResponsibilityCenterName?: string } | null | undefined,
  centers: ResponsibilityCenterLookupOption[],
) {
  const defaultId = party?.defaultResponsibilityCenterId?.trim() ?? "";
  const defaultName = party?.defaultResponsibilityCenterName?.trim() ?? "";
  const center = centers.find((option) =>
    [option.centerId, option.code, option.name].some(
      (value) =>
        (defaultId && value?.toLowerCase() === defaultId.toLowerCase()) ||
        (defaultName && value?.toLowerCase() === defaultName.toLowerCase()),
    ),
  );
  return {
    responsibilityCenterCode: center?.code ?? defaultId,
    responsibilityCenter: center?.name ?? defaultName,
  };
}

export function normalizeRevolvingFundReplenishmentCashAccountTitle(accountTitle?: string | null) {
  const title = accountTitle?.trim() ?? "";

  if (!title || title.toLowerCase() === "cash on hand") {
    return RevolvingFundReplenishmentCashAccountTitle;
  }

  return title;
}

export function createBlankRevolvingFundReplenishmentEntry(particulars = ""): RevolvingFundReplenishmentEntry {
  return {
    id: `pcfr-entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    revolvingFundDate: todayDateValue(),
    revolvingFundNo: "",
    employeeCode: "",
    employee: "",
    supplierCode: "",
    supplierName: "",
    particulars: particulars.trim(),
    disbursementType: "",
    amount: "",
    netAmount: "",
    vatType: "",
    vatPercent: "",
    vatAmount: "",
    ewtCode: "",
    ewtPercent: "",
    ewtAmount: "",
    disburseAmount: "",
    responsibilityCenter: "",
    responsibilityCenterCode: "",
    responsibilityCenterName: "",
    remarks: "",
  };
}

export function createRevolvingFundReplenishmentFormValues(
  record?: RevolvingFundReplenishmentRecord,
  transactionNo = "",
  baseCurrencyCode = "PHP",
  taxCodes: AlphanumericTaxCode[] = [],
): RevolvingFundReplenishmentFormValues {
  if (record?.formValues) {
    const remarks = record.formValues.remarks.trim();
    return {
      ...record.formValues,
      accountTitle: normalizeRevolvingFundReplenishmentCashAccountTitle(record.formValues.accountTitle),
      remarks,
      entries: record.formValues.entries.map((entry) => normalizeRevolvingFundReplenishmentEntry(entry, taxCodes, remarks)),
      attachments: record.formValues.attachments.map((attachment) => ({ ...attachment })),
    };
  }
  if (record) {
    const remarks = record.remarks.trim();
    const amount = formatRevolvingFundReplenishmentAmount(record.amount);
    return {
      transactionNo: record.transactionNo,
      fundId: record.fundId ?? "",
      fundCode: record.fundCode ?? "",
      fundName: record.fundName ?? "",
      documentDate: record.documentDate,
      status: record.status,
      partyCode: record.partyCode,
      partyName: record.partyName,
      responsibilityCenter: record.responsibilityCenter ?? "",
      responsibilityCenterCode: record.responsibilityCenterCode ?? "",
      projectCode: record.projectCode ?? "",
      projectName: record.projectName ?? "",
      accountCode: record.accountCode || RevolvingFundReplenishmentCashAccountCode,
      accountTitle: normalizeRevolvingFundReplenishmentCashAccountTitle(record.accountTitle),
      currency: record.currency ?? baseCurrencyCode,
      exchangeRate: record.exchangeRate ?? "1.00",
      remarks,
      entries: record.entries?.length
        ? record.entries.map((entry) => normalizeRevolvingFundReplenishmentEntry(entry, taxCodes, remarks))
        : [
            {
              ...createBlankRevolvingFundReplenishmentEntry(),
              revolvingFundDate: record.documentDate,
              revolvingFundNo: "",
              employee: record.partyName,
              supplierCode: record.partyCode,
              supplierName: record.partyName,
              amount,
              ...calculateRevolvingFundReplenishmentEntryTaxFields(amount),
              particulars: remarks,
              remarks,
            },
          ],
      attachments: record.attachments?.map((attachment) => ({ ...attachment })) ?? [],
    };
  }
  return {
    transactionNo,
    documentDate: todayDateValue(),
    status: RevolvingFundReplenishmentStatuses.Open,
    fundId: "",
    fundCode: "",
    fundName: "",
    partyCode: "",
    partyName: "",
    responsibilityCenter: "",
    responsibilityCenterCode: "",
    projectCode: "",
    projectName: "",
    accountCode: RevolvingFundReplenishmentCashAccountCode,
    accountTitle: RevolvingFundReplenishmentCashAccountTitle,
    currency: baseCurrencyCode,
    exchangeRate: "1.00",
    remarks: "",
    entries: [createBlankRevolvingFundReplenishmentEntry()],
    attachments: [],
  };
}

export function calculateRevolvingFundReplenishmentTotals(entries: RevolvingFundReplenishmentEntry[]) {
  return entries.reduce(
    (totals, entry) => {
      const details = entry.voucherDetails?.length ? entry.voucherDetails : [entry];
      for (const detail of details) {
        const grossAmount = parseMoneyNumberInput(detail.amount ?? 0);
        const vatAmount = parseMoneyNumberInput(detail.vatAmount ?? 0);
        const ewtAmount = parseMoneyNumberInput(detail.ewtAmount ?? 0);
        totals.totalAmount += grossAmount;
        totals.netAmount += parseMoneyNumberInput(detail.netAmount ?? grossAmount - vatAmount);
        totals.vatAmount += vatAmount;
        totals.ewtAmount += ewtAmount;
        totals.disburseAmount += parseMoneyNumberInput(detail.disburseAmount ?? grossAmount - ewtAmount);
      }
      return totals;
    },
    { totalAmount: 0, netAmount: 0, vatAmount: 0, ewtAmount: 0, disburseAmount: 0 },
  );
}

export function createRevolvingFundReplenishmentCopyFromRecords(records: RevolvingFundRecord[]): AppCopyFromRecord[] {
  return records.map((record) => ({
    amount: formatRevolvingFundReplenishmentAmount(getRevolvingFundReplenishmentSourceTotals(record).totalAmount),
    documentDate: record.documentDate,
    id: record.id,
    partyName: record.partyName,
    remarks: record.remarks,
    source: "Revolving Fund",
    sourceNo: record.transactionNo,
  }));
}

export function applyRevolvingFundToReplenishmentForm(
  values: RevolvingFundReplenishmentFormValues,
  source: RevolvingFundRecord,
): RevolvingFundReplenishmentFormValues {
  const totals = getRevolvingFundReplenishmentSourceTotals(source);
  const sourceValues = source.formValues;

  const totalAmount = formatRevolvingFundReplenishmentAmount(totals.totalAmount);
  const voucherDetails = sourceValues?.items.length
    ? sourceValues.items.map((item) => ({
        amount: item.grossAmount || item.amount,
        netAmount: item.netAmount,
        vatAmount: item.vatAmount,
        ewtAmount: item.ewtAmount,
        disburseAmount: item.disburseAmount,
        date: item.date || source.documentDate,
        disbursementType: item.disbursementType || item.disbursementType || item.type || "",
        disbursementTypeId: item.disbursementTypeId || "",
        ewtCode: item.ewtCode,
        atcTreatment: item.atcTreatment ?? (item.ewtCode ? "Inclusive" : "None"),
        ewtId: item.ewtTaxId || undefined,
        particulars: item.particulars || source.remarks,
        responsibilityCenterCode: item.responsibilityCenterCode || "",
        responsibilityCenterName: item.responsibilityCenterName || "",
        supplierCode: item.supplierCode,
        supplierPartyId: item.partyId,
        supplierName: item.supplierName,
        vatType: item.vatType,
        vatTypeId: item.vatTypeId || undefined,
      }))
    : undefined;

  const entries: RevolvingFundReplenishmentEntry[] = [
    {
      ...createBlankRevolvingFundReplenishmentEntry(),
      amount: totalAmount,
      netAmount: formatRevolvingFundReplenishmentAmount(totals.netAmount),
      vatAmount: formatRevolvingFundReplenishmentAmount(totals.vatAmount),
      ewtAmount: formatRevolvingFundReplenishmentAmount(totals.ewtAmount),
      disburseAmount: formatRevolvingFundReplenishmentAmount(totals.disburseAmount),
      employeeCode: source.partyCode || "",
      custodianPartyId: sourceValues?.partyId || "",
      employee: source.partyName || "",
      revolvingFundDate: source.documentDate,
      revolvingFundNo: source.transactionNo,
      revolvingFundId: source.id,
      particulars: source.remarks || values.remarks,
      remarks: source.remarks || values.remarks,
      responsibilityCenterCode: sourceValues?.responsibilityCenterCode ?? source.responsibilityCenterCode ?? "",
      responsibilityCenterName: sourceValues?.responsibilityCenter ?? source.responsibilityCenter ?? "",
      supplierCode: source.partyCode,
      supplierName: source.partyName,
      voucherDetails,
    },
  ];

  return {
    ...values,
    partyId: sourceValues?.partyId ?? values.partyId ?? "",
    accountCode: source.accountCode || RevolvingFundReplenishmentCashAccountCode,
    accountTitle: normalizeRevolvingFundReplenishmentCashAccountTitle(source.accountTitle),
    currency: sourceValues?.currency ?? values.currency,
    exchangeRate: sourceValues?.exchangeRate ?? values.exchangeRate,
    projectCode: sourceValues?.projectCode ?? "",
    projectId: sourceValues?.projectId ?? values.projectId ?? "",
    projectName: sourceValues?.projectName ?? "",
    remarks: source.remarks || values.remarks,
    responsibilityCenter: values.responsibilityCenter,
    responsibilityCenterCode: values.responsibilityCenterCode,
    entries,
  };
}

export function createRevolvingFundReplenishmentRecord(
  values: RevolvingFundReplenishmentFormValues,
  status: RevolvingFundReplenishmentStatus,
  existing?: RevolvingFundReplenishmentRecord,
): RevolvingFundReplenishmentRecord {
  const now = new Date().toISOString();
  const remarks = values.remarks.trim();
  const nextValues = {
    ...values,
    remarks,
    status,
    entries: values.entries.map((entry) => ({
      ...entry,
      particulars: getRevolvingFundReplenishmentParticularsWithRemarksFallback(entry.particulars, remarks),
    })),
    attachments: values.attachments.map((attachment) => ({ ...attachment })),
  };
  return {
    id: existing?.id ?? `pcfr-${values.transactionNo.toLowerCase()}`,
    transactionNo: values.transactionNo,
    documentDate: values.documentDate,
    partyCode: values.partyCode,
    partyName: values.partyName,
    accountCode: values.accountCode,
    accountTitle: normalizeRevolvingFundReplenishmentCashAccountTitle(values.accountTitle),
    responsibilityCenter: values.responsibilityCenter,
    responsibilityCenterCode: values.responsibilityCenterCode,
    projectCode: values.projectCode,
    projectName: values.projectName,
    currency: values.currency,
    exchangeRate: values.exchangeRate,
    amount: calculateRevolvingFundReplenishmentTotals(values.entries).totalAmount,
    disburseAmount: calculateRevolvingFundReplenishmentTotals(values.entries).disburseAmount,
    remarks,
    status,
    createdBy: existing?.createdBy ?? "Current User",
    createdAt: existing?.createdAt ?? now,
    updatedBy: "Current User",
    updatedAt: now,
    entries: nextValues.entries.map((entry) => ({ ...entry })),
    attachments: values.attachments.map((attachment) => ({ ...attachment })),
    formValues: nextValues,
  };
}

export function getRevolvingFundReplenishmentParticularsWithRemarksFallback(
  particulars: string | null | undefined,
  remarks: string,
) {
  return particulars?.trim() || remarks.trim();
}

export function getRevolvingFundReplenishmentReportParticulars(values: RevolvingFundReplenishmentFormValues) {
  return (
    values.entries.find((entry) => entry.particulars?.trim())?.particulars?.trim() ||
    values.remarks.trim() ||
    "-"
  );
}

export function getRevolvingFundReplenishmentReportEntries(
  entries: RevolvingFundReplenishmentEntry[],
): RevolvingFundReplenishmentEntry[] {
  return entries.flatMap((entry) =>
    entry.voucherDetails?.length
      ? entry.voucherDetails.map((detail, index) => ({
          ...entry,
          id: `${entry.id}-detail-${index}`,
          revolvingFundDate: detail.date || entry.revolvingFundDate,
          supplierName: detail.supplierName || entry.supplierName || entry.employee || "",
          disbursementType: detail.disbursementType || "",
          particulars: detail.particulars || detail.remarks || "",
          remarks: detail.remarks || "",
          amount: String(detail.amount ?? 0),
          netAmount: String(detail.netAmount ?? detail.amount ?? 0),
          vatAmount: String(detail.vatAmount ?? 0),
          ewtAmount: String(detail.ewtAmount ?? 0),
          disburseAmount: String(
            detail.disburseAmount ??
              Math.max(parseMoneyNumberInput(String(detail.amount ?? 0)) - parseMoneyNumberInput(String(detail.ewtAmount ?? 0)), 0),
          ),
        }))
      : [entry],
  );
}

export function getRevolvingFundReplenishmentReportEntryTotalAmount(entry: RevolvingFundReplenishmentEntry) {
  return getRevolvingFundReplenishmentReportEntryCashReleased(entry);
}

export function getRevolvingFundReplenishmentReportEntryCashReleased(entry: RevolvingFundReplenishmentEntry) {
  return roundCurrency(
    entry.disburseAmount?.trim()
      ? parseMoneyNumberInput(entry.disburseAmount)
      : parseMoneyNumberInput(entry.amount),
  );
}

export function calculateRevolvingFundReplenishmentReportTotals(entries: RevolvingFundReplenishmentEntry[]) {
  const totals = calculateRevolvingFundReplenishmentTotals(entries);

  return {
    ...totals,
    grossAmount: roundCurrency(totals.totalAmount),
    replenishmentAmount: roundCurrency(entries.reduce((total, entry) => total + getRevolvingFundReplenishmentReportEntryTotalAmount(entry), 0)),
  };
}

export function formatRevolvingFundReplenishmentAmount(value: number) {
  return formatMoneyNumberDisplayValue(value.toFixed(2));
}

export function calculateRevolvingFundReplenishmentEntryTaxFields(
  amountValue: string | number,
  vatType = "",
  ewtCode = "",
  taxCodes: AlphanumericTaxCode[] = [],
): Pick<RevolvingFundReplenishmentEntry, "netAmount" | "vatPercent" | "vatAmount" | "ewtPercent" | "ewtAmount" | "disburseAmount"> {
  const amount = roundCurrency(parseMoneyNumberInput(amountValue));
  const vatPercent = getRevolvingFundReplenishmentVatPercent(vatType, taxCodes);
  const ewtPercent = getEwtPercentFromCode(ewtCode, taxCodes);
  const taxBaseAmount = vatPercent === 12 ? amount / 1.12 : amount;
  const vatAmount = roundCurrency(vatPercent === 12 ? taxBaseAmount * 0.12 : (amount * vatPercent) / 100);
  const ewtAmount = roundCurrency((taxBaseAmount * ewtPercent) / 100);

  return {
    netAmount: formatRevolvingFundReplenishmentAmount(Math.max(amount - vatAmount, 0)),
    vatPercent: vatPercent ? `${formatRevolvingFundReplenishmentAmount(vatPercent)}%` : "",
    vatAmount: formatRevolvingFundReplenishmentAmount(vatAmount),
    ewtPercent: ewtPercent ? `${formatRevolvingFundReplenishmentAmount(ewtPercent)}%` : "",
    ewtAmount: formatRevolvingFundReplenishmentAmount(ewtAmount),
    disburseAmount: formatRevolvingFundReplenishmentAmount(Math.max(amount - ewtAmount, 0)),
  };
}

export const calculateRevolvingFundReplenishmentItemTaxFields = calculateRevolvingFundReplenishmentEntryTaxFields;

function getRevolvingFundReplenishmentSourceTotals(record: RevolvingFundRecord) {
  if (!record.formValues) {
    return {
      netAmount: record.grossAmount - record.vatAmount,
      totalAmount: record.grossAmount,
      vatAmount: record.vatAmount,
      ewtAmount: record.ewtAmount,
      disburseAmount: record.cashReleased,
    };
  }

  const totals = calculateRevolvingFundTotals(record.formValues.items);

  return {
    netAmount: totals.netAmount,
    totalAmount: totals.grossAmount,
    vatAmount: totals.vatAmount,
    ewtAmount: totals.ewtAmount,
    disburseAmount: totals.disburseAmount,
  };
}

function normalizeRevolvingFundReplenishmentEntry(
  entry: Partial<RevolvingFundReplenishmentEntry> & {
    accountCode?: string;
    accountTitle?: string;
    totalAmount?: string;
  },
  taxCodes: AlphanumericTaxCode[] = [],
  remarks = "",
): RevolvingFundReplenishmentEntry {
  const employee = entry.employee ?? entry.supplierName ?? entry.accountTitle ?? "";
  const amount = entry.amount ?? entry.totalAmount ?? "";
  const rc = entry.responsibilityCenter ?? entry.responsibilityCenterName ?? "";
  return {
    ...createBlankRevolvingFundReplenishmentEntry(),
    ...entry,
    revolvingFundNo: entry.revolvingFundNo ?? "",
    revolvingFundDate: entry.revolvingFundDate ?? todayDateValue(),
    employeeCode: entry.employeeCode ?? entry.supplierCode ?? "",
    employee,
    disbursementType: entry.disbursementType ?? "",
    amount,
    supplierCode: entry.supplierCode ?? entry.accountCode ?? "",
    supplierName: entry.supplierName ?? employee,
    particulars: getRevolvingFundReplenishmentParticularsWithRemarksFallback(entry.particulars ?? entry.remarks, remarks),
    responsibilityCenter: rc,
    responsibilityCenterCode: entry.responsibilityCenterCode ?? "",
    responsibilityCenterName: entry.responsibilityCenterName ?? rc,
    vatType: entry.vatType ?? "",
    ewtCode: entry.ewtCode ?? "",
    ...calculateRevolvingFundReplenishmentEntryTaxFields(
      amount,
      entry.vatType ?? "",
      entry.ewtCode ?? "",
      taxCodes,
    ),
  };
}

function getRevolvingFundReplenishmentVatPercent(vatType: string, taxCodes: AlphanumericTaxCode[]) {
  const catalogRate = getVatPercentFromRate(getVatRateFromCode(vatType, taxCodes));
  if (catalogRate) return catalogRate;

  const match = vatType.match(/(\d+(?:\.\d+)?)/);
  if (match) return Number.parseFloat(match[1]);
  return 0;
}

export function createRevolvingFundReplenishmentAccountingRows(
  entries: RevolvingFundReplenishmentEntry[],
  defaultAccountCode = RevolvingFundReplenishmentCashAccountCode,
  defaultAccountTitle = RevolvingFundReplenishmentCashAccountTitle,
  disbursementTypeOptions: AppAdvancedDropdownOption[] = [],
  vatDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
  ewtDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
  _defaultEmployeeCode = "",
  _defaultEmployeeName = "",
): RevolvingFundReplenishmentAccountingEntry[] {
  void _defaultEmployeeCode;
  void _defaultEmployeeName;

  const cashAccountTitle = normalizeRevolvingFundReplenishmentCashAccountTitle(defaultAccountTitle);
  const debitRows: RevolvingFundReplenishmentAccountingEntry[] = [];
  const ewtRows: RevolvingFundReplenishmentAccountingEntry[] = [];
  let cashCredit = 0;
  let cashRow: RevolvingFundReplenishmentAccountingEntry | null = null;

  entries.forEach((entry, index) => {
    const voucherNo = entry.revolvingFundNo || "";
    const voucherDate = entry.revolvingFundDate || todayDateValue();

    if (entry.voucherDetails && entry.voucherDetails.length > 0) {
      entry.voucherDetails.forEach((detail, dIndex) => {
        const grossAmount = parseMoneyNumberInput(String(detail.amount ?? 0));
        if (grossAmount <= 0) return;

        const netAmount = parseMoneyNumberInput(String(detail.netAmount ?? grossAmount)) || grossAmount;
        const vatAmount = parseMoneyNumberInput(String(detail.vatAmount ?? 0));
        const ewtAmount = parseMoneyNumberInput(String(detail.ewtAmount ?? 0));
        const disburseAmount =
          parseMoneyNumberInput(String(detail.disburseAmount ?? 0)) || Math.max(grossAmount - ewtAmount, 0);

        const typeName = detail.disbursementType || "";
        const matchedOption = disbursementTypeOptions.find(
          (opt) =>
            opt.value?.toLowerCase() === typeName.toLowerCase() ||
            opt.name?.toLowerCase() === typeName.toLowerCase() ||
            opt.label?.toLowerCase() === typeName.toLowerCase(),
        );
        const disbursementAccountCode = String(matchedOption?.accountCode || matchedOption?.label || "");
        const disbursementAccountTitle = String(
          matchedOption?.accountTitle || matchedOption?.description || matchedOption?.name || typeName || "Expense",
        );
        const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, String(detail.vatType ?? ""));
        const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, String(detail.ewtCode ?? ""));

        const detailDate = detail.date || voucherDate;
        const detailSupplier = detail.supplierName || entry.supplierName || "";
        const detailSupplierCode = detail.supplierCode || entry.supplierCode || "";
        const detailParticulars = detail.particulars || detail.remarks || entry.particulars || typeName || "";
        const respCode = detail.responsibilityCenterCode || entry.responsibilityCenterCode || "";
        const respName = detail.responsibilityCenterName || entry.responsibilityCenterName || "";

        // 1. Expense Debit
        debitRows.push({
          id: `${entry.id || index}-${dIndex}-expense`,
          revolvingFundNo: voucherNo,
          date: detailDate,
          supplierCode: detailSupplierCode,
          supplierName: detailSupplier,
          particulars: detailParticulars,
          accountCode: disbursementAccountCode,
          accountTitle: disbursementAccountTitle,
          atcTreatment: detail.atcTreatment,
          debit: (vatAmount > 0 ? netAmount : grossAmount).toFixed(2),
          credit: "0.00",
          responsibilityCenterCode: respCode,
          responsibilityCenter: respName,
        });

        // 2. Input VAT Debit
        if (vatAmount > 0) {
          debitRows.push({
            id: `${entry.id || index}-${dIndex}-vat`,
            revolvingFundNo: voucherNo,
            date: detailDate,
            supplierCode: detailSupplierCode,
            supplierName: detailSupplier,
            particulars: detailParticulars || vatAccount.accountTitle,
            accountCode: vatAccount.accountCode,
            accountTitle: vatAccount.accountTitle || "Input VAT",
            debit: vatAmount.toFixed(2),
            credit: "0.00",
            responsibilityCenterCode: respCode,
            responsibilityCenter: respName,
          });
        }

        // 3. EWT Credit
        if (ewtAmount > 0) {
          ewtRows.push({
            id: `${entry.id || index}-${dIndex}-ewt`,
            revolvingFundNo: voucherNo,
            date: detailDate,
            supplierCode: detailSupplierCode,
            supplierName: detailSupplier,
            particulars: detailParticulars || ewtAccount.accountTitle,
            accountCode: ewtAccount.accountCode,
            accountTitle: ewtAccount.accountTitle || "Withholding Tax Payable",
            debit: "0.00",
            credit: ewtAmount.toFixed(2),
            responsibilityCenterCode: respCode,
            responsibilityCenter: respName,
          });
        }

        cashCredit += disburseAmount;
        cashRow ??= {
          id: "rfr-accounting-cash",
          revolvingFundNo: voucherNo,
          date: detailDate,
          supplierCode: "",
          supplierName: "",
          particulars: "Revolving Fund Replenishment",
          accountCode: defaultAccountCode,
          accountTitle: cashAccountTitle,
          debit: "0.00",
          credit: "0.00",
          responsibilityCenterCode: "",
          responsibilityCenter: "",
        };
      });
      return;
    }

    const grossAmount = parseMoneyNumberInput(entry.amount);
    if (grossAmount <= 0) {
      return;
    }

    const netAmount = parseMoneyNumberInput(entry.netAmount) || grossAmount;
    const vatAmount = parseMoneyNumberInput(entry.vatAmount);
    const ewtAmount = parseMoneyNumberInput(entry.ewtAmount);
    const disburseAmount = parseMoneyNumberInput(entry.disburseAmount) || Math.max(grossAmount - ewtAmount, 0);

    const typeName = entry.disbursementType || "";
    const matchedOption = disbursementTypeOptions.find(
      (opt) =>
        opt.value?.toLowerCase() === typeName.toLowerCase() ||
        opt.name?.toLowerCase() === typeName.toLowerCase() ||
        opt.label?.toLowerCase() === typeName.toLowerCase(),
    );
    const disbursementAccountCode = String(matchedOption?.accountCode || matchedOption?.label || "");
    const disbursementAccountTitle = String(
      matchedOption?.accountTitle || matchedOption?.description || matchedOption?.name || typeName || "Expense",
    );
    const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, entry.vatType || "");
    const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, entry.ewtCode || "");

    const supplierName = entry.supplierName || "";
    const supplierCode = entry.supplierCode || "";
    const commonParticulars = entry.particulars || typeName || "Revolving Fund Replenishment";
    const respCode = entry.responsibilityCenterCode || "";
    const respName = entry.responsibilityCenterName || "";

    // 1. Expense Debit
    debitRows.push({
      id: `${entry.id || index}-expense`,
      revolvingFundNo: voucherNo,
      date: voucherDate,
      supplierCode,
      supplierName,
      particulars: commonParticulars,
      accountCode: disbursementAccountCode,
      accountTitle: disbursementAccountTitle,
      atcTreatment: entry.atcTreatment,
      debit: (vatAmount > 0 ? netAmount : grossAmount).toFixed(2),
      credit: "0.00",
      responsibilityCenterCode: respCode,
      responsibilityCenter: respName,
    });

    // 2. Input VAT Debit
    if (vatAmount > 0) {
      debitRows.push({
        id: `${entry.id || index}-vat`,
        revolvingFundNo: voucherNo,
        date: voucherDate,
        supplierCode,
        supplierName,
        particulars: commonParticulars || vatAccount.accountTitle,
        accountCode: vatAccount.accountCode,
        accountTitle: vatAccount.accountTitle || "Input VAT",
        debit: vatAmount.toFixed(2),
        credit: "0.00",
        responsibilityCenterCode: respCode,
        responsibilityCenter: respName,
      });
    }

    // 3. EWT Credit
    if (ewtAmount > 0) {
      ewtRows.push({
        id: `${entry.id || index}-ewt`,
        revolvingFundNo: voucherNo,
        date: voucherDate,
        supplierCode,
        supplierName,
        particulars: commonParticulars || ewtAccount.accountTitle,
        accountCode: ewtAccount.accountCode,
        accountTitle: ewtAccount.accountTitle || "Withholding Tax Payable",
        debit: "0.00",
        credit: ewtAmount.toFixed(2),
        responsibilityCenterCode: respCode,
        responsibilityCenter: respName,
      });
    }

    cashCredit += disburseAmount;
    cashRow ??= {
      id: "rfr-accounting-cash",
      revolvingFundNo: voucherNo,
      date: voucherDate,
      supplierCode: "",
      supplierName: "",
      particulars: "Revolving Fund Replenishment",
      accountCode: defaultAccountCode,
      accountTitle: cashAccountTitle,
      debit: "0.00",
      credit: "0.00",
      responsibilityCenterCode: "",
      responsibilityCenter: "",
    };
  });

  const accountingRows = [...debitRows, ...ewtRows];
  const finalCashRow = cashRow as RevolvingFundReplenishmentAccountingEntry | null;
  if (finalCashRow) {
    finalCashRow.credit = cashCredit.toFixed(2);
    accountingRows.push(finalCashRow);
  }

  if (accountingRows.length === 0) {
    const firstEntry = entries[0];
    return [
      {
        id: "pcfr-accounting-default-1",
        revolvingFundNo: firstEntry?.revolvingFundNo || "",
        date: firstEntry?.revolvingFundDate || todayDateValue(),
        supplierCode: firstEntry?.supplierCode || "",
        supplierName: firstEntry?.supplierName || "",
        particulars: firstEntry?.particulars || "",
        accountCode: defaultAccountCode || RevolvingFundReplenishmentCashAccountCode,
        accountTitle: cashAccountTitle,
        debit: "0.00",
        credit: "0.00",
        responsibilityCenterCode: firstEntry?.responsibilityCenterCode || "",
        responsibilityCenter: firstEntry?.responsibilityCenterName || "",
      },
    ];
  }

  return accountingRows;
}

function getTaxDefaultAccount(options: AppAdvancedDropdownOption[], selectedCode: string) {
  const selected = selectedCode.trim().toLowerCase();
  const option = options.find((opt) => {
    const values = [opt.value, opt.name, opt.label, opt.taxCode, opt.sourceKey].map((value) =>
      String(value ?? "")
        .trim()
        .toLowerCase(),
    );

    return values.includes(selected);
  });

  return {
    accountCode: String(option?.defaultAccountCode ?? option?.accountCode ?? ""),
    accountTitle: String(option?.defaultAccountTitle ?? option?.accountTitle ?? ""),
  };
}

export function getRevolvingFundReplenishmentReference(referenceText: string) {
  return (
    referenceText
      .split(/[;,]/)
      .map((reference) => reference.trim())
      .find((reference) => /^RFR:/i.test(reference))
      ?.slice(4)
      .trim() ?? ""
  );
}
