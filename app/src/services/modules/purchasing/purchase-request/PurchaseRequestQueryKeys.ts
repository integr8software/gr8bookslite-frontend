export const PurchaseRequestQueryKeys = {
	requests: () => ["purchasing", "purchase-request", "requests"] as const,
	approvalHistory: (id?: string) => ["purchasing", "purchase-request", "approval-history", id] as const,
	auditTrail: (id?: string, includeAll = false) => ["purchasing", "purchase-request", "audit-trail", id, includeAll] as const,
};
