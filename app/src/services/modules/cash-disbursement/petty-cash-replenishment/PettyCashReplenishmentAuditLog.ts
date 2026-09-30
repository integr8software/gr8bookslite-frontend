import { recordWorkspaceEntityAuditLog } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";
import type { PettyCashReplenishmentRecord } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { WorkspaceEntityAuditAction, WorkspaceEntityAuditContext } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";

export function recordPettyCashReplenishmentAuditLog(
	action: WorkspaceEntityAuditAction,
	replenishment: Pick<PettyCashReplenishmentRecord, "id" | "transactionNo">,
	context: WorkspaceEntityAuditContext,
	description?: string,
) {
	recordWorkspaceEntityAuditLog({
		action,
		context,
		description,
		entityId: replenishment.id,
		entityType: "PettyCashReplenishment",
		module: "Petty Cash Replenishment",
		referenceNo: replenishment.transactionNo,
		path: `/cash-disbursement/petty-cash-replenishment/view/${replenishment.id}`,
	});
}
