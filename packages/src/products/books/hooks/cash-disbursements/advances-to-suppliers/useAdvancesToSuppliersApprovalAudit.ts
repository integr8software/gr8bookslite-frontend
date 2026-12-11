import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import {
  ApproveApprovalTransaction,
  DisapproveApprovalTransaction,
  GetApprovalTransactionHistory,
  GetApprovalTransactions,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { fetchAdvancesToSuppliersAuditTrail } from "@gr8books/frontend/products/books/services/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersApi";
import { AdvancesToSuppliersQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersQueryKeys";
import type { AdvancesToSuppliersActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";

export const ModuleScopeAts = "ATS";

export function useAdvancesToSuppliersApprovalAudit(page: AdvancesToSuppliersActionPageState) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const hasApprovalSetup = useHasActiveApprovalWorkflow(ModuleScopeAts);
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);
  const record = page.record;

  const transactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(companyId),
    queryFn: GetApprovalTransactions,
    enabled: companyId !== null && Boolean(record),
  });

  const transaction = transactionsQuery.data?.find((item) =>
    item.moduleScope === ModuleScopeAts && (item.referenceId === record?.id || item.referenceNo === record?.transactionNo),
  );

  const historyQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionHistory(ModuleScopeAts, record?.id),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: ModuleScopeAts, referenceId: String(record?.id) }),
    enabled: Boolean(record?.id),
  });

  const auditQuery = useQuery({
    queryKey: AdvancesToSuppliersQueryKeys.auditTrail(record?.id),
    queryFn: () => fetchAdvancesToSuppliersAuditTrail(String(record?.id)),
    enabled: Boolean(companyId && record?.id),
  });

  const currentApprover = transaction?.approvers.find((item) => item.userId === transaction.currentApproverId);
  const canAct = Boolean(hasApprovalSetup && page.values.status === "For Approval" && transaction?.canUpdateStatus);

  const historyItems = historyQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)).map((event) => ({
    label: event.label,
    detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
  })) ?? [];

  const fallbackApprovalHistory = transaction ? [
    { label: "Submitted for approval", detail: new Date(transaction.requestedAt).toLocaleString(), completed: true },
    ...transaction.approvers.slice().sort((first, second) => first.sequence - second.sequence).map((approver) => ({
      label: approver.status,
      detail: `Level ${approver.sequence} · ${approver.name}${approver.approvedAt ? ` · ${new Date(approver.approvedAt).toLocaleString()}` : ""}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
      active: approver.userId === transaction.currentApproverId,
      completed: approver.status.toLowerCase() === "approved",
    })),
  ] : [{ label: "No approval history", detail: "This transaction has not been submitted for approval." }];

  const approvalHistory = historyItems.length ? historyItems : fallbackApprovalHistory;

  const auditTrail = auditQuery.data?.length
    ? auditQuery.data.map((event) => ({
        label: event.label,
        detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
      }))
    : record
      ? [{ label: "Created", detail: `${record.createdBy} · ${new Date(record.createdAt).toLocaleString()}` }]
      : [{ label: "Not saved", detail: "Audit events will appear after this advance is saved." }];

  async function handleDecision(decision: "approve" | "disapprove", remarks: string) {
    if (!transaction?.canUpdateStatus || !record) return false;
    setIsPending(true);
    try {
      const payload = { transactionId: transaction.id, data: { remarks: remarks.trim() || null } };
      if (decision === "approve") {
        await ApproveApprovalTransaction(payload);
      } else {
        await DisapproveApprovalTransaction(payload);
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(companyId) }),
        queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactionHistory(ModuleScopeAts, record.id) }),
        queryClient.invalidateQueries({ queryKey: AdvancesToSuppliersQueryKeys.auditTrail(record.id) }),
        page.refreshRecord(),
      ]);
      toast.success(decision === "approve" ? "Transaction approved." : "Transaction disapproved.");
      return true;
    } catch {
      toast.error(decision === "approve" ? "Could not approve this transaction." : "Could not disapprove this transaction.");
      return false;
    } finally {
      setIsPending(false);
    }
  }

  return {
    approvalHistory,
    auditTrail,
    canAct,
    currentApprover,
    handleDecision,
    hasApprovalSetup,
    isPending,
    transaction,
  };
}
