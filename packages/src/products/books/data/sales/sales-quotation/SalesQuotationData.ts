import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import type {
  SalesQuotationFormValues,
  SalesQuotationItem,
  SalesQuotationRecord,
} from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";

const DefaultSalesQuotationPrintHeader = {
  companyAddress: "Abc, 123, Sample, Malamig, City Of Mandaluyong, Ncr, Second District",
  companyName: "Your Company Name Here",
  logoFileName: "",
  logoImageUrl: "",
  telephoneNo: "0967-237-4514",
  vatRegTin: "000-000-000-000",
};

export const emptySalesQuotationItem: SalesQuotationItem = {
  id: "draft-item",
  itemId: "",
  itemCode: "",
  barcode: "",
  itemName: "",
  itemCategory: "",
  quantity: 1,
  uom: "PC",
  itemPrice: 0,
  vatAmount: 0,
  ewtRate: 0,
  ewtAmount: 0,
  discountMaintenanceId: "",
  discountValueType: "Percentage",
  discountPercent: 0,
  discountAmount: 0,
  vatable: "False",
  // Sales flow default (2026-11-26): VAT Inc. The user can still change it per line or with the SQ header VAT mode.
  vatInclusive: "True",
  vatType: "",
  responsibilityCenter: "",
};

export function createSalesQuotationFormValues(record?: SalesQuotationRecord): SalesQuotationFormValues {
  if (record) {
    return {
      companyAddress: record.companyAddress ?? DefaultSalesQuotationPrintHeader.companyAddress,
      companyName: record.companyName ?? DefaultSalesQuotationPrintHeader.companyName,
      logoFileName: record.logoFileName ?? DefaultSalesQuotationPrintHeader.logoFileName,
      logoImageUrl: record.logoImageUrl ?? DefaultSalesQuotationPrintHeader.logoImageUrl,
      telephoneNo: record.telephoneNo ?? DefaultSalesQuotationPrintHeader.telephoneNo,
      vatRegTin: record.vatRegTin ?? DefaultSalesQuotationPrintHeader.vatRegTin,
      partyCode: record.partyCode,
      partyName: record.partyName,
      transNo: record.transNo,
      prDate: record.prDate,
      status: record.status,
      vatInclusiveMode: getRecordVatMode(record),
      currency: record.currency,
      exchangeRate: record.exchangeRate,
      bomNo: record.bomNo,
      projectCode: record.projectCode,
      projectName: record.projectName,
      partyAddress: record.partyAddress,
      remarks: record.remarks,
      forDepartment: record.forDepartment,
      preparedBy: record.preparedBy,
      preparedByLabel: record.preparedByLabel ?? "Prepared by",
      preparedBySignatureFileName: record.preparedBySignatureFileName ?? "",
      preparedBySignatureImageUrl: record.preparedBySignatureImageUrl ?? "",
      approvedBy: record.approvedBy,
      approvedByLabel: record.approvedByLabel ?? "Approved by",
      approvedBySignatureFileName: record.approvedBySignatureFileName ?? "",
      approvedBySignatureImageUrl: record.approvedBySignatureImageUrl ?? "",
      attachments: record.attachments ?? [],
      accountingEntries: record.accountingEntries,
      items: normalizeSalesQuotationRecord(record).items,
    };
  }

  return {
    ...DefaultSalesQuotationPrintHeader,
    partyCode: "",
    partyName: "",
    transNo: "",
    prDate: new Date().toISOString().slice(0, 10),
    status: "Open",
    // Sales flow default (2026-11-26): new SQ / SO start as VAT Inc; the user can switch to VAT Ex.
    vatInclusiveMode: "VAT Inc",
    currency: "PHP",
    exchangeRate: 1,
    bomNo: "",
    projectCode: "",
    projectName: "",
    partyAddress: "",
    remarks: "",
    forDepartment: "",
    preparedBy: "",
    preparedByLabel: "Prepared by",
    preparedBySignatureFileName: "",
    preparedBySignatureImageUrl: "",
    approvedBy: "",
    approvedByLabel: "Approved by",
    approvedBySignatureFileName: "",
    approvedBySignatureImageUrl: "",
    attachments: [],
    items: [{ ...emptySalesQuotationItem, id: createSalesQuotationId("item") }],
  };
}

export function createSalesQuotationRecord(values: SalesQuotationFormValues, id = createSalesQuotationId("pr")): SalesQuotationRecord {
  return {
    id,
    ...values,
    vatRegTin: FormatTinNumber(values.vatRegTin),
    items: values.items.map((item) =>
      recalculateSalesQuotationItem({
        ...item,
        id: item.id || createSalesQuotationId("item"),
      }),
    ),
  };
}

export function getSalesQuotationTotal(record: Pick<SalesQuotationRecord, "items">) {
  return getSalesQuotationTotals(record).netAmount;
}

// Every line amount is rounded to whole centavos at each step, so the shown
// DISCT AMT - LESS DISCR = NET AMT (VAT-exclusive), NET AMT + VAT = TOTAL AMT,
// and the grid column sums equal the summary totals.

