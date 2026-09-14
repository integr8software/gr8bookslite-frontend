import { PettyCashReplenishmentStatuses } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { calculatePettyCashVoucherTotals } from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import { getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode } from "@/app/src/data/shared/tax/TaxData";
import type { PettyCashVoucherRecord } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type {
  PettyCashReplenishmentEntry,
  PettyCashReplenishmentFormValues,
  PettyCashReplenishmentRecord,
  PettyCashReplenishmentStatus,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { AlphanumericTaxCode } from "@/app/src/types/shared/tax/AlphanumericTaxCodeTypes";
import type { AppCopyFromRecord } from "@/app/src/types/shared/transaction-setup/AppCopyFromTypes";
import { roundCurrency } from "@/app/src/utils/currency.util";
import { todayDateValue } from "@/app/src/utils/date.util";

import type { PettyCashReplenishmentAccountingEntry } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";

export const PettyCashReplenishmentCashAccountCode = "1010101001";
export const PettyCashReplenishmentCashAccountTitle = "Cash";

export function createBlankPettyCashReplenishmentEntry(): PettyCashReplenishmentEntry {
  return {
    id: `pcfr-entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    pettyCashDate: todayDateValue(),
    pettyCashNo: "",
    supplierCode: "",
    supplierName: "",
    particulars: "",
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
    return {
      ...record.formValues,
      entries: record.formValues.entries.map((entry) => normalizePettyCashReplenishmentEntry(entry, taxCodes)),
      attachments: record.formValues.attachments.map((attachment) => ({ ...attachment })),
    };
  }
  if (record) {
    const amount = formatPettyCashReplenishmentAmount(record.amount);
    return {
      transactionNo: record.transactionNo,
      documentDate: record.documentDate,
      status: record.status,
      partyCode: record.partyCode,
      partyName: record.partyName,
      responsibilityCenter: record.responsibilityCenter ?? "",
      responsibilityCenterCode: record.responsibilityCenterCode ?? "",
      projectCode: record.projectCode ?? "",
      projectName: record.projectName ?? "",
      accountCode: record.accountCode || PettyCashReplenishmentCashAccountCode,
      accountTitle: record.accountTitle || PettyCashReplenishmentCashAccountTitle,
      currency: record.currency ?? baseCurrencyCode,
      exchangeRate: record.exchangeRate ?? "1.00",
      remarks: record.remarks,
      entries: record.entries?.length
        ? record.entries.map((entry) => normalizePettyCashReplenishmentEntry(entry, taxCodes))
        : [
            {
              ...createBlankPettyCashReplenishmentEntry(),
              pettyCashDate: record.documentDate,
              pettyCashNo: "",
              supplierCode: record.partyCode,
              supplierName: record.partyName,
              amount,
              ...calculatePettyCashReplenishmentEntryTaxFields(amount),
              particulars: record.remarks,
              remarks: record.remarks,
            },
          ],
      attachments: record.attachments?.map((attachment) => ({ ...attachment })) ?? [],
    };
  }
  return {
    transactionNo,
    documentDate: todayDateValue(),
    status: PettyCashReplenishmentStatuses.Open,
    partyCode: "",
    partyName: "",
    responsibilityCenter: "",
    responsibilityCenterCode: "",
    projectCode: "",
    projectName: "",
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
    (totals, entry) => ({
      totalAmount: totals.totalAmount + parseMoneyNumberInput(entry.amount),
      netAmount: totals.netAmount + parseMoneyNumberInput(entry.netAmount),
      vatAmount: totals.vatAmount + parseMoneyNumberInput(entry.vatAmount),
      ewtAmount: totals.ewtAmount + parseMoneyNumberInput(entry.ewtAmount),
      disburseAmount: totals.disburseAmount + parseMoneyNumberInput(entry.disburseAmount),
    }),
    { totalAmount: 0, netAmount: 0, vatAmount: 0, ewtAmount: 0, disburseAmount: 0 },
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

  const entries = sourceValues?.items.length
    ? sourceValues.items.map((item) => ({
        ...createBlankPettyCashReplenishmentEntry(),
        amount: item.grossAmount || item.amount,
        ...calculatePettyCashReplenishmentEntryTaxFields(item.grossAmount || item.amount, item.vatType, item.ewtCode),
        disbursementType: item.disbursementType || item.expenseType || item.type || "",
        ewtCode: item.ewtCode,
        pettyCashDate: item.date || source.documentDate,
        pettyCashNo: source.transactionNo,
        particulars: item.particulars || item.remarks || source.remarks,
        remarks: item.remarks || source.remarks,
        responsibilityCenterCode: item.responsibilityCenterCode || "",
        responsibilityCenterName: item.responsibilityCenterName || "",
        supplierCode: item.supplierCode,
        supplierName: item.supplierName,
        vatType: item.vatType,
      }))
    : [
        {
          ...createBlankPettyCashReplenishmentEntry(),
          amount: formatPettyCashReplenishmentAmount(totals.totalAmount),
          ...calculatePettyCashReplenishmentEntryTaxFields(totals.totalAmount),
          disbursementType: (source as { disbursementType?: string; expenseType?: string }).disbursementType || (source as { disbursementType?: string; expenseType?: string }).expenseType || "",
          pettyCashDate: source.documentDate,
          pettyCashNo: source.transactionNo,
          particulars: source.remarks,
          remarks: source.remarks,
          supplierCode: source.partyCode,
          supplierName: source.partyName,
        },
      ];

  return {
    ...values,
    accountCode: source.accountCode || PettyCashReplenishmentCashAccountCode,
    accountTitle: source.accountTitle || PettyCashReplenishmentCashAccountTitle,
    currency: sourceValues?.currency ?? values.currency,
    exchangeRate: sourceValues?.exchangeRate ?? values.exchangeRate,
    partyCode: source.partyCode,
    partyName: source.partyName,
    projectCode: sourceValues?.projectCode ?? "",
    projectName: sourceValues?.projectName ?? "",
    remarks: source.remarks,
    responsibilityCenter: sourceValues?.responsibilityCenter ?? "",
    responsibilityCenterCode: sourceValues?.responsibilityCenterCode ?? "",
    entries,
  };
}

export function createPettyCashReplenishmentRecord(
  values: PettyCashReplenishmentFormValues,
  status: PettyCashReplenishmentStatus,
  existing?: PettyCashReplenishmentRecord,
): PettyCashReplenishmentRecord {
  const now = new Date().toISOString();
  const nextValues = {
    ...values,
    status,
    entries: values.entries.map((entry) => ({ ...entry })),
    attachments: values.attachments.map((attachment) => ({ ...attachment })),
  };
  return {
    id: existing?.id ?? `pcfr-${values.transactionNo.toLowerCase()}`,
    transactionNo: values.transactionNo,
    documentDate: values.documentDate,
    partyCode: values.partyCode,
    partyName: values.partyName,
    accountCode: values.accountCode,
    accountTitle: values.accountTitle,
    responsibilityCenter: values.responsibilityCenter,
    responsibilityCenterCode: values.responsibilityCenterCode,
    projectCode: values.projectCode,
    projectName: values.projectName,
    currency: values.currency,
    exchangeRate: values.exchangeRate,
    amount: calculatePettyCashReplenishmentTotals(values.entries).totalAmount,
    disburseAmount: calculatePettyCashReplenishmentTotals(values.entries).disburseAmount,
    remarks: values.remarks,
    status,
    createdBy: existing?.createdBy ?? "Current User",
    createdAt: existing?.createdAt ?? now,
    updatedBy: "Current User",
    updatedAt: now,
    entries: values.entries.map((entry) => ({ ...entry })),
    attachments: values.attachments.map((attachment) => ({ ...attachment })),
    formValues: nextValues,
  };
}

export function formatPettyCashReplenishmentAmount(value: number) {
  return formatMoneyNumberDisplayValue(value.toFixed(2));
}

export function calculatePettyCashReplenishmentEntryTaxFields(
  amountValue: string | number,
  vatType = "",
  ewtCode = "",
  taxCodes: AlphanumericTaxCode[] = [],
): Pick<PettyCashReplenishmentEntry, "netAmount" | "vatPercent" | "vatAmount" | "ewtPercent" | "ewtAmount" | "disburseAmount"> {
  const amount = roundCurrency(parseMoneyNumberInput(amountValue));
  const vatPercent = getPettyCashReplenishmentVatPercent(vatType, taxCodes);
  const ewtPercent = getEwtPercentFromCode(ewtCode, taxCodes);
  const taxBaseAmount = vatPercent === 12 ? amount / 1.12 : amount;
  const vatAmount = roundCurrency(vatPercent === 12 ? taxBaseAmount * 0.12 : (amount * vatPercent) / 100);
  const ewtAmount = roundCurrency((taxBaseAmount * ewtPercent) / 100);

  return {
    netAmount: formatPettyCashReplenishmentAmount(Math.max(amount - vatAmount, 0)),
    vatPercent: vatPercent ? `${formatPettyCashReplenishmentAmount(vatPercent)}%` : "",
    vatAmount: formatPettyCashReplenishmentAmount(vatAmount),
    ewtPercent: ewtPercent ? `${formatPettyCashReplenishmentAmount(ewtPercent)}%` : "",
    ewtAmount: formatPettyCashReplenishmentAmount(ewtAmount),
    disburseAmount: formatPettyCashReplenishmentAmount(Math.max(amount - ewtAmount, 0)),
  };
}

export const calculatePettyCashReplenishmentItemTaxFields = calculatePettyCashReplenishmentEntryTaxFields;


function getPettyCashReplenishmentSourceTotals(record: PettyCashVoucherRecord) {
  if (!record.formValues) {
    return {
      netAmount: record.amount,
      totalAmount: record.amount,
      vatAmount: 0,
    };
  }

  const totals = calculatePettyCashVoucherTotals(record.formValues.items);

  return {
    netAmount: totals.netAmount,
    totalAmount: totals.grossAmount,
    vatAmount: totals.vatAmount,
  };
}

function normalizePettyCashReplenishmentEntry(
  entry: Partial<PettyCashReplenishmentEntry> & {
    accountCode?: string;
    accountTitle?: string;
    totalAmount?: string;
  },
  taxCodes: AlphanumericTaxCode[] = [],
): PettyCashReplenishmentEntry {
  return {
    ...createBlankPettyCashReplenishmentEntry(),
    ...entry,
    disbursementType: entry.disbursementType ?? "",
    amount: entry.amount ?? entry.totalAmount ?? "",
    supplierCode: entry.supplierCode ?? entry.accountCode ?? "",
    supplierName: entry.supplierName ?? entry.accountTitle ?? "",
    particulars: entry.particulars ?? entry.remarks ?? "",
    vatType: entry.vatType ?? "",
    ewtCode: entry.ewtCode ?? "",
    ...calculatePettyCashReplenishmentEntryTaxFields(
      entry.amount ?? entry.totalAmount ?? "",
      entry.vatType ?? "",
      entry.ewtCode ?? "",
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
  defaultEmployeeCode = "",
  defaultEmployeeName = "",
): PettyCashReplenishmentAccountingEntry[] {
  const accountingRows = entries.flatMap((entry, index) => {
    const grossAmount = parseMoneyNumberInput(entry.amount);
    if (grossAmount <= 0) {
      return [];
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
    const expenseAccountCode = matchedOption?.label || "";
    const expenseAccountTitle = matchedOption?.name || typeName || "Expense";
    const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, entry.vatType);
    const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, entry.ewtCode);

    const voucherNo = entry.pettyCashNo || "";
    const voucherDate = entry.pettyCashDate || todayDateValue();
    const employeeCode = defaultEmployeeCode;
    const employeeName = defaultEmployeeName;
    const commonParticulars = entry.particulars || typeName || "";

    const rows: PettyCashReplenishmentAccountingEntry[] = [];

    // 1. Expense Debit
    rows.push({
      id: `${entry.id || index}-expense`,
      pettyCashNo: voucherNo,
      date: voucherDate,
      employeeCode,
      employeeName,
      accountCode: expenseAccountCode,
      accountTitle: expenseAccountTitle,
      debit: (vatAmount > 0 ? netAmount : grossAmount).toFixed(2),
      credit: "0.00",
      particulars: commonParticulars,
    });

    // 2. Input VAT Debit
    if (vatAmount > 0) {
      rows.push({
        id: `${entry.id || index}-vat`,
        pettyCashNo: voucherNo,
        date: voucherDate,
        employeeCode,
        employeeName,
        accountCode: vatAccount.accountCode,
        accountTitle: vatAccount.accountTitle || "Input VAT",
        debit: vatAmount.toFixed(2),
        credit: "0.00",
        particulars: commonParticulars || vatAccount.accountTitle,
      });
    }

    // 3. EWT Credit
    if (ewtAmount > 0) {
      rows.push({
        id: `${entry.id || index}-ewt`,
        pettyCashNo: voucherNo,
        date: voucherDate,
        employeeCode,
        employeeName,
        accountCode: ewtAccount.accountCode,
        accountTitle: ewtAccount.accountTitle || "Withholding Tax Payable",
        debit: "0.00",
        credit: ewtAmount.toFixed(2),
        particulars: commonParticulars || ewtAccount.accountTitle,
      });
    }

    // 4. Cash Credit
    rows.push({
      id: `${entry.id || index}-cash`,
      pettyCashNo: voucherNo,
      date: voucherDate,
      employeeCode,
      employeeName,
      accountCode: defaultAccountCode,
      accountTitle: defaultAccountTitle || PettyCashReplenishmentCashAccountTitle,
      debit: "0.00",
      credit: disburseAmount.toFixed(2),
      particulars: commonParticulars || "Petty Cash Replenishment",
    });

    return rows;
  });

  if (accountingRows.length === 0) {
    const firstEntry = entries[0];
    return [
      {
        id: "pcfr-accounting-default-1",
        pettyCashNo: firstEntry?.pettyCashNo || "",
        date: firstEntry?.pettyCashDate || todayDateValue(),
        employeeCode: defaultEmployeeCode,
        employeeName: defaultEmployeeName,
        accountCode: defaultAccountCode || PettyCashReplenishmentCashAccountCode,
        accountTitle: defaultAccountTitle || PettyCashReplenishmentCashAccountTitle,
        debit: "0.00",
        credit: "0.00",
        particulars: firstEntry?.particulars || "",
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
