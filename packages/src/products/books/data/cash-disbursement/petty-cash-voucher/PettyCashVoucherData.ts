import {
  EditablePettyCashVoucherStatuses,
  PettyCashVoucherStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  PettyCashVoucherAccountingEntry,
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherFormValues,
  PettyCashVoucherItem,
  PettyCashVoucherPartyResponsibilityCenterSource,
  PettyCashVoucherRecord,
  PettyCashVoucherResponsibilityCenterSource,
  PettyCashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import {
  calculateAtcTreatmentAmounts,
  getEwtPercentFromCode,
  getVatPercentFromRate,
  getVatRateFromCode,
} from "@gr8books/frontend/shared/data/tax/TaxData";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

import {
  resolvePartyDefaultEwtCode,
  resolvePartyDefaultVatType,
  type PartyTaxDefaults,
} from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";

import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export const PettyCashVoucherCashAccountCode = "1010101001";
export const PettyCashVoucherCashAccountTitle = "Cash";

export function createBlankPettyCashVoucherItem(particulars = ""): PettyCashVoucherItem {
  return {
    id: `pcf-item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    disbursementType: "",
    disbursementTypeId: "",
    accountCode: "",
    accountTitle: "",
    date: todayDateValue(),
    partyId: "",
    supplierCode: "",
    supplierName: "",
    particulars: particulars.trim(),
    remarks: "",
    amount: "",
    netAmount: "",
    vatPercent: "",
    vatAmount: "",
    vatTypeId: "",
    atcCode: "",
    atcTreatment: "None",
    atcTaxId: "",
    atcPercent: "",
    atcAmount: "",
    disburseAmount: "",
    type: "",
    vatType: "",
    grossAmount: "",
    responsibilityCenterCode: "",
    responsibilityCenterName: "",
  };
}

export function clearPettyCashVoucherItems(items: PettyCashVoucherItem[], action: ModuleDataEntryClearAction, defaultParticulars = "") {
  const nextItems =
    action === "all"
      ? []
      : items.filter((item) => {
          const hasData = hasPettyCashVoucherItemData(item, defaultParticulars);
          if (action === "with-data") return !hasData;
          if (action === "incomplete") return isPettyCashVoucherItemComplete(item);
          return hasData;
        });

  return nextItems.length > 0 ? nextItems : [createBlankPettyCashVoucherItem(defaultParticulars)];
}

export function hasPettyCashVoucherItemData(item: PettyCashVoucherItem, defaultParticulars: string) {
  return [
    item.disbursementType,
    item.accountCode,
    item.accountTitle,
    item.date !== todayDateValue() ? item.date : "",
    item.supplierCode,
    item.supplierName,
    item.particulars?.trim() === defaultParticulars.trim() ? "" : item.particulars,
    item.remarks,
    item.amount,
    item.netAmount,
    item.vatPercent,
    item.vatAmount,
    item.atcCode,
    item.atcPercent,
    item.atcAmount,
    item.disburseAmount,
    item.type,
    item.vatType,
    item.grossAmount,
    item.responsibilityCenterCode,
    item.responsibilityCenterName,
  ].some((value) => Boolean(value?.trim()));
}

function isPettyCashVoucherItemComplete(item: PettyCashVoucherItem) {
  return Boolean(item.disbursementType.trim() && item.supplierName.trim() && (parseAmount(item.amount) ?? 0) > 0);
}

export function createPettyCashVoucherFormValues(
  record?: PettyCashVoucherRecord,
  transactionNo = "",
  baseCurrencyCode = "PHP",
  taxCodes: AlphanumericTaxCode[] = [],
): PettyCashVoucherFormValues {
  if (record?.formValues) {
    const remarks = record.formValues.remarks.trim();
    const rawItems = record.formValues.items?.length
      ? record.formValues.items.map((item) => normalizePettyCashVoucherItem(item, taxCodes, remarks))
      : [createBlankPettyCashVoucherItem(remarks)];
    return {
      ...record.formValues,
      accountCode: record.formValues.accountCode || record.accountCode || PettyCashVoucherCashAccountCode,
      accountTitle: record.formValues.accountTitle || record.accountTitle || PettyCashVoucherCashAccountTitle,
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
      accountCode: record.accountCode || PettyCashVoucherCashAccountCode,
      accountTitle: record.accountTitle || PettyCashVoucherCashAccountTitle,
      projectCode: record.projectCode ?? "",
      projectName: record.projectName ?? "",
      projectId: record.projectId ?? "",
      remarks,
      items: record.items?.length
        ? record.items.map((item) => normalizePettyCashVoucherItem(item, taxCodes, remarks))
        : [
            {
              ...createBlankPettyCashVoucherItem(remarks),
              date: record.documentDate,
              supplierCode: "",
              supplierName: "",
              amount,
              ...calculatePettyCashVoucherItemTaxFields(amount),
              grossAmount: amount,
            },
          ],
      attachments: record.attachments?.map((item) => ({ ...item })) ?? [],
    };
  }
  return {
    transactionNo,
    documentDate: todayDateValue(),
    status: PettyCashVoucherStatuses.Open,
    partyCode: "",
    partyName: "",
    responsibilityCenter: "",
    responsibilityCenterCode: "",
    currency: baseCurrencyCode,
    exchangeRate: "1.00",
    accountCode: PettyCashVoucherCashAccountCode,
    accountTitle: PettyCashVoucherCashAccountTitle,
    projectCode: "",
    projectName: "",
    projectId: "",
    remarks: "",
    items: [createBlankPettyCashVoucherItem()],
    attachments: [],
  };
}

export function isPettyCashVoucherDebitEntry(entry: PettyCashVoucherAccountingEntry): boolean {
  const debit = parseMoneyNumberInput(entry.debit);
  const credit = parseMoneyNumberInput(entry.credit);
  if (debit > 0 && credit <= 0) {
    return true;
  }
  if (credit > 0 && debit <= 0) {
    return false;
  }
  if (debit !== credit) {
    return debit > credit;
  }
  // When both debit and credit are 0.00
  if (entry.id.includes("-cash") || entry.id.includes("-ewt")) {
    return false;
  }
  return true;
}

export function sortPettyCashVoucherAccountingEntries(rows: PettyCashVoucherAccountingEntry[]): PettyCashVoucherAccountingEntry[] {
  const debits: PettyCashVoucherAccountingEntry[] = [];
  const credits: PettyCashVoucherAccountingEntry[] = [];

  for (const row of rows) {
    if (isPettyCashVoucherDebitEntry(row)) {
      debits.push(row);
    } else {
      credits.push(row);
    }
  }

  return [...debits, ...credits];
}

export function combinePettyCashVoucherCashAccountingEntries(rows: PettyCashVoucherAccountingEntry[]): PettyCashVoucherAccountingEntry[] {
  const cashRows = rows.filter((row) => row.accountTitle === PettyCashVoucherCashAccountTitle);
  const nonCashRows = rows.filter((row) => row.accountTitle !== PettyCashVoucherCashAccountTitle);

  if (cashRows.length === 0) {
    return rows;
  }

  if (cashRows.length === 1) {
    return [...nonCashRows, cashRows[0]];
  }

  const combinedCashRow: PettyCashVoucherAccountingEntry = {
    ...cashRows[0],
    id: "pcf-accounting-cash",
    credit: cashRows.reduce((total, row) => total + parseMoneyNumberInput(row.credit), 0).toFixed(2),
    particulars: "Disburse Petty Cash Fund",
  };
  return [...nonCashRows, combinedCashRow];
}

export function getPettyCashVoucherGeneratedLineParticulars(item: PettyCashVoucherItem, headerRemarks = ""): string {
  return item.particulars.trim() || headerRemarks.trim();
}

export function createPettyCashVoucherGeneratedTaxParticulars(
  item: PettyCashVoucherItem,
  headerRemarks = "",
  fallbackAccountTitle = "",
): string {
  const typeName = item.disbursementType || item.disbursementType || item.type || "";
  return getPettyCashVoucherGeneratedLineParticulars(item, headerRemarks) || typeName.trim() || fallbackAccountTitle.trim();
}

export function createPettyCashVoucherAccountingRows(
  items: PettyCashVoucherItem[],
  defaultAccountCode = PettyCashVoucherCashAccountCode,
  defaultAccountTitle = PettyCashVoucherCashAccountTitle,
  disbursementTypeOptions: AppAdvancedDropdownOption[] = [],
  vatDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
  ewtDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
  remarks = "",
  custodianCode = "",
  custodianName = "",
): PettyCashVoucherAccountingEntry[] {
  const cashAccountCode = defaultAccountCode || PettyCashVoucherCashAccountCode;
  const cashAccountTitle = defaultAccountTitle || PettyCashVoucherCashAccountTitle;

  const debitRows: PettyCashVoucherAccountingEntry[] = [];
  const creditRows: PettyCashVoucherAccountingEntry[] = [];

  items.forEach((item, index) => {
    const grossAmount = parseMoneyNumberInput(item.grossAmount || item.amount);
    const typeName = item.disbursementType || item.disbursementType || item.type || "";
    if (!typeName && grossAmount <= 0) {
      return;
    }

    const netAmount = parseMoneyNumberInput(item.netAmount) || grossAmount;
    const vatAmount = parseMoneyNumberInput(item.vatAmount);
    const atcAmount = parseMoneyNumberInput(item.atcAmount);
    const disburseAmount = parseMoneyNumberInput(item.disburseAmount) || Math.max(grossAmount - atcAmount, 0);

    const matchedOption = disbursementTypeOptions.find(
      (opt) =>
        opt.value?.toLowerCase() === typeName.toLowerCase() ||
        opt.name?.toLowerCase() === typeName.toLowerCase() ||
        opt.label?.toLowerCase() === typeName.toLowerCase(),
    );
    const disbursementAccountCode = item.accountCode || (matchedOption?.accountCode as string) || matchedOption?.label || "";
    const disbursementAccountTitle =
      item.accountTitle ||
      (matchedOption?.accountTitle as string) ||
      (matchedOption?.description as string) ||
      matchedOption?.name ||
      typeName;
    const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, item.vatType);
    const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, item.atcCode);

    const commonSupplierCode = item.supplierCode || "";
    const commonSupplierName = item.supplierName || "";
    const lineParticulars = getPettyCashVoucherGeneratedLineParticulars(item, remarks);
    const expenseParticulars = lineParticulars || typeName;
    const vatParticulars = createPettyCashVoucherGeneratedTaxParticulars(item, remarks, vatAccount.accountTitle);
    const ewtParticulars = createPettyCashVoucherGeneratedTaxParticulars(item, remarks, ewtAccount.accountTitle);
    const cashParticulars = lineParticulars || "Disburse Petty Cash Fund";

    // Debits
    debitRows.push({
      id: `${item.id || index}-expense`,
      sourceItemId: item.id,
      accountCode: disbursementAccountCode,
      accountTitle: disbursementAccountTitle,
      debit: (vatAmount > 0 ? netAmount : grossAmount).toFixed(2),
      credit: "0.00",
      partyCode: commonSupplierCode,
      partyName: commonSupplierName,
      particulars: expenseParticulars,
    });

    if (vatAmount > 0) {
      debitRows.push({
        id: `${item.id || index}-vat`,
        sourceItemId: item.id,
        accountCode: vatAccount.accountCode,
        accountTitle: vatAccount.accountTitle,
        debit: vatAmount.toFixed(2),
        credit: "0.00",
        partyCode: commonSupplierCode,
        partyName: commonSupplierName,
        particulars: vatParticulars,
      });
    }

    // Credits
    if (atcAmount > 0) {
      creditRows.push({
        id: `${item.id || index}-ewt`,
        sourceItemId: item.id,
        accountCode: ewtAccount.accountCode,
        accountTitle: ewtAccount.accountTitle,
        debit: "0.00",
        credit: atcAmount.toFixed(2),
        partyCode: commonSupplierCode,
        partyName: commonSupplierName,
        particulars: ewtParticulars,
      });
    }

    creditRows.push({
      id: `${item.id || index}-cash`,
      sourceItemId: item.id,
      accountCode: cashAccountCode,
      accountTitle: cashAccountTitle,
      debit: "0.00",
      credit: disburseAmount.toFixed(2),
      partyCode: custodianCode,
      partyName: custodianName,
      particulars: cashParticulars,
    });
  });

  const accountingRows = [...debitRows, ...creditRows];

  if (accountingRows.length === 0) {
    const firstItem = items[0];
    const defaultParticulars = firstItem ? getPettyCashVoucherGeneratedLineParticulars(firstItem, remarks) : remarks.trim();
    return [
      {
        id: "pcf-accounting-default-1",
        sourceItemId: firstItem?.id,
        accountCode: cashAccountCode,
        accountTitle: cashAccountTitle,
        debit: "0.00",
        credit: "0.00",
        partyCode: custodianCode,
        partyName: custodianName,
        particulars: defaultParticulars || "Disburse Petty Cash Fund",
      },
    ];
  }

  return accountingRows;
}

export function getPettyCashVoucherPartyResponsibilityCenter(
  party: PettyCashVoucherPartyResponsibilityCenterSource | null | undefined,
  centers: PettyCashVoucherResponsibilityCenterSource[] = [],
): Pick<PettyCashVoucherFormValues, "responsibilityCenter" | "responsibilityCenterCode"> {
  const defaultCenterId = String(
    party?.defaultResponsibilityCenterId ?? party?.responsibilityCenterCode ?? party?.responsibilityCenterId ?? "",
  ).trim();
  const defaultCenterName = String(
    party?.defaultResponsibilityCenterName ?? party?.responsibilityCenterName ?? party?.responsibilityCenter ?? "",
  ).trim();

  if (!defaultCenterId && !defaultCenterName) {
    return { responsibilityCenter: "", responsibilityCenterCode: "" };
  }

  const matchedCenter = centers.find((center) =>
    [center.id, center.centerId, center.code, center.value, center.label, center.name].some((value) =>
      isPettyCashVoucherResponsibilityCenterMatch(value, defaultCenterId, defaultCenterName),
    ),
  );

  return {
    responsibilityCenter: String(matchedCenter?.name ?? defaultCenterName),
    responsibilityCenterCode: String(matchedCenter?.code ?? matchedCenter?.label ?? matchedCenter?.value ?? defaultCenterId),
  };
}

export function getPettyCashVoucherSupplierAutoFill(
  supplier: AppAdvancedDropdownOption | PartyInformationRecord | undefined,
  currentItem: PettyCashVoucherItem | undefined,
  options: {
    responsibilityCenters?: PettyCashVoucherResponsibilityCenterSource[];
    vatOptions?: AppAdvancedDropdownOption[];
    ewtOptions?: AppAdvancedDropdownOption[];
    taxCodes?: AlphanumericTaxCode[];
  },
) {
  const taxCodes = options.taxCodes ?? [];
  const vatOptions = options.vatOptions ?? [];
  const ewtOptions = options.ewtOptions ?? [];
  const responsibilityCenters = options.responsibilityCenters ?? [];
  const partyRecord = supplier && isPartyInformationRecord(supplier) ? supplier : undefined;
  const supplierOption = supplier && isAppAdvancedDropdownOption(supplier) ? supplier : undefined;

  const supplierCode = String(partyRecord?.partyCodeNo ?? supplierOption?.label ?? supplierOption?.value ?? "");
  const supplierName = partyRecord
    ? partyRecord.partyName || partyRecord.tradeName || supplierCode
    : supplierOption?.name || supplierOption?.label || supplierCode;
  const taxDefaults: (AppAdvancedDropdownOption & PartyTaxDefaults) | undefined = supplier
    ? {
        name: partyRecord?.partyName ?? supplierOption?.name ?? supplierCode,
        value: partyRecord?.partyCodeNo ?? supplierOption?.value ?? supplierCode,
        vatType: partyRecord ? undefined : getOptionalString(supplierOption?.vatType),
        vatCode: partyRecord ? undefined : getOptionalString(supplierOption?.vatCode),
        ewtCode: partyRecord ? undefined : getOptionalString(supplierOption?.ewtCode),
        atcCode: partyRecord?.atcCode ?? (partyRecord ? undefined : getOptionalString(supplierOption?.atcCode)),
        defaultPurchaseInputVatTaxSourceKey:
          partyRecord?.defaultPurchaseInputVatTaxSourceKey ?? getOptionalString(supplierOption?.defaultPurchaseInputVatTaxSourceKey),
        defaultPurchaseEwtTaxSourceKey:
          partyRecord?.defaultPurchaseEwtTaxSourceKey ?? getOptionalString(supplierOption?.defaultPurchaseEwtTaxSourceKey),
      }
    : undefined;

  const currentAmount = currentItem?.amount ?? "";

  // Supplier selection owns these defaults. Do not carry a previous row's VAT/EWT
  // into a party that has no corresponding default configured.
  const vatType = resolvePartyDefaultVatType(taxDefaults, "", vatOptions, taxCodes);
  const defaultEwtCode = resolvePartyDefaultEwtCode(taxDefaults, "", ewtOptions, taxCodes);
  const atcCode = ewtOptions.find((option) => option.value === defaultEwtCode)?.value ?? "";
  const atcTreatment: AtcTreatment = atcCode ? "Inclusive" : "None";
  const vatTypeId = taxCodes.find(
    (taxCode) =>
      taxCode.taxCode === vatType &&
      taxCode.taxType.toUpperCase() === "INPUT VAT" &&
      isPettyCashVoucherTaxTransactionType(taxCode.transactionType),
  )?.id ?? "";
  const atcTaxId = taxCodes.find(
    (taxCode) =>
      (taxCode.officialAtcCode || taxCode.taxCode) === atcCode &&
      isPettyCashVoucherWithholdingTaxType(taxCode.taxType) &&
      isPettyCashVoucherTaxTransactionType(taxCode.transactionType),
  )?.id ?? "";
  const rc = getPettyCashVoucherPartyResponsibilityCenter(
    supplier as PettyCashVoucherPartyResponsibilityCenterSource,
    responsibilityCenters,
  );

  return {
    partyId: String(partyRecord?.id ?? supplierOption?.partyId ?? ""),
    supplierCode,
    supplierName,
    vatType,
    vatTypeId,
    atcCode,
    atcTreatment,
    atcTaxId,
    responsibilityCenterCode: supplier ? rc.responsibilityCenterCode || currentItem?.responsibilityCenterCode || "" : "",
    responsibilityCenterName: supplier ? rc.responsibilityCenter || currentItem?.responsibilityCenterName || "" : "",
    ...calculatePettyCashVoucherItemTaxFields(currentAmount, vatType, atcCode, taxCodes, atcTreatment),
  };
}

function isPartyInformationRecord(
  supplier: AppAdvancedDropdownOption | PartyInformationRecord | undefined,
): supplier is PartyInformationRecord {
  return supplier !== undefined && "partyCodeNo" in supplier;
}

function isAppAdvancedDropdownOption(
  supplier: AppAdvancedDropdownOption | PartyInformationRecord | undefined,
): supplier is AppAdvancedDropdownOption {
  return supplier !== undefined && "name" in supplier && "value" in supplier;
}

function getOptionalString(value: unknown) {
  return typeof value === "string" ? value : undefined;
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

export function calculatePettyCashVoucherTotals(items: PettyCashVoucherItem[]) {
  return items.reduce(
    (totals, item) => ({
      amount: totals.amount + parseMoneyNumberInput(item.amount),
      netAmount: totals.netAmount + parseMoneyNumberInput(item.netAmount),
      vatAmount: totals.vatAmount + parseMoneyNumberInput(item.vatAmount),
      atcAmount: totals.atcAmount + parseMoneyNumberInput(item.atcAmount),
      disburseAmount: totals.disburseAmount + parseMoneyNumberInput(item.disburseAmount),
      grossAmount: totals.grossAmount + parseMoneyNumberInput(item.grossAmount),
    }),
    { amount: 0, netAmount: 0, vatAmount: 0, atcAmount: 0, disburseAmount: 0, grossAmount: 0 },
  );
}

export function calculatePettyCashVoucherItemTaxFields(
  amountValue: string | number,
  vatType = "",
  atcCode = "",
  taxCodes: AlphanumericTaxCode[] = [],
  atcTreatment: AtcTreatment = "None",
): Pick<PettyCashVoucherItem, "netAmount" | "vatPercent" | "vatAmount" | "atcPercent" | "atcAmount" | "disburseAmount" | "grossAmount"> {
  const amount = roundPettyCashTaxAmount(parseMoneyNumberInput(amountValue));
  const vatPercent = getPettyCashVoucherVatPercent(vatType, taxCodes);
  const atcPercent = getEwtPercentFromCode(atcCode, taxCodes);
  const { grossAmount, atcAmount, payableAmount } = calculateAtcTreatmentAmounts(
    amount, atcPercent, vatPercent === 12 ? vatPercent : 0, atcTreatment,
  );
  const taxBaseAmount = vatPercent === 12 ? grossAmount / 1.12 : grossAmount;
  const vatAmount = roundPettyCashTaxAmount(vatPercent === 12 ? taxBaseAmount * 0.12 : (grossAmount * vatPercent) / 100);

  return {
    netAmount: formatPettyCashVoucherAmount(Math.max(grossAmount - vatAmount, 0)),
    vatPercent: vatPercent ? `${formatPettyCashVoucherAmount(vatPercent)}%` : "",
    vatAmount: formatPettyCashVoucherAmount(vatAmount),
    atcPercent: atcPercent ? `${formatPettyCashVoucherAmount(atcPercent)}%` : "",
    atcAmount: formatPettyCashVoucherAmount(atcAmount),
    disburseAmount: formatPettyCashVoucherAmount(payableAmount),
    grossAmount: formatPettyCashVoucherAmount(grossAmount),
  };
}

export function createPettyCashVoucherRecord(
  values: PettyCashVoucherFormValues,
  status: PettyCashVoucherStatus,
  existing?: PettyCashVoucherRecord,
): PettyCashVoucherRecord {
  const now = new Date().toISOString();
  const remarks = values.remarks.trim();
  const items = values.items.map((item) => ({
    ...item,
    particulars: getPettyCashVoucherParticularsWithRemarksFallback(item.particulars, remarks),
  }));
  const nextValues = {
    ...values,
    remarks,
    status,
    items,
    attachments: values.attachments.map((item) => ({ ...item })),
  };
  return {
    id: existing?.id ?? `pcf-${values.transactionNo.toLowerCase()}`,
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
    projectId: values.projectId,
    currency: values.currency,
    exchangeRate: values.exchangeRate,
    grossAmount: calculatePettyCashVoucherTotals(values.items).grossAmount,
    vatAmount: calculatePettyCashVoucherTotals(values.items).vatAmount,
    atcAmount: calculatePettyCashVoucherTotals(values.items).atcAmount,
    cashReleased: calculatePettyCashVoucherTotals(values.items).disburseAmount,
    amount: calculatePettyCashVoucherTotals(values.items).disburseAmount,
    disburseAmount: calculatePettyCashVoucherTotals(values.items).disburseAmount,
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

export function formatPettyCashVoucherAmount(value: number) {
  return formatMoneyNumberDisplayValue(value.toFixed(2));
}

export function getPettyCashVoucherParticularsWithRemarksFallback(particulars: string | null | undefined, remarks: string) {
  return particulars?.trim() || remarks.trim();
}

export function getPettyCashVoucherReportParticulars(values: PettyCashVoucherFormValues) {
  return values.items.find((item) => item.particulars.trim())?.particulars.trim() || values.remarks.trim() || "";
}

// Form field synchronization helpers
export function shouldPettyCashVoucherParticularsFollowRemarks(particulars: string, previousRemarks: string) {
  const normalizedParticulars = particulars.trim();
  const normalizedRemarks = previousRemarks.trim();
  return normalizedParticulars === "" || (normalizedRemarks !== "" && normalizedParticulars === normalizedRemarks);
}

function getPettyCashVoucherVatPercent(vatType: string, taxCodes: AlphanumericTaxCode[]) {
  const catalogRate = getVatPercentFromRate(getVatRateFromCode(vatType, taxCodes));
  if (catalogRate) return catalogRate;

  const normalized = vatType.toLowerCase();
  const match = normalized.match(/(\d+(?:\.\d+)?)/);
  if (match) return Number.parseFloat(match[1]);
  return 0;
}

function isPettyCashVoucherTaxTransactionType(transactionType: string | null | undefined) {
  const normalized = transactionType?.trim().toLowerCase() ?? "";
  return !normalized || normalized === "purchases" || normalized.includes("purchase") || normalized.includes("disbursement");
}

function isPettyCashVoucherWithholdingTaxType(taxType: string | null | undefined) {
  const normalized = taxType?.trim().toUpperCase() ?? "";
  return normalized === "EWT";
}

function roundPettyCashTaxAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isPettyCashVoucherResponsibilityCenterMatch(value: unknown, defaultCenterId: string, defaultCenterName: string) {
  const normalizedValue = String(value ?? "")
    .trim()
    .toLowerCase();

  return Boolean(
    normalizedValue &&
    ((defaultCenterId && normalizedValue === defaultCenterId.toLowerCase()) ||
      (defaultCenterName && normalizedValue === defaultCenterName.toLowerCase())),
  );
}

function normalizePettyCashVoucherItem(
  item: Partial<PettyCashVoucherItem>,
  taxCodes: AlphanumericTaxCode[] = [],
  remarks = "",
): PettyCashVoucherItem {
  const amount = item.amount ?? item.grossAmount ?? "";

  return {
    ...createBlankPettyCashVoucherItem(remarks),
    ...item,
    particulars: getPettyCashVoucherParticularsWithRemarksFallback(item.particulars, remarks),
    amount,
    ...calculatePettyCashVoucherItemTaxFields(amount, item.vatType ?? "", item.atcCode ?? "", taxCodes, item.atcTreatment),
  };
}

export {
  canApprovePettyCashVoucher,
  canDisapprovePettyCashVoucher,
  canReturnToDraftPettyCashVoucher,
  canUndoApprovalPettyCashVoucher,
  canUndoDisapprovalPettyCashVoucher,
  canCancelPettyCashVoucher,
  canDeleteDraftPettyCashVoucher,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";

export function getPettyCashVoucherStatusDialogCopy(
  actionOrStatus:
    | PettyCashVoucherStatus
    | "submitApproval"
    | "approve"
    | "disapprove"
    | "returnDraft"
    | "uncancel"
    | "undoApproval"
    | "undoDisapproval"
    | "cancel"
    | "deleteDraft",
  recordLabel: string,
  currentStatus?: PettyCashVoucherStatus,
) {
  if (actionOrStatus === "submitApproval") {
    return {
      confirmLabel: "Submit for Approval",
      cancelLabel: "Keep Draft",
      description: `This will submit ${recordLabel} for approval.`,
      iconTone: "save" as const,
      pendingLabel: "Submitting...",
      title: "Submit Petty Cash Voucher for Approval?",
      tone: "question" as const,
    };
  }

  if (actionOrStatus === "deleteDraft") {
    return {
      confirmLabel: "Delete Draft",
      cancelLabel: "Keep Draft",
      description: "This saved draft will be deleted and removed from the active draft list.",
      iconTone: "cancel" as const,
      pendingLabel: "Deleting Draft...",
      title: "Delete Petty Cash Voucher Draft?",
      tone: "danger" as const,
    };
  }

  if (actionOrStatus === "uncancel") {
    return {
      confirmLabel: "Uncancel",
      cancelLabel: "Keep Cancelled",
      description: `This will restore ${recordLabel} to Saved status.`,
      iconTone: "undo" as const,
      pendingLabel: "Uncancelling...",
      title: "Uncancel Petty Cash Voucher?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "returnDraft" ||
    (actionOrStatus === PettyCashVoucherStatuses.Draft && currentStatus !== PettyCashVoucherStatuses.Draft)
  ) {
    const cancelLabel = currentStatus ? `Keep ${currentStatus}` : "Keep Current Status";
    return {
      confirmLabel: "Return to Draft",
      cancelLabel,
      description: currentStatus === PettyCashVoucherStatuses.Saved
        ? "This saved transaction will return to Draft so you can edit it again."
        : "This transaction will be withdrawn from approval so you can edit and submit it again.",
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Petty Cash Voucher to Draft?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoApproval" ||
    (actionOrStatus === PettyCashVoucherStatuses.ForApproval && currentStatus === PettyCashVoucherStatuses.Saved)
  ) {
    return {
      confirmLabel: "Undo Approval",
      cancelLabel: "Cancel",
      description: `This will undo the approval of ${recordLabel} and return it to For Approval.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Approval...",
      title: "Undo Petty Cash Voucher Approval?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoDisapproval" ||
    (actionOrStatus === PettyCashVoucherStatuses.ForApproval && currentStatus === PettyCashVoucherStatuses.Disapproved)
  ) {
    return {
      confirmLabel: "Undo Disapproval",
      cancelLabel: "Cancel",
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval for another review.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Disapproval...",
      title: "Undo Petty Cash Voucher Disapproval?",
      tone: "question" as const,
    };
  }

  if (actionOrStatus === "approve" || actionOrStatus === PettyCashVoucherStatuses.Saved) {
    return {
      confirmLabel: "Approve",
      cancelLabel: "Cancel",
      description: `This will approve ${recordLabel}.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Petty Cash Voucher?",
      tone: "success" as const,
    };
  }

  if (actionOrStatus === "disapprove" || actionOrStatus === PettyCashVoucherStatuses.Disapproved) {
    return {
      confirmLabel: "Disapprove",
      cancelLabel: "Cancel",
      description: `This will mark ${recordLabel} as Disapproved.`,
      iconTone: "cancel" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Petty Cash Voucher?",
      tone: "danger" as const,
    };
  }

  return {
    confirmLabel: "Cancel Transaction",
    cancelLabel: "Keep Transaction",
    description: "This transaction will be marked Cancelled and removed from active processing.",
    iconTone: "cancel" as const,
    pendingLabel: "Cancelling...",
    title: "Cancel Petty Cash Voucher?",
    tone: "warning" as const,
  };
}

export function canEditPettyCashVoucher(status: PettyCashVoucherStatus) {
  return EditablePettyCashVoucherStatuses.includes(status);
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
