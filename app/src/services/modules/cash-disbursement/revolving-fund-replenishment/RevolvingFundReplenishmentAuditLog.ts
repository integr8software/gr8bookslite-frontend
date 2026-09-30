import { recordWorkspaceEntityAuditLog } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";
import type { RevolvingFundReplenishmentRecord } from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { WorkspaceEntityAuditAction, WorkspaceEntityAuditContext } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";

export function recordRevolvingFundReplenishmentAuditLog(
	action: WorkspaceEntityAuditAction,
	replenishment: Pick<RevolvingFundReplenishmentRecord, "id" | "transactionNo">,
	context: WorkspaceEntityAuditContext,
	description?: string,
) {
	recordWorkspaceEntityAuditLog({
		action,
		context,
		description,
		entityId: replenishment.id,
		entityType: "RevolvingFundReplenishment",
		module: "Revolving Fund Replenishment",
		referenceNo: replenishment.transactionNo,
		path: `/cash-disbursement/revolving-fund-replenishment/view/${replenishment.id}`,
	});
}
