export const PurchaseOrderQueryKeys = {
  orders: () => ["purchasing", "purchase-order", "orders"] as const,
  recordPrefix: () => ["purchasing", "purchase-order", "record"] as const,
  record: (recordId?: string) => ["purchasing", "purchase-order", "record", recordId ?? ""] as const,
  approvalHistory: (recordId?: string) => ["purchasing", "purchase-order", "approval-history", recordId ?? ""] as const,
  copyFromCandidates: (
    target: "advances-to-suppliers",
    companyId?: number | null,
    branchUnitId?: number | null,
    partyCode?: string | null,
  ) => ["purchasing", "purchase-order", "copy-from", target, companyId ?? null, branchUnitId ?? null, partyCode ?? null] as const,
};
