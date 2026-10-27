import { RecordWorkspaceActivity } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogApi";

export type WorkspaceEntityAuditAction = "CREATE" | "UPDATE" | "DELETE";

export type WorkspaceEntityAuditContext = {
	branchId?: number | null;
	branchName?: string | null;
};

type RecordWorkspaceEntityAuditLogInput = {
	action: WorkspaceEntityAuditAction;
	context: WorkspaceEntityAuditContext;
	description?: string;
	entityId: string | number;
	entityType: string;
	module: string;
	referenceNo: string;
	path: string;
};

export function recordWorkspaceEntityAuditLog(input: RecordWorkspaceEntityAuditLogInput) {
	const verb =
		input.action === "CREATE"
			? "created"
			: input.action === "UPDATE"
				? "updated"
				: "deleted";

	void RecordWorkspaceActivity({
		action: input.action,
		branchId:
			input.context.branchId === null || input.context.branchId === undefined
				? undefined
				: String(input.context.branchId),
		branchName: input.context.branchName ?? undefined,
		description:
			input.description ?? `${input.module} ${input.referenceNo} was ${verb}.`,
		entityId: String(input.entityId),
		entityType: input.entityType,
		module: input.module,
		path: input.path,
	}).catch(() => {
		// Audit logging should not block transaction workflows.
	});
}
