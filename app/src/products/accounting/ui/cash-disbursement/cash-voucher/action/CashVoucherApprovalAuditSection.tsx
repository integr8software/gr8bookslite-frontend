import type { ReactNode } from "react";
import { useCashVoucherApprovalAudit } from "@/app/src/products/accounting/hooks/cash-disbursement/cash-voucher/useCashVoucherApprovalAudit";
import type { CashVoucherRecord } from "@/app/src/products/accounting/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { ModuleApprovalAuditPanel } from "@/app/src/products/accounting/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";
export function CashVoucherApprovalAuditSection({
  attachments,
  record,
}: {
  attachments: ReactNode;
  record?: CashVoucherRecord;
}) {
  const { approvalHistory, auditTrail } = useCashVoucherApprovalAudit(record);
  return (
    <TransactionSection collapsible number={6} title="Attachments, Approval & Audit" flush>
      <ModuleApprovalAuditPanel
        compact
        layout="three-column"
        moduleName="Cash Voucher"
        recordId={record?.id}
        attachments={attachments}
        approvalHistory={approvalHistory}
        auditTrail={auditTrail}
      />
    </TransactionSection>
  );
}
