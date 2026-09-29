import type { ReactNode } from "react";
import { useCashVoucherApprovalAudit } from "@/app/src/hooks/modules/cash-disbursement/cash-voucher/useCashVoucherApprovalAudit";
import type { CashVoucherRecord } from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherTypes";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

export function CashVoucherApprovalAuditSection({
  attachments,
  record,
}: {
  attachments: ReactNode;
  record?: CashVoucherRecord;
}) {
  const { approvalHistory, auditTrail } = useCashVoucherApprovalAudit(record);

  return (
    <ModuleSection collapsible number={6} title="Attachments, Approval & Audit" flush>
      <ModuleApprovalAuditPanel
        compact
        layout="three-column"
        moduleScope="CV"
        moduleName="Cash Voucher"
        recordId={record?.id}
        attachments={attachments}
        approvalHistory={approvalHistory}
        auditTrail={auditTrail}
      />
    </ModuleSection>
  );
}
