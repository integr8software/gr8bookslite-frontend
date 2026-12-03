import { PettyCashReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { calculatePettyCashVoucherTotals } from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { PettyCashVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type {
  PettyCashReplenishmentEntry,
  PettyCashReplenishmentFormValues,
  PettyCashReplenishmentRecord,
  PettyCashReplenishmentStatus,
  PettyCashReplenishmentAccountingEntry,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { roundCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";

import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { ResponsibilityCenterLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";

export const PettyCashReplenishmentCashAccountCode = "1010101001";
export const PettyCashReplenishmentCashAccountTitle = "Cash";

export function formatPettyCashReplenishmentExchangeRate(value: number | string | null | undefined) {
  if (typeof value === "string" && !value.trim()) return "";
  const rate = Number(value ?? 1);
  if (!Number.isFinite(rate)) return String(value);
  const [wholePart, decimalPart = ""] = rate.toFixed(6).split(".");
  return `${wholePart}.${decimalPart.replace(/0+$/, "").padEnd(2, "0")}`;
}

export function getPettyCashReplenishmentPartyResponsibilityCenter(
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

export function normalizePettyCashReplenishmentCashAccountTitle(accountTitle?: string | null) {
  const title = accountTitle?.trim() ?? "";

  if (!title || title.toLowerCase() === "cash on hand") {
    return PettyCashReplenishmentCashAccountTitle;
  }

  return title;
}

export function createBlankPettyCashReplenishmentEntry(particulars = ""): PettyCashReplenishmentEntry {
  return {
    id: `pcfr-entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    pettyCashDate: todayDateValue(),
    pettyCashNo: "",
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
    atcCode: "",
    atcTreatment: "None",
    atcPercent: "",
    atcAmount: "",
    disburseAmount: "",
    responsibilityCenter: "",
    responsibilityCenterCode: "",
    responsibilityCenterName: "",
    remarks: "",
  };
}

export function createPettyCashReplenishmentFormValues(
  record?: PettyCashReplenishmentRecord,
  transactionNo = "",
  baseCurrencyCode = "PHP",
  taxCodes: AlphanumericTaxCode[] = [],
): PettyCashReplenishmentFormValues {
  if (record?.formValues) {
    const remarks = record.formValues.remarks.trim();
    return {
      ...record.formValues,
      accountTitle: normalizePettyCashReplenishmentCashAccountTitle(record.formValues.accountTitle),
      remarks,
      entries: record.formValues.entries.map((entry) => normalizePettyCashReplenishmentEntry(entry, taxCodes, remarks)),
      attachments: record.formValues.attachments.map((attachment) => ({ ...attachment })),
    };
  }
  if (record) {
    const remarks = record.remarks.trim();
    const amount = formatPettyCashReplenishmentAmount(record.amount);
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
      projectId: record.projectId ?? "",
      accountCode: record.accountCode || PettyCashReplenishmentCashAccountCode,
      accountTitle: normalizePettyCashReplenishmentCashAccountTitle(record.accountTitle),
      currency: record.currency ?? baseCurrencyCode,
      exchangeRate: formatPettyCashReplenishmentExchangeRate(record.exchangeRate),
      remarks,
      entries: record.entries?.length
        ? record.entries.map((entry) => normalizePettyCashReplenishmentEntry(entry, taxCodes, remarks))
        : [
            {
              ...createBlankPettyCashReplenishmentEntry(),
              pettyCashDate: record.documentDate,
              pettyCashNo: "",
              employee: record.partyName,
              supplierCode: record.partyCode,
              supplierName: record.partyName,
              amount,
              ...calculatePettyCashReplenishmentEntryTaxFields(amount),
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
    status: PettyCashReplenishmentStatuses.Open,
    fundId: "",
    fundCode: "",
    fundName: "",
    partyCode: "",
    partyName: "",
    responsibilityCenter: "",
    responsibilityCenterCode: "",
    projectCode: "",
    projectName: "",
    projectId: "",
    accountCode: PettyCashReplenishmentCashAccountCode,
    accountTitle: PettyCashReplenishmentCashAccountTitle,
    currency: baseCurrencyCode,
    exchangeRate: "1.00",
    remarks: "",
    entries: [createBlankPettyCashReplenishmentEntry()],
    attachments: [],
  };
}

export function calculatePettyCashReplenishmentTotals(entries: PettyCashReplenishmentEntry[]) {
  return entries.reduce(
    (totals, entry) => {
      const details = entry.voucherDetails?.length ? entry.voucherDetails : [entry];
      for (const detail of details) {
        const grossAmount = parseMoneyNumberInput(detail.amount ?? 0);
        const vatAmount = parseMoneyNumberInput(detail.vatAmount ?? 0);
        const atcAmount = parseMoneyNumberInput(detail.atcAmount ?? 0);
        totals.totalAmount += grossAmount;
        totals.netAmount += parseMoneyNumberInput(detail.netAmount ?? grossAmount - vatAmount);
        totals.vatAmount += vatAmount;
        totals.atcAmount += atcAmount;
        totals.disburseAmount += parseMoneyNumberInput(detail.disburseAmount ?? grossAmount - atcAmount);
      }
      return totals;
    },
    { totalAmount: 0, netAmount: 0, vatAmount: 0, atcAmount: 0, disburseAmount: 0 },
  );
}

export function createPettyCashReplenishmentCopyFromRecords(records: PettyCashVoucherRecord[]): AppCopyFromRecord[] {
  return records.map((record) => ({
    amount: formatPettyCashReplenishmentAmount(getPettyCashReplenishmentSourceTotals(record).totalAmount),
    documentDate: record.documentDate,
    id: record.id,
    partyName: record.partyName,
    remarks: record.remarks,
    source: "Petty Cash Voucher",
    sourceNo: record.transactionNo,
  }));
}

export function applyPettyCashVoucherToReplenishmentForm(
  values: PettyCashReplenishmentFormValues,
  source: PettyCashVoucherRecord,
): PettyCashReplenishmentFormValues {
  const totals = getPettyCashReplenishmentSourceTotals(source);
  const sourceValues = source.formValues;

  const totalAmount = formatPettyCashReplenishmentAmount(totals.totalAmount);
  const voucherDetails = sourceValues?.items.length
    ? sourceValues.items.map((item) => ({
        amount: item.grossAmount || item.amount,
        netAmount: item.netAmount,
        vatAmount: item.vatAmount,
        atcAmount: item.atcAmount,
        disburseAmount: item.disburseAmount,
        date: item.date || source.documentDate,
        disbursementType: item.disbursementType || item.disbursementType || item.type || "",
        disbursementTypeId: item.disbursementTypeId || "",
        atcCode: item.atcCode,
        atcTreatment: item.atcTreatment ?? "None",
        atcId: item.atcTaxId ? Number(item.atcTaxId) : undefined,
        particulars: item.particulars || item.remarks || source.remarks,
        responsibilityCenterCode: item.responsibilityCenterCode || "",
        responsibilityCenterName: item.responsibilityCenterName || "",
        supplierCode: item.supplierCode,
        supplierPartyId: item.partyId,
        supplierName: item.supplierName,
        vatType: item.vatType,
        vatTypeId: item.vatTypeId ? Number(item.vatTypeId) : undefined,
      }))
    : undefined;

  const entries: PettyCashReplenishmentEntry[] = [
    {
      ...createBlankPettyCashReplenishmentEntry(),
      amount: totalAmount,
      netAmount: formatPettyCashReplenishmentAmount(totals.netAmount),
      vatAmount: formatPettyCashReplenishmentAmount(totals.vatAmount),
      atcAmount: formatPettyCashReplenishmentAmount(totals.atcAmount),
      disburseAmount: formatPettyCashReplenishmentAmount(totals.disburseAmount),
      employeeCode: source.partyCode || "",
      custodianPartyId: source.partyId || "",
      employee: source.partyName || "",
      pettyCashDate: source.documentDate,
      pettyCashNo: source.transactionNo,
      pettyCashVoucherId: source.id,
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
    accountCode: source.accountCode || PettyCashReplenishmentCashAccountCode,
    accountTitle: normalizePettyCashReplenishmentCashAccountTitle(source.accountTitle),
    currency: sourceValues?.currency ?? values.currency,
    exchangeRate: formatPettyCashReplenishmentExchangeRate(sourceValues?.exchangeRate ?? values.exchangeRate),
    projectCode: sourceValues?.projectCode ?? "",
    projectName: sourceValues?.projectName ?? "",
    projectId: sourceValues?.projectId ?? "",
    remarks: source.remarks || values.remarks,
    responsibilityCenter: values.responsibilityCenter,
    responsibilityCenterCode: values.responsibilityCenterCode,
    entries,
  };
}

export function createPettyCashReplenishmentRecord(
  values: PettyCashReplenishmentFormValues,
  status: PettyCashReplenishmentStatus,
  existing?: PettyCashReplenishmentRecord,
): PettyCashReplenishmentRecord {
  const now = new Date().toISOString();
  const remarks = values.remarks.trim();
  const nextValues = {
    ...values,
    remarks,
    status,
    entries: values.entries.map((entry) => ({
      ...entry,
      particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars, remarks),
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
    accountTitle: normalizePettyCashReplenishmentCashAccountTitle(values.accountTitle),
    responsibilityCenter: values.responsibilityCenter,
    responsibilityCenterCode: values.responsibilityCenterCode,
    projectCode: values.projectCode,
    projectName: values.projectName,
    projectId: values.projectId,
    currency: values.currency,
    exchangeRate: values.exchangeRate,
    amount: calculatePettyCashReplenishmentTotals(values.entries).totalAmount,
    disburseAmount: calculatePettyCashReplenishmentTotals(values.entries).disburseAmount,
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

export function getPettyCashReplenishmentParticularsWithRemarksFallback(
  particulars: string | null | undefined,
  remarks: string,
) {
  return particulars?.trim() || remarks.trim();
}

export function getPettyCashReplenishmentReportParticulars(values: PettyCashReplenishmentFormValues) {
  return (
    values.entries.find((entry) => entry.particulars?.trim())?.particulars?.trim() ||
    values.remarks.trim() ||
    "-"
  );
}

export function getPettyCashReplenishmentReportEntries(
  entries: PettyCashReplenishmentEntry[],
): PettyCashReplenishmentEntry[] {
  return entries.flatMap((entry) =>
    entry.voucherDetails?.length
      ? entry.voucherDetails.map((detail, index) => ({
          ...entry,
          id: `${entry.id}-detail-${index}`,
          pettyCashDate: detail.date || entry.pettyCashDate,
          supplierName: detail.supplierName || entry.supplierName || entry.employee || "",
          disbursementType: detail.disbursementType || "",
          particulars: detail.particulars || detail.remarks || "",
          remarks: detail.remarks || "",
          amount: String(detail.amount ?? 0),
          netAmount: String(detail.netAmount ?? detail.amount ?? 0),
          vatAmount: String(detail.vatAmount ?? 0),
          atcAmount: String(detail.atcAmount ?? 0),
          disburseAmount: String(
            detail.disburseAmount ??
              Math.max(parseMoneyNumberInput(String(detail.amount ?? 0)) - parseMoneyNumberInput(String(detail.atcAmount ?? 0)), 0),
          ),
        }))
      : [entry],
  );
}

export function getPettyCashReplenishmentReportEntryTotalAmount(entry: PettyCashReplenishmentEntry) {
  return getPettyCashReplenishmentReportEntryCashReleased(entry);
}

export function getPettyCashReplenishmentReportEntryCashReleased(entry: PettyCashReplenishmentEntry) {
  return roundCurrency(
    entry.disburseAmount?.trim()
      ? parseMoneyNumberInput(entry.disburseAmount)
      : parseMoneyNumberInput(entry.amount),
  );
}

export function calculatePettyCashReplenishmentReportTotals(entries: PettyCashReplenishmentEntry[]) {
  const totals = calculatePettyCashReplenishmentTotals(entries);

  return {
    ...totals,
    grossAmount: roundCurrency(totals.totalAmount),
    replenishmentAmount: roundCurrency(entries.reduce((total, entry) => total + getPettyCashReplenishmentReportEntryTotalAmount(entry), 0)),
  };
}

export function formatPettyCashReplenishmentAmount(value: number) {
  return formatMoneyNumberDisplayValue(value.toFixed(2));
}

export function calculatePettyCashReplenishmentEntryTaxFields(
  amountValue: string | number,
  vatType = "",
  atcCode = "",
  taxCodes: AlphanumericTaxCode[] = [],
): Pick<PettyCashReplenishmentEntry, "netAmount" | "vatPercent" | "vatAmount" | "atcPercent" | "atcAmount" | "disburseAmount"> {
  const amount = roundCurrency(parseMoneyNumberInput(amountValue));
  const vatPercent = getPettyCashReplenishmentVatPercent(vatType, taxCodes);
  const atcPercent = getEwtPercentFromCode(atcCode, taxCodes);
  const taxBaseAmount = vatPercent === 12 ? amount / 1.12 : amount;
  const vatAmount = roundCurrency(vatPercent === 12 ? taxBaseAmount * 0.12 : (amount * vatPercent) / 100);
  const atcAmount = roundCurrency((taxBaseAmount * atcPercent) / 100);

  return {
    netAmount: formatPettyCashReplenishmentAmount(Math.max(amount - vatAmount, 0)),
    vatPercent: vatPercent ? `${formatPettyCashReplenishmentAmount(vatPercent)}%` : "",
    vatAmount: formatPettyCashReplenishmentAmount(vatAmount),
    atcPercent: atcPercent ? `${formatPettyCashReplenishmentAmount(atcPercent)}%` : "",
    atcAmount: formatPettyCashReplenishmentAmount(atcAmount),
    disburseAmount: formatPettyCashReplenishmentAmount(Math.max(amount - atcAmount, 0)),
  };
}

export const calculatePettyCashReplenishmentItemTaxFields = calculatePettyCashReplenishmentEntryTaxFields;

function getPettyCashReplenishmentSourceTotals(record: PettyCashVoucherRecord) {
  if (!record.formValues) {
    return {
      netAmount: record.grossAmount - record.vatAmount,
      totalAmount: record.grossAmount,
      vatAmount: record.vatAmount,
      atcAmount: record.atcAmount,
      disburseAmount: record.cashReleased,
    };
  }

  const totals = calculatePettyCashVoucherTotals(record.formValues.items);

  return {
    netAmount: totals.netAmount,
    totalAmount: totals.grossAmount,
    vatAmount: totals.vatAmount,
    atcAmount: totals.atcAmount,
    disburseAmount: totals.disburseAmount,
  };
}

function normalizePettyCashReplenishmentEntry(
  entry: Partial<PettyCashReplenishmentEntry> & {
    accountCode?: string;
    accountTitle?: string;
    totalAmount?: string;
  },
  taxCodes: AlphanumericTaxCode[] = [],
  remarks = "",
): PettyCashReplenishmentEntry {
  const employee = entry.employee ?? entry.supplierName ?? entry.accountTitle ?? "";
  const amount = entry.amount ?? entry.totalAmount ?? "";
  const rc = entry.responsibilityCenter ?? entry.responsibilityCenterName ?? "";
  return {
    ...createBlankPettyCashReplenishmentEntry(),
    ...entry,
    pettyCashNo: entry.pettyCashNo ?? "",
    pettyCashDate: entry.pettyCashDate ?? todayDateValue(),
    employeeCode: entry.employeeCode ?? entry.supplierCode ?? "",
    employee,
    disbursementType: entry.disbursementType ?? "",
    amount,
    supplierCode: entry.supplierCode ?? entry.accountCode ?? "",
    supplierName: entry.supplierName ?? employee,
    particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars ?? entry.remarks, remarks),
    responsibilityCenter: rc,
    responsibilityCenterCode: entry.responsibilityCenterCode ?? "",
    responsibilityCenterName: entry.responsibilityCenterName ?? rc,
    vatType: entry.vatType ?? "",
    atcCode: entry.atcCode ?? "",
    ...calculatePettyCashReplenishmentEntryTaxFields(
      amount,
      entry.vatType ?? "",
      entry.atcCode ?? "",
      taxCodes,
    ),
  };
}

function getPettyCashReplenishmentVatPercent(vatType: string, taxCodes: AlphanumericTaxCode[]) {
  const catalogRate = getVatPercentFromRate(getVatRateFromCode(vatType, taxCodes));
  if (catalogRate) return catalogRate;

  const match = vatType.match(/(\d+(?:\.\d+)?)/);
  if (match) return Number.parseFloat(match[1]);
  return 0;
}

export function createPettyCashReplenishmentAccountingRows(
  entries: PettyCashReplenishmentEntry[],
  defaultAccountCode = PettyCashReplenishmentCashAccountCode,
  defaultAccountTitle = PettyCashReplenishmentCashAccountTitle,
  disbursementTypeOptions: AppAdvancedDropdownOption[] = [],
  vatDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
  ewtDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
  custodianCode = "",
  custodianName = "",
): PettyCashReplenishmentAccountingEntry[] {
  const cashAccountTitle = normalizePettyCashReplenishmentCashAccountTitle(defaultAccountTitle);
  const debitRows: PettyCashReplenishmentAccountingEntry[] = [];
  const ewtRows: PettyCashReplenishmentAccountingEntry[] = [];
  let cashCredit = 0;
  let cashRow: PettyCashReplenishmentAccountingEntry | null = null;

  entries.forEach((entry, index) => {
    const voucherNo = entry.pettyCashNo || "";
    const voucherDate = entry.pettyCashDate || todayDateValue();

    if (entry.voucherDetails && entry.voucherDetails.length > 0) {
      entry.voucherDetails.forEach((detail, dIndex) => {
        const grossAmount = parseMoneyNumberInput(String(detail.amount ?? 0));
        if (grossAmount <= 0) return;

        const netAmount = parseMoneyNumberInput(String(detail.netAmount ?? grossAmount)) || grossAmount;
        const vatAmount = parseMoneyNumberInput(String(detail.vatAmount ?? 0));
        const atcAmount = parseMoneyNumberInput(String(detail.atcAmount ?? 0));
        const disburseAmount =
          parseMoneyNumberInput(String(detail.disburseAmount ?? 0)) || Math.max(grossAmount - atcAmount, 0);

        const typeName = detail.disbursementType || "";
        const matchedOption = disbursementTypeOptions.find(
          (opt) =>
            opt.value?.toLowerCase() === typeName.toLowerCase() ||
            opt.name?.toLowerCase() === typeName.toLowerCase() ||
            opt.label?.toLowerCase() === typeName.toLowerCase(),
        );
        const disbursementAccountCode = String(matchedOption?.accountCode || matchedOption?.label || "");
        const disbursementAccountTitle = String(
          matchedOption?.accountTitle || matchedOption?.name || typeName || "Expense",
        );
        const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, String(detail.vatType ?? ""));
        const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, String(detail.atcCode ?? ""));

        const detailDate = detail.date || voucherDate;
        const detailSupplier = detail.supplierName || entry.supplierName || "";
        const detailSupplierCode = detail.supplierCode || entry.supplierCode || "";
        const detailParticulars = detail.particulars || detail.remarks || entry.particulars || typeName || "";
        const respCode = detail.responsibilityCenterCode || entry.responsibilityCenterCode || "";
        const respName = detail.responsibilityCenterName || entry.responsibilityCenterName || "";

        // 1. Expense Debit
        debitRows.push({
          id: `${entry.id || index}-${dIndex}-expense`,
          pettyCashNo: voucherNo,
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
            pettyCashNo: voucherNo,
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
        if (atcAmount > 0) {
          ewtRows.push({
            id: `${entry.id || index}-${dIndex}-ewt`,
            pettyCashNo: voucherNo,
            date: detailDate,
            supplierCode: detailSupplierCode,
            supplierName: detailSupplier,
            particulars: detailParticulars || ewtAccount.accountTitle,
            accountCode: ewtAccount.accountCode,
            accountTitle: ewtAccount.accountTitle || "Withholding Tax Payable",
            debit: "0.00",
            credit: atcAmount.toFixed(2),
            responsibilityCenterCode: respCode,
            responsibilityCenter: respName,
          });
        }

        cashCredit += disburseAmount;
        cashRow ??= {
          id: "pcfr-accounting-cash",
          pettyCashNo: voucherNo,
          date: detailDate,
          supplierCode: custodianCode,
          supplierName: custodianName,
          particulars: "Petty Cash Replenishment",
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
    const atcAmount = parseMoneyNumberInput(entry.atcAmount);
    const disburseAmount = parseMoneyNumberInput(entry.disburseAmount) || Math.max(grossAmount - atcAmount, 0);

    const typeName = entry.disbursementType || "";
    const matchedOption = disbursementTypeOptions.find(
      (opt) =>
        opt.value?.toLowerCase() === typeName.toLowerCase() ||
        opt.name?.toLowerCase() === typeName.toLowerCase() ||
        opt.label?.toLowerCase() === typeName.toLowerCase(),
    );
    const disbursementAccountCode = String(matchedOption?.accountCode || matchedOption?.label || "");
    const disbursementAccountTitle = String(
      matchedOption?.accountTitle || matchedOption?.name || typeName || "Expense",
    );
    const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, entry.vatType || "");
    const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, entry.atcCode || "");

    const supplierName = entry.supplierName || "";
    const supplierCode = entry.supplierCode || "";
    const commonParticulars = entry.particulars || typeName || "Petty Cash Replenishment";
    const respCode = entry.responsibilityCenterCode || "";
    const respName = entry.responsibilityCenterName || "";

    // 1. Expense Debit
    debitRows.push({
      id: `${entry.id || index}-expense`,
      pettyCashNo: voucherNo,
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
        pettyCashNo: voucherNo,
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
    if (atcAmount > 0) {
      ewtRows.push({
        id: `${entry.id || index}-ewt`,
        pettyCashNo: voucherNo,
        date: voucherDate,
        supplierCode,
        supplierName,
        particulars: commonParticulars || ewtAccount.accountTitle,
        accountCode: ewtAccount.accountCode,
        accountTitle: ewtAccount.accountTitle || "Withholding Tax Payable",
        debit: "0.00",
        credit: atcAmount.toFixed(2),
        responsibilityCenterCode: respCode,
        responsibilityCenter: respName,
      });
    }

    cashCredit += disburseAmount;
    cashRow ??= {
      id: "pcfr-accounting-cash",
      pettyCashNo: voucherNo,
      date: voucherDate,
      supplierCode: custodianCode,
      supplierName: custodianName,
      particulars: "Petty Cash Replenishment",
      accountCode: defaultAccountCode,
      accountTitle: cashAccountTitle,
      debit: "0.00",
      credit: "0.00",
      responsibilityCenterCode: "",
      responsibilityCenter: "",
    };
  });

  const accountingRows = [...debitRows, ...ewtRows];
  const finalCashRow = cashRow as PettyCashReplenishmentAccountingEntry | null;
  if (finalCashRow) {
    finalCashRow.credit = cashCredit.toFixed(2);
    accountingRows.push(finalCashRow);
  }

  if (accountingRows.length === 0) {
    const firstEntry = entries[0];
    return [
      {
        id: "pcfr-accounting-default-1",
        pettyCashNo: firstEntry?.pettyCashNo || "",
        date: firstEntry?.pettyCashDate || todayDateValue(),
        supplierCode: firstEntry?.supplierCode || "",
        supplierName: firstEntry?.supplierName || "",
        particulars: firstEntry?.particulars || "",
        accountCode: defaultAccountCode || PettyCashReplenishmentCashAccountCode,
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

export function getPettyCashReplenishmentReference(referenceText: string) {
  return (
    referenceText
      .split(/[;,]/)
      .map((reference) => reference.trim())
      .find((reference) => /^PCR:/i.test(reference))
      ?.slice(4)
      .trim() ?? ""
  );
}
