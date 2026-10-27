export const SalesDocumentQueryKeys = {
  all: () => ["sales-document"] as const,
  approvalHistory: (apiPath: string, recordId?: string) =>
    [...SalesDocumentQueryKeys.all(), apiPath, recordId ?? "", "approval-history"] as const,
  auditTrail: (apiPath: string, recordId?: string) =>
    [...SalesDocumentQueryKeys.all(), apiPath, recordId ?? "", "audit-trail"] as const,
};
