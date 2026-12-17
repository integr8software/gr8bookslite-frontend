import type { PurchaseRequestStatus } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";

export const PurchaseRequestHref = "/books/purchasing/purchase-request";
export const PurchaseRequestAttachmentMaxFileSizeBytes = 10 * 1024 * 1024;

export const PurchaseRequestWorkflowQueryParams = {
  apvId: "workflowApvId",
  apvNo: "workflowApvNo",
  dvId: "workflowDvId",
  dvNo: "workflowDvNo",
  purchaseOrderNo: "workflowPurchaseOrderNo",
  purchaseRequestNo: "workflowPurchaseRequestNo",
} as const;

export const PurchaseRequestDownstreamWorkflowQueryParamKeys = [
  PurchaseRequestWorkflowQueryParams.apvId,
  PurchaseRequestWorkflowQueryParams.apvNo,
  PurchaseRequestWorkflowQueryParams.dvId,
  PurchaseRequestWorkflowQueryParams.dvNo,
] as const;

export const PurchaseRequestWorkflowQueryParamKeys = [
  PurchaseRequestWorkflowQueryParams.purchaseOrderNo,
  ...PurchaseRequestDownstreamWorkflowQueryParamKeys,
] as const;

export const PurchaseRequestTablePaginationStorageKey = "purchasing.purchase-request";

export const PurchaseRequestStatusFilterOptions = [
  { label: "All", value: "all" },
  { label: "Draft", value: "Draft" },
  { label: "For Approval", value: "For Approval" },
  { label: "Returned for Revision", value: "Returned for Revision" },
  { label: "Closed", value: "Closed" },
  { label: "Disapproved", value: "Disapproved" },
  { label: "Cancelled", value: "Cancelled" },
] as const;

export const PurchaseRequestTypeOptions = ["Goods", "Services", "Assets", "Goods & Services"] as const;

// Service lines only list active "Purchase of Service" records from Services Maintenance.
export const PurchaseRequestNoServiceMessage = "No active Purchase of Service records in Services Maintenance.";
export const PurchaseRequestNoItemOrServiceMessage = "No purchasable items or active Purchase of Service records found.";
export const PurchaseRequestInvalidServiceMessage = "Only active Purchase of Service records can be selected here.";

export const PurchaseRequestStatusOptions: PurchaseRequestStatus[] = ["Draft", "For Approval", "Returned for Revision", "Closed", "Disapproved", "Cancelled"];

export const PurchaseRequestCurrencyOptions = ["PHP", "USD", "JPY", "EUR"] as const;

export const PurchaseRequestUomOptions = ["PC", "BOX", "LOT", "SET", "KG"] as const;

export const PurchaseRequestPasteColumnFields = [
  "itemCode", "barcode", "description", "uom", "quantity", "lotNo", "cost", "responsibilityCenter",
] as const;

const PurchaseRequestPasteHeaderAliases: Record<(typeof PurchaseRequestPasteColumnFields)[number], string[]> = {
  itemCode: ["item code", "code", "sku", "product code", "stock code"],
  barcode: ["barcode", "upc", "ean"],
  description: ["description", "item", "item name", "product", "product name", "particulars", "details", "name"],
  uom: ["uom", "unit", "unit of measure"],
  quantity: ["qty", "quantity", "order qty"],
  lotNo: ["lot", "lot no", "batch", "batch no"],
  cost: ["cost", "estimated cost", "unit cost", "price", "unit price", "rate"],
  responsibilityCenter: ["responsibility center", "department", "cost center", "dept"],
};

export function resolvePurchaseRequestPasteField(header: string) {
  const normalized = header.toLowerCase().replace(/[_-]/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  return PurchaseRequestPasteColumnFields.find((field) => PurchaseRequestPasteHeaderAliases[field].includes(normalized)) ?? null;
}

export const PurchaseRequestFormSignatoryModuleCodes = ["purchasing-purchase-request", "purchase-request", "purchasing"] as const;

export const PurchaseRequestFormPageCopy = {
  add: {
    title: "New Purchase Request",
    description: "Capture supplier, project, currency, and item request details, then preview the printable purchase request.",
  },
  edit: {
    title: "Edit Purchase Request",
    description: "Update supplier, project, currency, item, and approval details for this request.",
  },
  view: {
    title: "Purchase Request",
    description: "Review request details and preview the printable purchase request.",
  },
} as const;

export const PurchaseRequestResponsibilityCenterLabel = "Responsibility Center";
export const PurchaseRequestResponsibilityCenterPlaceholder = "Select Responsibility Center";
export const PurchaseRequestResponsibilityCenterSearchPlaceholder = "Search Responsibility Center";
export const PurchaseRequestAddResponsibilityCenterLabel = "Add Responsibility Center";