/** DISCT AMT for a line: quantity x price, in centavos. */
export function getSalesQuotationItemAmount(item: SalesQuotationItem) {
  return roundSalesQuotationMoney((Number(item.quantity) || 0) * (Number(item.itemPrice) || 0));
}

export function getSalesQuotationItemGrossOfVat(item: SalesQuotationItem) {
  return getSalesQuotationItemAmount(item);
}

/** LESS DISCR for a line, deducted once from DISCT AMT. */
export function getSalesQuotationItemDiscountAmount(item: SalesQuotationItem) {
  const grossAmount = getSalesQuotationItemGrossOfVat(item);
  const discountValueType = item.discountValueType ?? (Number(item.discountPercent) > 0 ? "Percentage" : "Fixed");
  if (discountValueType === "Fixed") {
    return roundSalesQuotationMoney(Math.min(Math.max(Number(item.discountAmount) || 0, 0), grossAmount));
  }

  const discountPercent = Number(item.discountPercent);
  return roundSalesQuotationMoney((grossAmount * Math.min(Math.max(Number.isFinite(discountPercent) ? discountPercent : 0, 0), 100)) / 100);
}

function getSalesQuotationItemAmountAfterDiscount(item: SalesQuotationItem) {
  return Math.max(0, roundSalesQuotationMoney(getSalesQuotationItemGrossOfVat(item) - getSalesQuotationItemDiscountAmount(item)));
}

/** NET AMT for a line: after discount, without VAT. */
export function getSalesQuotationItemNetOfVatAmount(item: SalesQuotationItem) {
  const amountAfterDiscount = getSalesQuotationItemAmountAfterDiscount(item);
  return item.vatInclusive === "True" ? roundSalesQuotationMoney(amountAfterDiscount - getSalesQuotationItemVatAmount(item)) : amountAfterDiscount;
}

export function getSalesQuotationItemVatAmount(item: SalesQuotationItem) {
  if (item.vatable !== "True") return 0;
  const amountAfterDiscount = getSalesQuotationItemAmountAfterDiscount(item);
  return roundSalesQuotationMoney(item.vatInclusive === "True" ? amountAfterDiscount - amountAfterDiscount / 1.12 : amountAfterDiscount * 0.12);
}

/** TOTAL AMT for a line: NET AMT + VAT. */
export function getSalesQuotationItemGrossAmount(item: SalesQuotationItem) {
  return roundSalesQuotationMoney(getSalesQuotationItemNetOfVatAmount(item) + getSalesQuotationItemVatAmount(item));
}

export function getSalesQuotationItemNetAmount(item: SalesQuotationItem) {
  return roundSalesQuotationMoney(getSalesQuotationItemGrossAmount(item) - getSalesQuotationItemEwtAmount(item));
}

export function getSalesQuotationItemEwtAmount(item: SalesQuotationItem) {
  const ewtRate = Math.max(Number(item.ewtRate) || 0, 0);
  return roundSalesQuotationMoney(getSalesQuotationItemNetOfVatAmount(item) * (ewtRate / 100));
}

export function recalculateSalesQuotationItem(item: SalesQuotationItem): SalesQuotationItem {
  const discountValueType = item.discountValueType ?? "Percentage";
  const discountPercent = discountValueType === "Percentage" ? Math.min(Math.max(Number(item.discountPercent) || 0, 0), 100) : 0;
  const normalized = { ...item, discountValueType, discountPercent };
  return {
    ...normalized,
    discountAmount: getSalesQuotationItemDiscountAmount(normalized),
    vatAmount: getSalesQuotationItemVatAmount(normalized),
    ewtRate: Math.max(Number(item.ewtRate) || 0, 0),
    ewtAmount: getSalesQuotationItemEwtAmount({ ...normalized, ewtRate: Math.max(Number(item.ewtRate) || 0, 0) }),
    itemPrice: Number(item.itemPrice) || 0,
    quantity: Number(item.quantity) || 0,
  };
}

export function getSalesQuotationTotals(record: Pick<SalesQuotationRecord, "items">) {
  const totals = record.items.reduce(
    (totals, item) => ({
      grossAmount: totals.grossAmount + getSalesQuotationItemGrossOfVat(item),
      vatAmount: totals.vatAmount + getSalesQuotationItemVatAmount(item),
      ewtAmount: totals.ewtAmount + getSalesQuotationItemEwtAmount(item),
      discountAmount: totals.discountAmount + getSalesQuotationItemDiscountAmount(item),
      netOfVatAmount: totals.netOfVatAmount + getSalesQuotationItemNetOfVatAmount(item),
      netAmount: totals.netAmount + getSalesQuotationItemNetAmount(item),
    }),
    {
      grossAmount: 0,
      vatAmount: 0,
      ewtAmount: 0,
      discountAmount: 0,
      netOfVatAmount: 0,
      netAmount: 0,
    },
  );

  return {
    grossAmount: roundSalesQuotationMoney(totals.grossAmount),
    vatAmount: roundSalesQuotationMoney(totals.vatAmount),
    ewtAmount: roundSalesQuotationMoney(totals.ewtAmount),
    discountAmount: roundSalesQuotationMoney(totals.discountAmount),
    netOfVatAmount: roundSalesQuotationMoney(totals.netOfVatAmount),
    netAmount: roundSalesQuotationMoney(totals.netAmount),
    /** TOTAL AMT on the SQ summary: NET AMT (after discount, ex-VAT) + VAT. Discount is deducted once, EWT is not deducted. */
    totalAmount: roundSalesQuotationMoney(totals.netOfVatAmount + totals.vatAmount),
  };
}

