import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  GetApprovalTransactionHistory,
  GetApprovalTransactions,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { fetchPettyCashVoucherAuditTrail } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherApi";
import { PettyCashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherQueryKeys";
import type { PettyCashVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";

export const ModuleScopePcv = "PCV";

export function usePettyCashVoucherApprovalAudit(record?: PettyCashVoucherRecord | null) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);

  const approvalTransactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId),
    queryFn: GetApprovalTransactions,
    enabled: activeCompanyId !== null && Boolean(record),
    placeholderData: [],
  });

  const approvalTransaction = useMemo(
    () =>
      approvalTransactionsQuery.data?.find(
        (transaction) =>
          transaction.moduleScope === ModuleScopePcv &&
          (transaction.referenceId === record?.id || transaction.referenceNo === record?.transactionNo),
      ),
    [approvalTransactionsQuery.data, record?.id, record?.transactionNo],
  );

  const approvalHistoryQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionHistory(ModuleScopePcv, record?.id),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: ModuleScopePcv, referenceId: String(record?.id) }),
    enabled: Boolean(record?.id),
  });

  const auditTrailQuery = useQuery({
    queryKey: PettyCashVoucherQueryKeys.auditTrail(record?.id),
    queryFn: () => fetchPettyCashVoucherAuditTrail(String(record?.id)),
    enabled: Boolean(activeCompanyId && record?.id),
  });

  const approvalHistory = useMemo(() => {
    const events = approvalHistoryQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
    if (events.length) {
      return events.map((event) => ({
        label: event.label,
        detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
      }));
    }
    if (!approvalTransaction) {
      return [{ label: "No approval history", detail: "This transaction has not been submitted for approval." }];
    }
    return [
      { label: "Submitted for approval", detail: new Date(approvalTransaction.requestedAt).toLocaleString(), completed: true },
      ...approvalTransaction.approvers
        .slice()
        .sort((first, second) => first.sequence - second.sequence)
        .map((approver) => ({
          label: approver.status,
          detail: `Level ${approver.sequence} · ${approver.name}${approver.approvedAt ? ` · ${new Date(approver.approvedAt).toLocaleString()}` : ""}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
          active: approver.userId === approvalTransaction.currentApproverId,
          completed: approver.status.toLowerCase() === "approved",
        })),
    ];
  }, [approvalHistoryQuery.data, approvalTransaction]);

  const auditTrail = useMemo(() => {
    if (auditTrailQuery.data?.length) {
      return auditTrailQuery.data.map((event) => ({
        label: event.label,
        detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
      }));
    }
    if (record) {
      return [
        {
          label: "Created",
          detail: `${record.createdBy} · ${new Date(record.createdAt).toLocaleString()}`,
          completed: true,
        },
      ];
    }
    return [{ label: "Not saved", detail: "Audit events will appear after this voucher is saved." }];
  }, [auditTrailQuery.data, record]);

  return {
    approvalHistory,
    approvalTransaction,
    auditTrail,
  };
}
