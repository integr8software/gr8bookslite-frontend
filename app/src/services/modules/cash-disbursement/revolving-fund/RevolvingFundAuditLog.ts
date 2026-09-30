import { recordWorkspaceEntityAuditLog } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";
import type { RevolvingFundRecord } from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type { WorkspaceEntityAuditAction, WorkspaceEntityAuditContext } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";

export function recordRevolvingFundAuditLog(
	action: WorkspaceEntityAuditAction,
	fund: Pick<RevolvingFundRecord, "id" | "transactionNo">,
	context: WorkspaceEntityAuditContext,
	description?: string,
) {
	recordWorkspaceEntityAuditLog({
		action,
		context,
		description,
		entityId: fund.id,
		entityType: "RevolvingFund",
		module: "Revolving Fund",
		referenceNo: fund.transactionNo,
		path: `/cash-disbursement/revolving-fund/view/${fund.id}`,
	});
}
