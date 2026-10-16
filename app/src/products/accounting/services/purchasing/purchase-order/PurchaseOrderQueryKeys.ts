const PurchasingQueryRoot = "purchasing";
const PurchaseOrderQuerySegment = "purchase-order";

export const PurchaseOrderQueryKeys = {
  orders: () => [PurchasingQueryRoot, PurchaseOrderQuerySegment, "orders"] as const,
  recordPrefix: () => [PurchasingQueryRoot, PurchaseOrderQuerySegment, "record"] as const,
  record: (recordId?: string) => [PurchasingQueryRoot, PurchaseOrderQuerySegment, "record", recordId ?? ""] as const,
  approvalHistory: (recordId?: string) => [PurchasingQueryRoot, PurchaseOrderQuerySegment, "approval-history", recordId ?? ""] as const,
  copyFromCandidates: (
    target: "advances-to-suppliers",
    companyId?: number | null,
    branchUnitId?: number | null,
    partyCode?: string | null,
  ) => [PurchasingQueryRoot, PurchaseOrderQuerySegment, "copy-from", target, companyId ?? null, branchUnitId ?? null, partyCode ?? null] as const,
};
