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
  vatInclusive: "False",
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
    vatInclusiveMode: "VAT Ex",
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

export function getSalesQuotationItemAmount(item: SalesQuotationItem) {
  return roundSalesQuotationMoney(roundSalesQuotationMoney(Number(item.quantity) || 0, 6) * roundSalesQuotationMoney(Number(item.itemPrice) || 0, 4), 4);
}

export function getSalesQuotationItemGrossOfVat(item: SalesQuotationItem) {
  return getSalesQuotationItemAmount(item);
}

export function getSalesQuotationItemDiscountAmount(item: SalesQuotationItem) {
  const grossAmount = getSalesQuotationItemGrossOfVat(item);
  const discountValueType = item.discountValueType ?? (Number(item.discountPercent) > 0 ? "Percentage" : "Fixed");
  if (discountValueType === "Fixed") {
    return roundSalesQuotationMoney(Math.min(Math.max(Number(item.discountAmount) || 0, 0), grossAmount), 4);
  }

  const discountPercent = Number(item.discountPercent);
  return roundSalesQuotationMoney((grossAmount * Math.min(Math.max(Number.isFinite(discountPercent) ? discountPercent : 0, 0), 100)) / 100, 4);
}

export function getSalesQuotationItemNetOfVatAmount(item: SalesQuotationItem) {
  const grossAfterDiscount = getSalesQuotationItemGrossOfVat(item) - getSalesQuotationItemDiscountAmount(item);
  const isVatInclusive = item.vatInclusive === "True";
  return Math.max(0, grossAfterDiscount - (isVatInclusive ? getSalesQuotationItemVatAmount(item) : 0));
}

export function getSalesQuotationItemVatAmount(item: SalesQuotationItem) {
  if (item.vatable !== "True") return 0;
  const grossAfterDiscount = Math.max(0, getSalesQuotationItemGrossOfVat(item) - getSalesQuotationItemDiscountAmount(item));
  const isVatInclusive = item.vatInclusive === "True";
  return roundSalesQuotationMoney(isVatInclusive ? grossAfterDiscount - grossAfterDiscount / 1.12 : grossAfterDiscount * 0.12);
}

export function getSalesQuotationItemGrossAmount(item: SalesQuotationItem) {
  return getSalesQuotationItemGrossOfVat(item) - getSalesQuotationItemDiscountAmount(item) + (item.vatInclusive === "True" ? 0 : getSalesQuotationItemVatAmount(item));
}

export function getSalesQuotationItemNetAmount(item: SalesQuotationItem) {
  const grossAfterDiscount = Math.max(0, getSalesQuotationItemGrossOfVat(item) - getSalesQuotationItemDiscountAmount(item));
  const isVatInclusive = item.vatInclusive === "True";
  const amountBeforeEwt = isVatInclusive ? grossAfterDiscount : grossAfterDiscount + getSalesQuotationItemVatAmount(item);
  return amountBeforeEwt - getSalesQuotationItemEwtAmount(item);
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
  };
}

export function formatSalesQuotationCurrency(amount: number) {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatSalesQuotationMoney(amount: number, currency: string) {
  const symbol = getSalesQuotationCurrencySymbol(currency);

  return `${symbol}${formatSalesQuotationCurrency(amount)}`;
}

function getSalesQuotationCurrencySymbol(currency: string) {
  const symbols: Record<string, string> = {
    EUR: "\u20ac",
    JPY: "\u00a5",
    PHP: "\u20b1",
    USD: "$",
  };

  if (symbols[currency]) {
    return symbols[currency];
  }

  switch (currency) {
    case "PHP":
      return "\u20b1";
    case "USD":
      return "$";
    case "JPY":
      return "\u00a5";
    case "EUR":
      return "\u20ac";
    default:
      return currency ? `${currency} ` : "";
  }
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
    vatInclusive: isSalesQuotationItemVatInclusive(item.taxTreatment) ? "True" : "False",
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
