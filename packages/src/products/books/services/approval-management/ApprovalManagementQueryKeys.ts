export const ApprovalManagementQueryKeys = {
	all: (companyId?: number | null) =>
		["approval-management", companyId ?? "no-company"] as const,
	modules: (companyId?: number | null) =>
		[...ApprovalManagementQueryKeys.all(companyId), "modules"] as const,
	transactions: (companyId?: number | null) =>
		[...ApprovalManagementQueryKeys.all(companyId), "transactions"] as const,
	inboxTransactions: (companyId?: number | null) =>
		[...ApprovalManagementQueryKeys.all(companyId), "transactions", "inbox"] as const,
	previewSource: (companyId?: number | null, moduleScope?: string, referenceId?: string) =>
		[...ApprovalManagementQueryKeys.all(companyId), "preview-source", moduleScope ?? null, referenceId ?? null] as const,
	notifications: (companyId?: number | null) =>
		[...ApprovalManagementQueryKeys.all(companyId), "notifications"] as const,
	submissionPreview: (companyId?: number | null, branchId?: number | null, moduleCode?: string, amount?: number) =>
		[...ApprovalManagementQueryKeys.all(companyId), "submission-preview", branchId ?? null, moduleCode ?? null, amount ?? 0] as const,
	workflows: (companyId?: number | null) =>
		[...ApprovalManagementQueryKeys.all(companyId), "workflows"] as const,
	transactionHistory: (moduleScope?: string, referenceId?: string | number | null) =>
		["approval-management", "transaction-history", moduleScope, referenceId !== undefined && referenceId !== null ? String(referenceId) : referenceId] as const,
	transactionAuditTrail: (moduleScope?: string, referenceId?: string | number | null) =>
		["approval-management", "transaction-audit-trail", moduleScope, referenceId !== undefined && referenceId !== null ? String(referenceId) : referenceId] as const,
	scopedTransactionHistory: (companyId?: number | null, moduleScope?: string, referenceId?: string | number | null) =>
		["approval-management", "transaction-history", companyId, moduleScope, referenceId !== undefined && referenceId !== null ? String(referenceId) : referenceId] as const,
};
