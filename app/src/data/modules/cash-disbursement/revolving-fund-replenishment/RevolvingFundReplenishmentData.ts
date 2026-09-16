import { RevolvingFundReplenishmentStatuses } from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { calculateRevolvingFundTotals } from "@/app/src/data/modules/cash-disbursement/revolving-fund/RevolvingFundData";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import { getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode } from "@/app/src/data/shared/tax/TaxData";
import type { RevolvingFundRecord } from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type {
  RevolvingFundReplenishmentAccountingEntry,
  RevolvingFundReplenishmentEntry,
  RevolvingFundReplenishmentFormValues,
  RevolvingFundReplenishmentRecord,
  RevolvingFundReplenishmentStatus,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { AlphanumericTaxCode } from "@/app/src/types/shared/tax/AlphanumericTaxCodeTypes";
import type { AppCopyFromRecord } from "@/app/src/types/shared/transaction-setup/AppCopyFromTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { roundCurrency } from "@/app/src/utils/currency.util";
import { todayDateValue } from "@/app/src/utils/date.util";

export const RevolvingFundReplenishmentCashAccountCode = "1010102000";
export const RevolvingFundReplenishmentCashAccountTitle = "Revolving Fund";

export function createBlankRevolvingFundReplenishmentEntry(): RevolvingFundReplenishmentEntry {
  return {
    id: `rfr-entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    revolvingFundDate: todayDateValue(),
    revolvingFundNo: "",
    employeeCode: "",
    employee: "",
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
    return {
      ...record.formValues,
      entries: record.formValues.entries.map((entry) => normalizeRevolvingFundReplenishmentEntry(entry, taxCodes)),
      attachments: record.formValues.attachments.map((attachment) => ({ ...attachment })),
    };
  }
  if (record) {
    const amount = formatRevolvingFundReplenishmentAmount(record.amount);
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
      accountCode: record.accountCode || RevolvingFundReplenishmentCashAccountCode,
      accountTitle: record.accountTitle || RevolvingFundReplenishmentCashAccountTitle,
      currency: record.currency ?? baseCurrencyCode,
      exchangeRate: record.exchangeRate ?? "1.00",
      remarks: record.remarks,
      entries: record.entries?.length
        ? record.entries.map((entry) => normalizeRevolvingFundReplenishmentEntry(entry, taxCodes))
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
    status: RevolvingFundReplenishmentStatuses.Open,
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

export function applyRevolvingFundVoucherToReplenishmentForm(
  values: RevolvingFundReplenishmentFormValues,
  source: RevolvingFundRecord,
): RevolvingFundReplenishmentFormValues {
  const totals = getRevolvingFundReplenishmentSourceTotals(source);
  const sourceValues = source.formValues;

  const totalAmount = formatRevolvingFundReplenishmentAmount(totals.totalAmount);
  const voucherDetails = sourceValues?.items?.length
    ? sourceValues.items.map((item) => ({
        amount: item.grossAmount || item.amount,
        date: item.date || source.documentDate,
        disbursementType: item.disbursementType || item.expenseType || item.type || "",
        ewtCode: item.ewtCode,
        particulars: item.particulars || item.remarks || source.remarks,
        responsibilityCenterCode: item.responsibilityCenterCode || "",
        responsibilityCenterName: item.responsibilityCenterName || "",
        supplierCode: item.supplierCode,
        supplierName: item.supplierName,
        vatType: item.vatType,
      }))
    : undefined;

  const entries: RevolvingFundReplenishmentEntry[] = [
    {
      ...createBlankRevolvingFundReplenishmentEntry(),
      amount: totalAmount,
      disburseAmount: totalAmount,
      employee: source.partyName || "",
      revolvingFundDate: source.documentDate,
      revolvingFundNo: source.transactionNo,
      particulars: source.remarks,
      remarks: source.remarks,
      responsibilityCenterCode: sourceValues?.responsibilityCenterCode ?? source.responsibilityCenterCode ?? "",
      responsibilityCenterName: sourceValues?.responsibilityCenter ?? source.responsibilityCenter ?? "",
      supplierCode: source.partyCode,
      supplierName: source.partyName,
      voucherDetails,
    },
  ];

  return {
    ...values,
    accountCode: source.accountCode || RevolvingFundReplenishmentCashAccountCode,
    accountTitle: source.accountTitle || RevolvingFundReplenishmentCashAccountTitle,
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

export function createRevolvingFundReplenishmentRecord(
  values: RevolvingFundReplenishmentFormValues,
  status: RevolvingFundReplenishmentStatus,
  existing?: RevolvingFundReplenishmentRecord,
): RevolvingFundReplenishmentRecord {
  const now = new Date().toISOString();
  const nextValues = {
    ...values,
    status,
    entries: values.entries.map((entry) => ({ ...entry })),
    attachments: values.attachments.map((attachment) => ({ ...attachment })),
  };
  return {
    id: existing?.id ?? `rfr-${values.transactionNo.toLowerCase()}`,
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
    amount: calculateRevolvingFundReplenishmentTotals(values.entries).totalAmount,
    disburseAmount: calculateRevolvingFundReplenishmentTotals(values.entries).disburseAmount,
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
  if (!record.formValues?.items) {
    return {
      netAmount: record.amount,
      totalAmount: record.amount,
      vatAmount: 0,
    };
  }

  const totals = calculateRevolvingFundTotals(record.formValues.items);

  return {
    netAmount: totals.netAmount,
    totalAmount: totals.grossAmount || totals.amount,
    vatAmount: totals.vatAmount,
  };
}

function normalizeRevolvingFundReplenishmentEntry(
  entry: Partial<RevolvingFundReplenishmentEntry> & {
    accountCode?: string;
    accountTitle?: string;
    totalAmount?: string;
  },
  taxCodes: AlphanumericTaxCode[] = [],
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
    particulars: entry.particulars ?? entry.remarks ?? "",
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
  defaultEmployeeCode = "",
  defaultEmployeeName = "",
): RevolvingFundReplenishmentAccountingEntry[] {
  const accountingRows = entries.flatMap((entry, index) => {
    const voucherNo = entry.revolvingFundNo || "";
    const voucherDate = entry.revolvingFundDate || todayDateValue();

    if (entry.voucherDetails && entry.voucherDetails.length > 0) {
      return entry.voucherDetails.flatMap((detail, dIndex) => {
        const grossAmount = parseMoneyNumberInput(String(detail.amount ?? 0));
        if (grossAmount <= 0) return [];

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
        const expenseAccountCode = matchedOption?.label || "";
        const expenseAccountTitle = matchedOption?.name || typeName || "Expense";
        const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, String(detail.vatType ?? ""));
        const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, String(detail.ewtCode ?? ""));

        const detailDate = detail.date || voucherDate;
        const detailSupplier = detail.supplierName || entry.supplierName || "";
        const detailSupplierCode = detail.supplierCode || entry.supplierCode || "";
        const detailParticulars = detail.particulars || detail.remarks || entry.particulars || typeName || "";
        const respCode = detail.responsibilityCenterCode || entry.responsibilityCenterCode || "";
        const respName = detail.responsibilityCenterName || entry.responsibilityCenterName || "";

        const rows: RevolvingFundReplenishmentAccountingEntry[] = [];

        // 1. Expense Debit
        rows.push({
          id: `${entry.id || index}-${dIndex}-expense`,
          revolvingFundNo: voucherNo,
          date: detailDate,
          supplierCode: detailSupplierCode,
          supplierName: detailSupplier,
          particulars: detailParticulars,
          accountCode: expenseAccountCode,
          accountTitle: expenseAccountTitle,
          debit: (vatAmount > 0 ? netAmount : grossAmount).toFixed(2),
          credit: "0.00",
          responsibilityCenterCode: respCode,
          responsibilityCenter: respName,
        });

        // 2. Input VAT Debit
        if (vatAmount > 0) {
          rows.push({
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
          rows.push({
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

        // 4. Cash Credit
        rows.push({
          id: `${entry.id || index}-${dIndex}-cash`,
          revolvingFundNo: voucherNo,
          date: detailDate,
          supplierCode: detailSupplierCode,
          supplierName: detailSupplier,
          particulars: detailParticulars || "Revolving Fund Replenishment",
          accountCode: defaultAccountCode,
          accountTitle: defaultAccountTitle || RevolvingFundReplenishmentCashAccountTitle,
          debit: "0.00",
          credit: disburseAmount.toFixed(2),
          responsibilityCenterCode: respCode,
          responsibilityCenter: respName,
        });

        return rows;
      });
    }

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
    const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, entry.vatType || "");
    const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, entry.ewtCode || "");

    const supplierName = entry.supplierName || "";
    const supplierCode = entry.supplierCode || "";
    const commonParticulars = entry.particulars || typeName || "Revolving Fund Replenishment";
    const respCode = entry.responsibilityCenterCode || "";
    const respName = entry.responsibilityCenterName || "";

    const rows: RevolvingFundReplenishmentAccountingEntry[] = [];

    // 1. Expense Debit
    rows.push({
      id: `${entry.id || index}-expense`,
      revolvingFundNo: voucherNo,
      date: voucherDate,
      supplierCode,
      supplierName,
      particulars: commonParticulars,
      accountCode: expenseAccountCode,
      accountTitle: expenseAccountTitle,
      debit: (vatAmount > 0 ? netAmount : grossAmount).toFixed(2),
      credit: "0.00",
      responsibilityCenterCode: respCode,
      responsibilityCenter: respName,
    });

    // 2. Input VAT Debit
    if (vatAmount > 0) {
      rows.push({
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
      rows.push({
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

    // 4. Cash Credit
    rows.push({
      id: `${entry.id || index}-cash`,
      revolvingFundNo: voucherNo,
      date: voucherDate,
      supplierCode,
      supplierName,
      particulars: commonParticulars || "Revolving Fund Replenishment",
      accountCode: defaultAccountCode,
      accountTitle: defaultAccountTitle || RevolvingFundReplenishmentCashAccountTitle,
      debit: "0.00",
      credit: disburseAmount.toFixed(2),
      responsibilityCenterCode: respCode,
      responsibilityCenter: respName,
    });

    return rows;
  });

  if (accountingRows.length === 0) {
    const firstEntry = entries[0];
    return [
      {
        id: "rfr-accounting-default-1",
        revolvingFundNo: firstEntry?.revolvingFundNo || "",
        date: firstEntry?.revolvingFundDate || todayDateValue(),
        supplierCode: firstEntry?.supplierCode || "",
        supplierName: firstEntry?.supplierName || "",
        particulars: firstEntry?.particulars || "",
        accountCode: defaultAccountCode || RevolvingFundReplenishmentCashAccountCode,
        accountTitle: defaultAccountTitle || RevolvingFundReplenishmentCashAccountTitle,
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
