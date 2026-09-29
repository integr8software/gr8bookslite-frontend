import type { ReactNode } from "react";
import { useCashVoucherApprovalAudit } from "@/app/src/hooks/modules/cash-disbursement/cash-voucher/useCashVoucherApprovalAudit";
import type { CashVoucherRecord } from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherTypes";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { TransactionApprovalDetails } from "@/app/src/ui/shared/transaction-setup/TransactionApprovalDetails";

export function CashVoucherApprovalAuditSection({
  attachments,
  record,
}: {
  attachments: ReactNode;
  record?: CashVoucherRecord;
}) {
  const { approvalHistory, auditTrail, hasApprovalSetup, transaction } = useCashVoucherApprovalAudit(record);

  return (
    <ModuleSection number={6} title="Attachments, Approval & Audit" flush>
      <ModuleApprovalAuditPanel
        attachments={attachments}
        approvalDetails={<TransactionApprovalDetails hasApprovalSetup={hasApprovalSetup} transaction={transaction} />}
        approvalHistory={approvalHistory}
        auditTrail={auditTrail}
      />
    </ModuleSection>
  );
}
