"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import type { ModuleApprovalTimelineItem } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { GetWorkspaceAuditLogs } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogApi";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";

const AuditActionLabels: Record<string, string> = {
	Approve: "Approved",
	Cancel: "Cancelled",
	Create: "Created",
	Delete: "Deleted",
	Reject: "Rejected",
	Update: "Updated",
	View: "Viewed",
};

export function useTransactionAuditTrail(moduleName: string, recordId?: string) {
	const query = useQuery({
		queryKey: WorkspaceAuditLogQueryKeys.records(),
		queryFn: GetWorkspaceAuditLogs,
		enabled: Boolean(recordId),
		staleTime: 0,
		retry: false,
	});
	const matchingRecords = useMemo(
		() => (query.data ?? [])
			.filter((record) => record.module === moduleName && record.recordId === recordId)
			.sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt)),
		[recordId, moduleName, query.data],
	);
	const timeline = useMemo<ModuleApprovalTimelineItem[]>(() => {
		if (!recordId) return [];
		if (query.isLoading) return [{ label: "Loading audit trail", active: true }];
		if (query.isError) return [{ label: "Audit trail unavailable", detail: "Could not load activity. Try refreshing.", rejected: true }];

		return matchingRecords.slice(0, 4).reverse().map((record) => ({
			label: `${AuditActionLabels[record.action] ?? record.action} · ${record.actorName}`,
			detail: record.description,
			timestamp: record.createdAt,
		}));
	}, [matchingRecords, query.isError, query.isLoading, recordId]);

	return { timeline, total: matchingRecords.length };
}
