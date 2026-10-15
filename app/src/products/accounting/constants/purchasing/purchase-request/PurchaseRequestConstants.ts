import type { PurchaseRequestStatus } from "@/app/src/products/accounting/types/purchasing/purchase-request/PurchaseRequestTypes";

export const PurchaseRequestHref = "/accounting/purchasing/purchase-request";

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
  { label: "Posted", value: "Posted" },
  { label: "Disapproved", value: "Disapproved" },
  { label: "Cancelled", value: "Cancelled" },
] as const;

export const PurchaseRequestTypeOptions = ["Goods", "Services", "Assets", "Goods & Services"] as const;

export const PurchaseRequestStatusOptions: PurchaseRequestStatus[] = ["Draft", "For Approval", "Posted", "Disapproved", "Cancelled"];

export const PurchaseRequestCurrencyOptions = ["PHP", "USD", "JPY", "EUR"] as const;

export const PurchaseRequestUomOptions = ["PC", "BOX", "LOT", "SET", "KG"] as const;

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