export function formatSalesQuotationCurrency(amount: number) {
  const formatted = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `(${formatted})` : formatted;
}

export function formatSalesQuotationMoney(amount: number, _currency: string) {
  return formatSalesQuotationCurrency(amount);
}

export function formatSalesQuotationDate(value: string) {
  if (!value) {
    return "";
  }

  const [year, month, day] = value.split("-");

  if (!year || !month || !day) {
    return value;
  }

  return `${month}/${day}/${year}`;
}

export function normalizeSalesQuotationRecord(record: SalesQuotationRecord): SalesQuotationRecord {
  return {
    ...record,
    items: record.items.map((item) => {
      const legacyItem = item as SalesQuotationItem & {
        description?: string;
      };
      const legacyDiscount = Number(legacyItem.discountAmount) || 0;
      const discountValueType =
        legacyItem.discountValueType === "Fixed" || legacyItem.discountValueType === "Percentage"
          ? legacyItem.discountValueType
          : Number(legacyItem.discountPercent) > 0
            ? "Percentage"
            : legacyDiscount > 0
              ? "Fixed"
              : "Percentage";
      const normalizedItem: SalesQuotationItem = {
        ...emptySalesQuotationItem,
        ...legacyItem,
        itemName: legacyItem.itemName ?? legacyItem.description ?? "",
        itemCategory: legacyItem.itemCategory ?? "",
        ewtAmount: Number(legacyItem.ewtAmount) || 0,
        discountAmount: Number(legacyItem.discountAmount) || 0,
        discountMaintenanceId: legacyItem.discountMaintenanceId ?? "",
        discountValueType,
        discountPercent: Number.isFinite(Number(legacyItem.discountPercent)) ? Number(legacyItem.discountPercent) : 0,
        vatable: legacyItem.vatable === "True" ? "True" : "False",
        vatInclusive: legacyItem.vatInclusive === "True" ? "True" : "False",
        vatType: legacyItem.vatType ?? "",
      };

      const legacyEwtRate = Number(legacyItem.ewtRate);
      const ewtRate = Number.isFinite(legacyEwtRate)
        ? Math.max(legacyEwtRate, 0)
        : getSalesQuotationItemNetOfVatAmount(normalizedItem) > 0
          ? (normalizedItem.ewtAmount * 100) / getSalesQuotationItemNetOfVatAmount(normalizedItem)
          : 0;

      return recalculateSalesQuotationItem({ ...normalizedItem, ewtRate });
    }),
    vatInclusiveMode: getRecordVatMode(record),
    attachments: record.attachments ?? [],
  };
}

function getRecordVatMode(record: SalesQuotationRecord) {
  if (record.vatInclusiveMode === "VAT Inc" || record.vatInclusiveMode === "VAT Ex") {
    return record.vatInclusiveMode;
  }
  return record.items.some((item) => item.vatable === "True" && item.vatInclusive === "True") ? "VAT Inc" : "VAT Ex";
}

function roundSalesQuotationMoney(amount: number, decimalPlaces = 2) {
  return Math.round((amount + Number.EPSILON) * 10 ** decimalPlaces) / 10 ** decimalPlaces;
}

export function createSalesQuotationId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getSalesQuotationItemUpdates(item: ItemRecord): Partial<SalesQuotationItem> {
  return {
    itemId: item.id,
    itemCode: item.code,
    barcode: item.barcode,
    itemName: item.name,
    itemCategory: item.category,
    uom: item.uom || "PC",
    itemPrice: item.sellingPrice,
    vatable: isSalesQuotationItemVatable(item.taxTreatment) ? "True" : "False",
    // Keep the line VAT Inc (default True) unless the item VAT type itself says Inclusive.
    ...(isSalesQuotationItemVatInclusive(item.taxTreatment) ? { vatInclusive: "True" as const } : {}),
    responsibilityCenter: item.responsibilityCenter,
  };
}

function isSalesQuotationItemVatable(taxTreatment: string) {
  const normalized = taxTreatment.trim().toLowerCase();
  if (!normalized) return false;
  return !normalized.includes("non-vat") && !normalized.includes("exempt") && !normalized.includes("zero rated") && !normalized.includes("zero-rated");
}

function isSalesQuotationItemVatInclusive(taxTreatment: string) {
  return taxTreatment.trim().toLowerCase().includes("inclusive");
}
