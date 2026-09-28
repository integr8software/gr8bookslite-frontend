import { recordWorkspaceEntityAuditLog } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";
import type { PettyCashVoucherRecord } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { WorkspaceEntityAuditAction, WorkspaceEntityAuditContext } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";

export function recordPettyCashVoucherAuditLog(
	action: WorkspaceEntityAuditAction,
	voucher: Pick<PettyCashVoucherRecord, "id" | "transactionNo">,
	context: WorkspaceEntityAuditContext,
	description?: string,
) {
	recordWorkspaceEntityAuditLog({
		action,
		context,
		description,
		entityId: voucher.id,
		entityType: "PettyCashVoucher",
		module: "Petty Cash Voucher",
		referenceNo: voucher.transactionNo,
		path: `/cash-disbursement/petty-cash-voucher/view/${voucher.id}`,
	});
}
