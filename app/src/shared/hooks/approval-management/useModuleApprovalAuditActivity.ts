"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { useTransactionAuditTrail } from "@/app/src/shared/hooks/audit-logs/useTransactionAuditTrail";
import { GetApprovalTransactionHistory, GetApprovalTransactions } from "@/app/src/products/accounting/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@/app/src/products/accounting/services/approval-management/ApprovalManagementQueryKeys";
import type { ModuleApprovalTimelineItem } from "@/app/src/products/accounting/ui/transaction-screen/ModuleApprovalAuditPanel";

export function useModuleApprovalAuditActivity(moduleScope?: string, moduleName?: string, recordId?: string) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const enabled = Boolean(moduleScope && moduleName && recordId);
  const transactions = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(companyId),
    queryFn: GetApprovalTransactions,
    enabled: enabled && companyId !== null,
    retry: false,
  });
  const history = useQuery({
    queryKey: ApprovalManagementQueryKeys.scopedTransactionHistory(companyId, moduleScope, recordId),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: moduleScope!, referenceId: recordId! }),
    enabled: enabled && companyId !== null,
    retry: false,
  });
  const audit = useTransactionAuditTrail(moduleName ?? "", enabled ? recordId : undefined);

  const approvalHistory = useMemo<ModuleApprovalTimelineItem[]>(() => {
    if (!enabled) return [];
    if (history.isLoading || transactions.isLoading) return [{ label: "Loading approval history", active: true }];
    if (history.isError && transactions.isError) return [{ label: "Approval history unavailable", rejected: true }];

    const transaction = transactions.data?.find((item) => item.moduleScope === moduleScope && item.referenceId === recordId);
    const events = (history.data ?? []).map((event) => ({
      label: event.label,
      detail: [event.actor, event.remarks].filter(Boolean).join(" · "),
      timestamp: event.createdAt,
      completed: /approve|submit/i.test(event.action) && !/disapprove|reject/i.test(event.action),
      rejected: /disapprove|reject/i.test(event.action),
    }));
    if (transaction) {
      const routing = transaction.approvers.slice().sort((first, second) => first.sequence - second.sequence);
      return [
        { label: "Submitted for approval", timestamp: transaction.requestedAt, completed: true },
        ...routing.map((approver) => ({
          label: `Level ${approver.sequence} · ${approver.name}`,
          detail: approver.remarks || approver.status,
          timestamp: approver.approvedAt,
          active: approver.userId === transaction.currentApproverId,
          completed: approver.status.toLowerCase() === "approved",
          rejected: /disapproved|rejected/i.test(approver.status),
        })),
      ];
    }
    return events;
  }, [enabled, history.data, history.isError, history.isLoading, moduleScope, recordId, transactions.data, transactions.isError, transactions.isLoading]);

  return { enabled, approvalHistory, auditTrail: audit.timeline, auditTrailTotalCount: audit.total };
}
