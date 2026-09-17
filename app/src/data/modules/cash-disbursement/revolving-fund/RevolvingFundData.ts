import { RevolvingFundStatuses } from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type {
  RevolvingFundAccountingEntry,
  RevolvingFundFormValues,
  RevolvingFundItem,
  RevolvingFundRecord,
  RevolvingFundStatus,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import { getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode } from "@/app/src/data/shared/tax/TaxData";
import type { AlphanumericTaxCode } from "@/app/src/types/shared/tax/AlphanumericTaxCodeTypes";
import { todayDateValue } from "@/app/src/utils/date.util";

const RevolvingFundCashAccountCode = "1010101001";
const RevolvingFundCashAccountTitle = "Cash";

export function createBlankRevolvingFundItem(particulars = ""): RevolvingFundItem {
  return {
    id: `rf-item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    disbursementType: "",
    date: todayDateValue(),
    supplierCode: "",
    supplierName: "",
    orNo: "",
    tinNo: "",
    particulars: particulars.trim(),
    remarks: "",
    amount: "",
    netAmount: "",
    vatPercent: "",
    vatAmount: "",
    ewtCode: "",
    ewtPercent: "",
    ewtAmount: "",
    disburseAmount: "",
    type: "",
    vatType: "",
    grossAmount: "",
    responsibilityCenterCode: "",
    responsibilityCenterName: "",
  };
}

export function createRevolvingFundFormValues(
  record?: RevolvingFundRecord,
  transactionNo = "",
  baseCurrencyCode = "PHP",
  taxCodes: AlphanumericTaxCode[] = [],
): RevolvingFundFormValues {
  if (record?.formValues) {
    const remarks = record.formValues.remarks.trim();
    const rawItems = record.formValues.items?.length
      ? record.formValues.items.map((item) => normalizeRevolvingFundItem(item, taxCodes, remarks))
      : [createBlankRevolvingFundItem(remarks)];
    return {
      ...record.formValues,
      remarks,
      items: rawItems,
      attachments: record.formValues.attachments.map((item) => ({ ...item })),
    };
  }
  if (record) {
    const remarks = record.remarks.trim();
    const amount = formatMoneyNumberDisplayValue(String(record.amount));
    return {
      transactionNo: record.transactionNo,
      documentDate: record.documentDate,
      status: record.status,
      partyCode: record.partyCode,
      partyName: record.partyName,
      responsibilityCenter: record.responsibilityCenter ?? "",
      responsibilityCenterCode: record.responsibilityCenterCode ?? "",
      currency: record.currency ?? baseCurrencyCode,
      exchangeRate: record.exchangeRate ?? "1.00",
      accountCode: record.accountCode,
      accountTitle: record.accountTitle || RevolvingFundCashAccountTitle,
      projectCode: record.projectCode ?? "",
      projectName: record.projectName ?? "",
      remarks,
      items: record.items?.length
        ? record.items.map((item) => normalizeRevolvingFundItem(item, taxCodes, remarks))
        : [
            {
              ...createBlankRevolvingFundItem(remarks),
              date: record.documentDate,
              supplierCode: "",
              supplierName: "",
              amount,
              ...calculateRevolvingFundItemTaxFields(amount),
              grossAmount: amount,
            },
          ],
      attachments: record.attachments?.map((item) => ({ ...item })) ?? [],
    };
  }
  return {
    transactionNo,
    documentDate: todayDateValue(),
    status: RevolvingFundStatuses.Open,
    partyCode: "",
    partyName: "",
    responsibilityCenter: "",
    responsibilityCenterCode: "",
    currency: baseCurrencyCode,
    exchangeRate: "1.00",
    accountCode: RevolvingFundCashAccountCode,
    accountTitle: RevolvingFundCashAccountTitle,
    projectCode: "",
    projectName: "",
    remarks: "",
    items: [createBlankRevolvingFundItem()],
    attachments: [],
  };
}

export function createRevolvingFundAccountingRows(
  items: RevolvingFundItem[],
  defaultAccountCode = RevolvingFundCashAccountCode,
  defaultAccountTitle = RevolvingFundCashAccountTitle,
  disbursementTypeOptions: AppAdvancedDropdownOption[] = [],
  vatDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
  ewtDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
): RevolvingFundAccountingEntry[] {
  const accountingRows = items.flatMap((item, index) => {
    const grossAmount = parseMoneyNumberInput(item.grossAmount || item.amount);
    if (grossAmount <= 0) {
      return [];
    }

    const netAmount = parseMoneyNumberInput(item.netAmount) || grossAmount;
    const vatAmount = parseMoneyNumberInput(item.vatAmount);
    const ewtAmount = parseMoneyNumberInput(item.ewtAmount);
    const disburseAmount = parseMoneyNumberInput(item.disburseAmount) || Math.max(grossAmount - ewtAmount, 0);

    const typeName = item.disbursementType || item.expenseType || item.type || "";
    const matchedOption = disbursementTypeOptions.find(
      (opt) =>
        opt.value?.toLowerCase() === typeName.toLowerCase() ||
        opt.name?.toLowerCase() === typeName.toLowerCase() ||
        opt.label?.toLowerCase() === typeName.toLowerCase(),
    );
    const expenseAccountCode = matchedOption?.label || "";
    const expenseAccountTitle = matchedOption?.name || typeName;
    const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, item.vatType);
    const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, item.ewtCode);

    const commonSupplierCode = item.supplierCode || "";
    const commonSupplierName = item.supplierName || "";
    const commonParticulars = item.particulars || typeName;

    const rows: RevolvingFundAccountingEntry[] = [];

    rows.push({
      id: `${item.id || index}-expense`,
      accountCode: expenseAccountCode,
      accountTitle: expenseAccountTitle,
      debit: (vatAmount > 0 ? netAmount : grossAmount).toFixed(2),
      credit: "0.00",
      partyCode: commonSupplierCode,
      partyName: commonSupplierName,
      particulars: commonParticulars,
    });

    if (vatAmount > 0) {
      rows.push({
        id: `${item.id || index}-vat`,
        accountCode: vatAccount.accountCode,
        accountTitle: vatAccount.accountTitle,
        debit: vatAmount.toFixed(2),
        credit: "0.00",
        partyCode: commonSupplierCode,
        partyName: commonSupplierName,
        particulars: item.particulars || vatAccount.accountTitle,
      });
    }

    if (ewtAmount > 0) {
      rows.push({
        id: `${item.id || index}-ewt`,
        accountCode: ewtAccount.accountCode,
        accountTitle: ewtAccount.accountTitle,
        debit: "0.00",
        credit: ewtAmount.toFixed(2),
        partyCode: commonSupplierCode,
        partyName: commonSupplierName,
        particulars: item.particulars || ewtAccount.accountTitle,
      });
    }

    rows.push({
      id: `${item.id || index}-cash`,
      accountCode: defaultAccountCode,
      accountTitle: defaultAccountTitle || RevolvingFundCashAccountTitle,
      debit: "0.00",
      credit: disburseAmount.toFixed(2),
      partyCode: commonSupplierCode,
      partyName: commonSupplierName,
      particulars: commonParticulars,
    });

    return rows;
  });

  if (accountingRows.length === 0) {
    const firstItem = items[0];
    return [
      {
        id: "rf-accounting-default-1",
        accountCode: defaultAccountCode || RevolvingFundCashAccountCode,
        accountTitle: defaultAccountTitle || RevolvingFundCashAccountTitle,
        debit: "0.00",
        credit: "0.00",
        partyCode: firstItem?.supplierCode || "",
        partyName: firstItem?.supplierName || "",
        particulars: firstItem?.particulars || "",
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

export function calculateRevolvingFundTotals(items: RevolvingFundItem[]) {
  return items.reduce(
    (totals, item) => ({
      amount: totals.amount + parseMoneyNumberInput(item.amount),
      netAmount: totals.netAmount + parseMoneyNumberInput(item.netAmount),
      vatAmount: totals.vatAmount + parseMoneyNumberInput(item.vatAmount),
      ewtAmount: totals.ewtAmount + parseMoneyNumberInput(item.ewtAmount),
      disburseAmount: totals.disburseAmount + parseMoneyNumberInput(item.disburseAmount),
      grossAmount: totals.grossAmount + parseMoneyNumberInput(item.grossAmount),
    }),
    { amount: 0, netAmount: 0, vatAmount: 0, ewtAmount: 0, disburseAmount: 0, grossAmount: 0 },
  );
}

export function calculateRevolvingFundItemTaxFields(
  amountValue: string | number,
  vatType = "",
  ewtCode = "",
  taxCodes: AlphanumericTaxCode[] = [],
): Pick<RevolvingFundItem, "netAmount" | "vatPercent" | "vatAmount" | "ewtPercent" | "ewtAmount" | "disburseAmount" | "grossAmount"> {
  const amount = roundRevolvingFundTaxAmount(parseMoneyNumberInput(amountValue));
  const vatPercent = getRevolvingFundVatPercent(vatType, taxCodes);
  const ewtPercent = getEwtPercentFromCode(ewtCode, taxCodes);
  const taxBaseAmount = vatPercent === 12 ? amount / 1.12 : amount;
  const vatAmount = roundRevolvingFundTaxAmount(vatPercent === 12 ? taxBaseAmount * 0.12 : (amount * vatPercent) / 100);
  const ewtAmount = roundRevolvingFundTaxAmount((taxBaseAmount * ewtPercent) / 100);

  return {
    netAmount: formatRevolvingFundAmount(Math.max(amount - vatAmount, 0)),
    vatPercent: vatPercent ? `${formatRevolvingFundAmount(vatPercent)}%` : "",
    vatAmount: formatRevolvingFundAmount(vatAmount),
    ewtPercent: ewtPercent ? `${formatRevolvingFundAmount(ewtPercent)}%` : "",
    ewtAmount: formatRevolvingFundAmount(ewtAmount),
    disburseAmount: formatRevolvingFundAmount(Math.max(amount - ewtAmount, 0)),
    grossAmount: formatRevolvingFundAmount(amount),
  };
}

export function createRevolvingFundRecord(
  values: RevolvingFundFormValues,
  status: RevolvingFundStatus,
  existing?: RevolvingFundRecord,
): RevolvingFundRecord {
  const now = new Date().toISOString();
  const remarks = values.remarks.trim();
  const items = values.items.map((item) => ({
    ...item,
    particulars: getRevolvingFundParticularsWithRemarksFallback(item.particulars, remarks),
  }));
  const nextValues = {
    ...values,
    remarks,
    status,
    items,
    attachments: values.attachments.map((item) => ({ ...item })),
  };
  return {
    id: existing?.id ?? `rf-${values.transactionNo.toLowerCase()}`,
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
    amount: calculateRevolvingFundTotals(values.items).disburseAmount,
    disburseAmount: calculateRevolvingFundTotals(values.items).disburseAmount,
    remarks,
    status,
    createdBy: existing?.createdBy ?? "Current User",
    createdAt: existing?.createdAt ?? now,
    updatedBy: "Current User",
    updatedAt: now,
    items,
    attachments: values.attachments.map((item) => ({ ...item })),
    formValues: nextValues,
  };
}

export function formatRevolvingFundAmount(value: number) {
  return formatMoneyNumberDisplayValue(value.toFixed(2));
}

export function getRevolvingFundParticularsWithRemarksFallback(
  particulars: string | null | undefined,
  remarks: string,
) {
  return particulars?.trim() || remarks.trim();
}

export function getRevolvingFundReportParticulars(values: RevolvingFundFormValues) {
  return values.items.find((item) => item.particulars.trim())?.particulars.trim() || values.remarks.trim() || "-";
}

function getRevolvingFundVatPercent(vatType: string, taxCodes: AlphanumericTaxCode[]) {
  const catalogRate = getVatPercentFromRate(getVatRateFromCode(vatType, taxCodes));
  if (catalogRate) return catalogRate;

  const normalized = vatType.toLowerCase();
  const match = normalized.match(/(\d+(?:\.\d+)?)/);
  if (match) return Number.parseFloat(match[1]);
  return 0;
}

function roundRevolvingFundTaxAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeRevolvingFundItem(
  item: Partial<RevolvingFundItem>,
  taxCodes: AlphanumericTaxCode[] = [],
  remarks = "",
): RevolvingFundItem {
  const amount = item.amount ?? item.grossAmount ?? "";

  return {
    ...createBlankRevolvingFundItem(remarks),
    ...item,
    particulars: getRevolvingFundParticularsWithRemarksFallback(item.particulars, remarks),
    amount,
    ...calculateRevolvingFundItemTaxFields(amount, item.vatType ?? "", item.ewtCode ?? "", taxCodes),
  };
}
