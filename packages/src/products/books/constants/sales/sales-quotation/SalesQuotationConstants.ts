import type { SalesQuotationStatus } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";

export const SalesQuotationHref = getModuleRoute("SQ");

export const SalesQuotationTablePaginationStorageKey = "sales.sales-quotation";

export const SalesQuotationStatusOptions: SalesQuotationStatus[] = ["Draft", "Open", "Approved", "Closed", "Cancelled"];

export const SalesQuotationStatusFilterOptions = [
  { label: "All statuses", value: "all" },
  ...SalesQuotationStatusOptions.map((status) => ({
    label: status,
    value: status,
  })),
] as const;

export const SalesQuotationCurrencyOptions = ["PHP", "USD", "JPY", "EUR"] as const;

export const SalesQuotationUomOptions = ["PC", "BOX", "LOT", "SET", "KG"] as const;

export const SalesQuotationBooleanOptions = ["True", "False"] as const;

export const DefaultVisibleSalesQuotationColumnIds = [
  "itemCode", "itemName", "uom", "quantity", "itemPrice", "grossAmount", "vatAmount",
  "grossWithVatAmount", "discountMaintenanceId", "discountValue", "netAmount",
] as const;

export const CompactSalesLineColumnWidths: Record<string, number> = {
  itemCode: 70,
  itemName: 112,
  uom: 60,
  quantity: 60,
  itemPrice: 88,
  grossAmount: 90,
  vatAmount: 75,
  grossWithVatAmount: 90,
  discountMaintenanceId: 112,
  discountValue: 90,
  ewtRate: 70,
  ewtAmount: 80,
  netAmount: 90,
};

export const SalesQuotationFormSignatoryModuleCodes = ["sales-sales-quotation", "sales-quotation", "sales"] as const;

export const SalesQuotationActionPageCopy = {
  add: {
    title: "New Sales Quotation",
    description: "Capture supplier, project, currency, and item request details, then preview the printable sales quotation.",
  },
  edit: {
    title: "Edit Sales Quotation",
    description: "Update supplier, project, currency, item, and approval details for this request.",
  },
  view: {
    title: "Sales Quotation",
    description: "Review request details and preview the printable sales quotation.",
  },
} as const;
