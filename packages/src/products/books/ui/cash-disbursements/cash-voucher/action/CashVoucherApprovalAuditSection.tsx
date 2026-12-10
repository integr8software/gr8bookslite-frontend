import type { ReactNode } from "react";
import { useCashVoucherApprovalAudit } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherApprovalAudit";
import type { CashVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
export function CashVoucherApprovalAuditSection({
  attachments,
  record,
  number = 7,
}: {
  attachments: ReactNode;
  record?: CashVoucherRecord;
  number?: number;
}) {
  const { approvalHistory, auditTrail } = useCashVoucherApprovalAudit(record);
  return (
    <TransactionSection collapsible number={number} title="Attachments, Approval & Audit" flush>
      <ModuleApprovalAuditPanel
        compact
        layout="three-column"
        moduleName="Cash Voucher"
        recordId={record?.id} isUnsaved={!record?.id}
        attachments={attachments}
        approvalHistory={approvalHistory}
        auditTrail={auditTrail}
      />
    </TransactionSection>
  );
}
