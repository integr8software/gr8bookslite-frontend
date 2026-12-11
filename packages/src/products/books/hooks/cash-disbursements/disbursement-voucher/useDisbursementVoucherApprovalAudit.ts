import { useQuery } from "@tanstack/react-query";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { useTransactionAuditTrail } from "@gr8books/frontend/shared/hooks/audit-logs/useTransactionAuditTrail";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetApprovalTransactionHistory, GetApprovalTransactions } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import type { DisbursementVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";

export function useDisbursementVoucherApprovalAudit(record?: DisbursementVoucherRecord) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const hasApprovalSetup = useHasActiveApprovalWorkflow("DV");
  const approvalTransactions = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(companyId),
    queryFn: GetApprovalTransactions,
    enabled: companyId !== null && Boolean(record?.id),
  });
  const transaction = approvalTransactions.data?.find((item) =>
    item.moduleScope === "DV" &&
    (item.referenceId === record?.id || item.referenceNo === record?.voucherNo),
  );
  const approvalHistoryQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionHistory("DV", record?.id),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: "DV", referenceId: String(record?.id) }),
    enabled: Boolean(record?.id),
  });
  const audit = useTransactionAuditTrail("Disbursement Voucher", record?.id);

  const historyEvents = approvalHistoryQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
  const approvalHistory = approvalHistoryQuery.isError
    ? [{ label: "Approval history unavailable", detail: "Could not load approval activity. Try refreshing.", rejected: true }]
    : historyEvents.length
    ? historyEvents.map((event) => ({
        label: event.label,
        detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
      }))
    : transaction
      ? [
          { label: "Submitted for approval", detail: new Date(transaction.requestedAt).toLocaleString(), completed: true },
          ...transaction.approvers.slice().sort((first, second) => first.sequence - second.sequence).map((approver) => ({
            label: approver.status,
            detail: `Level ${approver.sequence} · ${approver.name}${approver.approvedAt ? ` · ${new Date(approver.approvedAt).toLocaleString()}` : ""}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
            active: approver.userId === transaction.currentApproverId,
            completed: approver.status.toLowerCase() === "approved",
          })),
        ]
      : approvalTransactions.isError
        ? [{ label: "Approval status unavailable", detail: "Could not load approval status. Try refreshing.", rejected: true }]
        : [{ label: "No approval history", detail: "This transaction has not been submitted for approval." }];
  const auditTrail = audit.timeline.length
    ? audit.timeline
    : record?.createdAt
      ? [{ label: "Created", detail: `${record.createdBy || "Unknown user"} · ${new Date(record.createdAt).toLocaleString()}`, completed: true }]
      : [{ label: "Not saved", detail: "Audit events will appear after this voucher is saved." }];

  return { approvalHistory, auditTrail, hasApprovalSetup, transaction };
}
