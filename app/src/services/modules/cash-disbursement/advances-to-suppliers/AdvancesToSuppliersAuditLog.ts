import { recordWorkspaceEntityAuditLog } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";
import type { WorkspaceEntityAuditAction, WorkspaceEntityAuditContext } from "@/app/src/services/workspace/audit-logs/WorkspaceEntityAuditLog";
import type { AdvancesToSuppliersRecord } from "@/app/src/types/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersTypes";

export function recordAdvancesToSuppliersAuditLog(
  action: WorkspaceEntityAuditAction,
  record: Pick<AdvancesToSuppliersRecord, "id" | "transactionNo">,
  context: WorkspaceEntityAuditContext,
  description?: string,
) {
  recordWorkspaceEntityAuditLog({
    action,
    context,
    description,
    entityId: record.id,
    entityType: "AdvancesToSupplier",
    module: "Advances to Suppliers",
    referenceNo: record.transactionNo,
    path: `/cash-disbursement/advances-to-suppliers/view/${record.id}`,
  });
}
