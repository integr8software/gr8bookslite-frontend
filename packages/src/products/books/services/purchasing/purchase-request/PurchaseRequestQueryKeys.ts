const PurchasingQueryRoot = "purchasing";
const PurchaseRequestQuerySegment = "purchase-request";

export const PurchaseRequestQueryKeys = {
	requests: () => [PurchasingQueryRoot, PurchaseRequestQuerySegment, "requests"] as const,
	types: () => [PurchasingQueryRoot, PurchaseRequestQuerySegment, "types"] as const,
	requestorContext: (branchUnitId?: number | null) =>
		[PurchasingQueryRoot, PurchaseRequestQuerySegment, "requestor-context", branchUnitId ?? null] as const,
	approvalHistory: (id?: string) => [PurchasingQueryRoot, PurchaseRequestQuerySegment, "approval-history", id] as const,
	auditTrail: (id?: string, includeAll = false) => [PurchasingQueryRoot, PurchaseRequestQuerySegment, "audit-trail", id, includeAll] as const,
	record: (recordId: string) => [PurchasingQueryRoot, PurchaseRequestQuerySegment, "record", recordId] as const,
};
