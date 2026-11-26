"use client";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  GetApprovalTransactionHistory,
  GetApprovalTransactions,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import type { ModuleApprovalTimelineItem } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
export function useTransactionApprovalHistory(moduleId?: string, referenceId?: string) {
  return useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionHistory(moduleId, referenceId),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: moduleId!, referenceId: referenceId! }),
    enabled: Boolean(moduleId && referenceId),
  });
}
export function useApprovalTransactionsForRecord(companyId: number | null, hasRecord: boolean) {
  return useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(companyId),
    queryFn: GetApprovalTransactions,
    enabled: companyId !== null && hasRecord,
    placeholderData: [],
  });
}

/**
 * Approval panel data for one saved transaction (for example scope "APV"): the timeline,
 * current approver and level, built from the two queries above. Same timeline as Petty Cash Voucher.
 */
export function useRecordApprovalTimeline(moduleScope: string, record?: { id?: string | null; transactionNo?: string | null } | null) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const recordId = record?.id ? String(record.id) : undefined;
  const approvalTransactionsQuery = useApprovalTransactionsForRecord(activeCompanyId, Boolean(recordId));
  const approvalHistoryQuery = useTransactionApprovalHistory(moduleScope, recordId);

  const approvalTransaction = useMemo(
    () =>
      approvalTransactionsQuery.data?.find(
        (transaction) =>
          transaction.moduleScope === moduleScope &&
          (transaction.referenceId === recordId || (Boolean(record?.transactionNo) && transaction.referenceNo === record?.transactionNo)),
      ),
    [approvalTransactionsQuery.data, moduleScope, record?.transactionNo, recordId],
  );

  const approvalHistory = useMemo<ModuleApprovalTimelineItem[]>(() => {
    const events = approvalHistoryQuery.data?.filter((event) => /Approved|Disapproved|Approval|Returned/i.test(event.label)) ?? [];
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

  const currentApprover = approvalTransaction?.approvers.find((approver) => approver.userId === approvalTransaction.currentApproverId);

  return {
    approvalHistory,
    approvalTransaction,
    approvalLevel: currentApprover ? `Level ${currentApprover.sequence}` : "-",
    currentApprover: currentApprover?.name ?? (approvalTransaction ? "Pending assignment" : "-"),
  };
}
