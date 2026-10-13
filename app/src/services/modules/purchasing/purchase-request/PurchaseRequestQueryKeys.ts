export const PurchaseRequestQueryKeys = {
	requests: () => ["purchasing", "purchase-request", "requests"] as const,
	types: () => ["purchasing", "purchase-request", "types"] as const,
	approvalHistory: (id?: string) => ["purchasing", "purchase-request", "approval-history", id] as const,
	auditTrail: (id?: string, includeAll = false) => ["purchasing", "purchase-request", "audit-trail", id, includeAll] as const,
	record: (recordId: string) => ["purchasing", "purchase-request", "record", recordId] as const,
};
