import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  GetApprovalTransactionHistory,
  GetApprovalTransactions,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { fetchPettyCashReplenishmentAuditTrail } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentApi";
import { PettyCashReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentQueryKeys";
import type { PettyCashReplenishmentRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";

export const ModuleScopePcr = "PCR";

export function usePettyCashReplenishmentApprovalAudit(record?: PettyCashReplenishmentRecord | null) {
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
          transaction.moduleScope === ModuleScopePcr &&
          (transaction.referenceId === record?.id || transaction.referenceNo === record?.transactionNo),
      ),
    [approvalTransactionsQuery.data, record?.id, record?.transactionNo],
  );

  const approvalHistoryQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionHistory(ModuleScopePcr, record?.id),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: ModuleScopePcr, referenceId: String(record?.id) }),
    enabled: Boolean(record?.id),
  });

  const auditTrailQuery = useQuery({
    queryKey: PettyCashReplenishmentQueryKeys.auditTrail(record?.id),
    queryFn: () => fetchPettyCashReplenishmentAuditTrail(String(record?.id)),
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
      return [{ label: "No approval history", detail: "This replenishment has not been submitted for approval." }];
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
    return [{ label: "Not saved", detail: "Audit events will appear after this replenishment is saved." }];
  }, [auditTrailQuery.data, record]);

  return {
    approvalHistory,
    approvalTransaction,
    auditTrail,
  };
}
