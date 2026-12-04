import { RevolvingFundStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type {
  RevolvingFundAccountingEntry,
  RevolvingFundFormValues,
  RevolvingFundItem,
  RevolvingFundPartyResponsibilityCenterSource,
  RevolvingFundRecord,
  RevolvingFundResponsibilityCenterSource,
  RevolvingFundStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { calculateAtcTreatmentAmounts, findUniquePurchaseInputVatTaxId, getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import { resolvePartyDefaultEwtCode, resolvePartyDefaultVatType } from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import type { PartyTaxDefaults } from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AiAssistantPettyCashFundPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export const RevolvingFundCashAccountCode = "1010101001";
export const RevolvingFundCashAccountTitle = "Cash";

export function createBlankRevolvingFundItem(particulars = ""): RevolvingFundItem {
  return {
    id: `pcf-item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    disbursementType: "",
    accountCode: "",
    accountTitle: "",
    date: todayDateValue(),
    supplierCode: "",
    supplierName: "",
    particulars: particulars.trim(),
    amount: "",
    netAmount: "",
    vatPercent: "",
    vatAmount: "",
    vatTypeId: "",
    ewtCode: "",
    atcTreatment: "None",
    ewtTaxId: "",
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

export function clearRevolvingFundItems(
  items: RevolvingFundItem[],
  action: ModuleDataEntryClearAction,
  defaultParticulars = "",
) {
  const nextItems = action === "all"
    ? []
    : items.filter((item) => {
        const hasData = hasRevolvingFundItemData(item, defaultParticulars);
        if (action === "with-data") return !hasData;
        if (action === "incomplete") return isRevolvingFundItemComplete(item);
        return hasData;
      });

  return nextItems.length > 0 ? nextItems : [createBlankRevolvingFundItem(defaultParticulars)];
}

function hasRevolvingFundItemData(item: RevolvingFundItem, defaultParticulars: string) {
  return [
    item.disbursementType,
    item.accountCode,
    item.accountTitle,
    item.date !== todayDateValue() ? item.date : "",
    item.supplierCode,
    item.supplierName,
    item.particulars?.trim() === defaultParticulars.trim() ? "" : item.particulars,
    item.amount,
    item.netAmount,
    item.vatPercent,
    item.vatAmount,
    item.ewtCode,
    item.ewtPercent,
    item.ewtAmount,
    item.disburseAmount,
    item.type,
    item.vatType,
    item.grossAmount,
    item.responsibilityCenterCode,
    item.responsibilityCenterName,
  ].some((value) => Boolean(value?.trim()));
}

function isRevolvingFundItemComplete(item: RevolvingFundItem) {
  return Boolean(item.disbursementType.trim() && item.supplierName.trim() && (parseAmount(item.amount) ?? 0) > 0);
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
      accountCode: record.formValues.accountCode || record.accountCode || RevolvingFundCashAccountCode,
      accountTitle: record.formValues.accountTitle || record.accountTitle || RevolvingFundCashAccountTitle,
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
      fundId: record.fundId ?? "",
      fundCode: record.fundCode ?? "",
      fundName: record.fundName ?? "",
      custodianName: record.custodianName ?? "",
      status: record.status,
      partyCode: record.partyCode,
      partyName: record.partyName,
      responsibilityCenter: record.responsibilityCenter ?? "",
      responsibilityCenterCode: record.responsibilityCenterCode ?? "",
      currency: record.currency ?? baseCurrencyCode,
      exchangeRate: record.exchangeRate ?? "1.00",
      accountCode: record.accountCode || RevolvingFundCashAccountCode,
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
    fundId: "",
    fundCode: "",
    fundName: "",
    custodianName: "",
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

export function isRevolvingFundDebitEntry(entry: RevolvingFundAccountingEntry): boolean {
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

export function sortRevolvingFundAccountingEntries(
  rows: RevolvingFundAccountingEntry[],
): RevolvingFundAccountingEntry[] {
  const debits: RevolvingFundAccountingEntry[] = [];
  const credits: RevolvingFundAccountingEntry[] = [];

  for (const row of rows) {
    if (isRevolvingFundDebitEntry(row)) {
      debits.push(row);
    } else {
      credits.push(row);
    }
  }

  return [...debits, ...credits];
}

export function isRevolvingFundCashEntry(row: RevolvingFundAccountingEntry): boolean {
  const normalizedTitle = row.accountTitle.trim().toLowerCase();
  return (
    row.accountCode === RevolvingFundCashAccountCode ||
    normalizedTitle === RevolvingFundCashAccountTitle.toLowerCase() ||
    normalizedTitle === "cash on hand"
  );
}

export function combineRevolvingFundCashAccountingEntries(
  rows: RevolvingFundAccountingEntry[],
): RevolvingFundAccountingEntry[] {
  const cashRows = rows.filter(isRevolvingFundCashEntry);
  const nonCashRows = rows.filter((row) => !isRevolvingFundCashEntry(row));

  if (cashRows.length === 0) {
    return rows;
  }

  if (cashRows.length === 1) {
    return [...nonCashRows, cashRows[0]];
  }

  const combinedCashRow: RevolvingFundAccountingEntry = {
    ...cashRows[0],
    id: "pcf-accounting-cash",
    credit: cashRows.reduce((total, row) => total + parseMoneyNumberInput(row.credit), 0).toFixed(2),
    particulars: "Disburse Revolving Fund",
  };
  return [...nonCashRows, combinedCashRow];
}

export function getRevolvingFundGeneratedLineParticulars(
  item: RevolvingFundItem,
  headerRemarks = "",
): string {
  return item.particulars.trim() || headerRemarks.trim();
}

export function createRevolvingFundGeneratedTaxParticulars(
  item: RevolvingFundItem,
  headerRemarks = "",
  fallbackAccountTitle = "",
): string {
  const typeName = item.disbursementType || item.disbursementType || item.type || "";
  return (
    getRevolvingFundGeneratedLineParticulars(item, headerRemarks) ||
    typeName.trim() ||
    fallbackAccountTitle.trim()
  );
}

export function createRevolvingFundAccountingRows(
  items: RevolvingFundItem[],
  defaultAccountCode = RevolvingFundCashAccountCode,
  defaultAccountTitle = RevolvingFundCashAccountTitle,
  disbursementTypeOptions: AppAdvancedDropdownOption[] = [],
  vatDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
  ewtDefaultAccountOptions: AppAdvancedDropdownOption[] = [],
  remarks = "",
  custodianCode = "",
  custodianName = "",
): RevolvingFundAccountingEntry[] {
  const cashAccountCode = defaultAccountCode || RevolvingFundCashAccountCode;
  const cashAccountTitle = defaultAccountTitle || RevolvingFundCashAccountTitle;

  const debitRows: RevolvingFundAccountingEntry[] = [];
  const creditRows: RevolvingFundAccountingEntry[] = [];
  // One fund credit for the whole voucher, as the release journal posts it.
  let fundCredit = 0;
  let hasFundCredit = false;

  items.forEach((item, index) => {
    const grossAmount = parseMoneyNumberInput(item.grossAmount || item.amount);
    const typeName = item.disbursementType || item.disbursementType || item.type || "";
    if (!typeName && grossAmount <= 0) {
      return;
    }

    const netAmount = parseMoneyNumberInput(item.netAmount) || grossAmount;
    const vatAmount = parseMoneyNumberInput(item.vatAmount);
    const ewtAmount = parseMoneyNumberInput(item.ewtAmount);
    const disburseAmount = parseMoneyNumberInput(item.disburseAmount) || Math.max(grossAmount - ewtAmount, 0);

    const matchedOption = disbursementTypeOptions.find(
      (opt) =>
        opt.value?.toLowerCase() === typeName.toLowerCase() ||
        opt.name?.toLowerCase() === typeName.toLowerCase() ||
        opt.label?.toLowerCase() === typeName.toLowerCase(),
    );
    const disbursementAccountCode =
      item.accountCode ||
      (matchedOption?.accountCode as string) ||
      matchedOption?.label ||
      "";
    const disbursementAccountTitle =
      item.accountTitle ||
      (matchedOption?.accountTitle as string) ||
      (matchedOption?.description as string) ||
      matchedOption?.name ||
      typeName;
    const vatAccount = getTaxDefaultAccount(vatDefaultAccountOptions, item.vatType);
    const ewtAccount = getTaxDefaultAccount(ewtDefaultAccountOptions, item.ewtCode);

    const commonSupplierCode = item.supplierCode || "";
    const commonSupplierName = item.supplierName || "";
    const lineParticulars = getRevolvingFundGeneratedLineParticulars(item, remarks);
    const expenseParticulars = lineParticulars || typeName;
    const vatParticulars = createRevolvingFundGeneratedTaxParticulars(item, remarks, vatAccount.accountTitle);
    const ewtParticulars = createRevolvingFundGeneratedTaxParticulars(item, remarks, ewtAccount.accountTitle);

    // Debits
    debitRows.push({
      id: `${item.id || index}-expense`,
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
    if (ewtAmount > 0) {
      creditRows.push({
        id: `${item.id || index}-ewt`,
        accountCode: ewtAccount.accountCode,
        accountTitle: ewtAccount.accountTitle,
        debit: "0.00",
        credit: ewtAmount.toFixed(2),
        partyCode: commonSupplierCode,
        partyName: commonSupplierName,
        particulars: ewtParticulars,
      });
    }

    fundCredit += disburseAmount;
    hasFundCredit = true;
  });

  if (hasFundCredit) {
    creditRows.push({
      id: "fund-accounting-cash",
      accountCode: cashAccountCode,
      accountTitle: cashAccountTitle,
      debit: "0.00",
      credit: fundCredit.toFixed(2),
      partyCode: custodianCode,
      partyName: custodianName,
      particulars: remarks.trim() || "Disburse Revolving Fund",
    });
  }

  const accountingRows = [...debitRows, ...creditRows];

  if (accountingRows.length === 0) {
    const firstItem = items[0];
    const defaultParticulars = firstItem ? getRevolvingFundGeneratedLineParticulars(firstItem, remarks) : remarks.trim();
    return [
      {
        id: "pcf-accounting-default-1",
        accountCode: cashAccountCode,
        accountTitle: cashAccountTitle,
        debit: "0.00",
        credit: "0.00",
        partyCode: custodianCode || firstItem?.supplierCode || "",
        partyName: custodianName || firstItem?.supplierName || "",
        particulars: defaultParticulars || "Disburse Revolving Fund",
      },
    ];
  }

  return accountingRows;
}

export function getRevolvingFundPartyResponsibilityCenter(
  party: RevolvingFundPartyResponsibilityCenterSource | null | undefined,
  centers: RevolvingFundResponsibilityCenterSource[] = [],
): Pick<RevolvingFundFormValues, "responsibilityCenter" | "responsibilityCenterCode"> {
  const defaultCenterId = String(
    party?.defaultResponsibilityCenterId ??
      party?.responsibilityCenterCode ??
      party?.responsibilityCenterId ??
      "",
  ).trim();
  const defaultCenterName = String(
    party?.defaultResponsibilityCenterName ??
      party?.responsibilityCenterName ??
      party?.responsibilityCenter ??
      "",
  ).trim();

  if (!defaultCenterId && !defaultCenterName) {
    return { responsibilityCenter: "", responsibilityCenterCode: "" };
  }

  const matchedCenter = centers.find((center) =>
    [center.id, center.centerId, center.code, center.value, center.label, center.name].some((value) =>
      isRevolvingFundResponsibilityCenterMatch(value, defaultCenterId, defaultCenterName),
    ),
  );

  return {
    responsibilityCenter: String(matchedCenter?.name ?? defaultCenterName),
    responsibilityCenterCode: String(matchedCenter?.code ?? matchedCenter?.label ?? matchedCenter?.value ?? defaultCenterId),
  };
}

export function getRevolvingFundSupplierAutoFill(
  supplier: AppAdvancedDropdownOption | PartyInformationRecord | undefined,
  currentItem: RevolvingFundItem | undefined,
  options: {
    responsibilityCenters?: RevolvingFundResponsibilityCenterSource[];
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

  const supplierCode = String(
    partyRecord?.partyCodeNo ??
      supplierOption?.label ??
      supplierOption?.value ??
      "",
  );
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
  const ewtCode = resolvePartyDefaultEwtCode(taxDefaults, "", ewtOptions, taxCodes);
  const vatTypeId = taxCodes.find((tax) => tax.sourceKey === taxDefaults?.defaultPurchaseInputVatTaxSourceKey && tax.taxType === "INPUT VAT")?.id
    ?? findUniquePurchaseInputVatTaxId(taxCodes, vatType) ?? "";
  const ewtTaxId = taxCodes.find((tax) => tax.sourceKey === taxDefaults?.defaultPurchaseEwtTaxSourceKey && ["EWT", "CWT", "FWT", "WVAT"].includes(tax.taxType))?.id ?? "";
  const rc = getRevolvingFundPartyResponsibilityCenter(
    supplier as RevolvingFundPartyResponsibilityCenterSource,
    responsibilityCenters,
  );

  return {
    partyId: String(partyRecord?.id ?? supplierOption?.partyId ?? ""),
    supplierCode,
    supplierName,
    vatType,
    vatTypeId,
    ewtCode,
    ewtTaxId,
    responsibilityCenterCode: supplier
      ? rc.responsibilityCenterCode || currentItem?.responsibilityCenterCode || ""
      : "",
    responsibilityCenterName: supplier
      ? rc.responsibilityCenter || currentItem?.responsibilityCenterName || ""
      : "",
    atcTreatment: (ewtCode ? "Inclusive" : "None") as AtcTreatment,
    ...calculateRevolvingFundItemTaxFields(currentAmount, vatType, ewtCode, taxCodes, ewtCode ? "Inclusive" : "None"),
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
  atcTreatment: AtcTreatment = "None",
): Pick<RevolvingFundItem, "netAmount" | "vatPercent" | "vatAmount" | "ewtPercent" | "ewtAmount" | "disburseAmount" | "grossAmount"> {
  const amount = roundRevolvingFundTaxAmount(parseMoneyNumberInput(amountValue));
  const vatPercent = getRevolvingFundVatPercent(vatType, taxCodes);
  const ewtPercent = getEwtPercentFromCode(ewtCode, taxCodes);
  const { grossAmount, atcAmount, payableAmount } = calculateAtcTreatmentAmounts(amount, ewtPercent, vatPercent === 12 ? vatPercent : 0, atcTreatment);
  const taxBaseAmount = vatPercent === 12 ? grossAmount / 1.12 : grossAmount;
  const vatAmount = roundRevolvingFundTaxAmount(vatPercent === 12 ? taxBaseAmount * 0.12 : (grossAmount * vatPercent) / 100);

  return {
    netAmount: formatRevolvingFundAmount(Math.max(grossAmount - vatAmount, 0)),
    vatPercent: vatPercent ? `${formatRevolvingFundAmount(vatPercent)}%` : "",
    vatAmount: formatRevolvingFundAmount(vatAmount),
    ewtPercent: ewtPercent ? `${formatRevolvingFundAmount(ewtPercent)}%` : "",
    ewtAmount: formatRevolvingFundAmount(atcAmount),
    disburseAmount: formatRevolvingFundAmount(payableAmount),
    grossAmount: formatRevolvingFundAmount(grossAmount),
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
    currency: values.currency,
    exchangeRate: values.exchangeRate,
    grossAmount: calculateRevolvingFundTotals(values.items).grossAmount,
    vatAmount: calculateRevolvingFundTotals(values.items).vatAmount,
    ewtAmount: calculateRevolvingFundTotals(values.items).ewtAmount,
    cashReleased: calculateRevolvingFundTotals(values.items).disburseAmount,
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

export function getRevolvingFundUncancelStatus(action: string): RevolvingFundStatus {
  if (action === "uncancelForApproval") return RevolvingFundStatuses.ForApproval;
  if (action === "uncancelSaved") return RevolvingFundStatuses.Approved;
  if (action === "uncancelDisapproved") return RevolvingFundStatuses.Disapproved;
  return RevolvingFundStatuses.Draft;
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

function isRevolvingFundResponsibilityCenterMatch(value: unknown, defaultCenterId: string, defaultCenterName: string) {
  const normalizedValue = String(value ?? "")
    .trim()
    .toLowerCase();

  return Boolean(
    normalizedValue &&
      ((defaultCenterId && normalizedValue === defaultCenterId.toLowerCase()) ||
        (defaultCenterName && normalizedValue === defaultCenterName.toLowerCase())),
  );
}

function normalizeRevolvingFundItem(
  item: Partial<RevolvingFundItem>,
  taxCodes: AlphanumericTaxCode[] = [],
  remarks = "",
): RevolvingFundItem {
  const amount = item.amount ?? item.grossAmount ?? "";
  const atcTreatment = item.atcTreatment ?? (item.ewtCode ? "Inclusive" : "None");

  return {
    ...createBlankRevolvingFundItem(remarks),
    ...item,
    particulars: getRevolvingFundParticularsWithRemarksFallback(item.particulars, remarks),
    amount,
    atcTreatment,
    ...calculateRevolvingFundItemTaxFields(amount, item.vatType ?? "", item.ewtCode ?? "", taxCodes, atcTreatment),
  };
}

/**
 * AI assistant prefill for a new RF: the fund chosen in the chat (same fields as the Fund Name dropdown), and the first
 * item gets the purpose as particulars and the amount with its tax fields.
 */
export function applyRevolvingFundTransactionPrefill<T extends { items?: Array<Record<string, unknown>> }>(
  values: T,
  prefill: { fund?: AiAssistantPettyCashFundPrefill },
  { purpose, amount }: { purpose?: string; amount?: string },
): T {
  const fund = prefill.fund;
  // shortcut: the fund's currency is not applied (same as the PCV prefill); a non-base-currency fund needs the currency set in the form.
  const withFund = fund
    ? {
        ...values,
        fundId: fund.id,
        fundCode: fund.code,
        fundName: fund.name,
        custodianName: fund.custodianName,
        responsibilityCenter: fund.responsibilityCenterName,
        responsibilityCenterCode: fund.responsibilityCenterCode,
        ...(fund.project ? { projectId: fund.project.id, projectCode: fund.project.code, projectName: fund.project.name } : {}),
      }
    : values;
  if (!withFund.items?.length) return withFund;
  const item = withFund.items[0];
  return { ...withFund, items: [{ ...item, ...(purpose ? { particulars: purpose } : {}),
    ...(amount ? { amount, ...calculateRevolvingFundItemTaxFields(amount) } : {}) }, ...withFund.items.slice(1)] } as T;
}

/** Release Cash needs Revolving Fund update access (backend RF UPDATE). Admin and Super Admin are checked by the caller. */
export function hasRevolvingFundReleaseAccess(permissions: unknown[] | undefined) {
  return (permissions ?? []).some((permission) => {
    if (typeof permission === "string") return permission === "RF:update";
    if (!permission || typeof permission !== "object") return false;
    const record = permission as { action?: unknown; code?: unknown; permissionCode?: unknown };
    return (record.code ?? record.permissionCode) === "RF" && record.action === "update";
  });
}
