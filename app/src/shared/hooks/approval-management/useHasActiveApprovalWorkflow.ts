"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { GetApprovalManagementWorkflows } from "@/app/src/products/accounting/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@/app/src/products/accounting/services/approval-management/ApprovalManagementQueryKeys";

export function useHasActiveApprovalWorkflow(moduleCode: string) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const workflowsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.workflows(activeCompanyId),
    queryFn: GetApprovalManagementWorkflows,
    enabled: activeCompanyId !== null,
  });

  return (workflowsQuery.data ?? []).some(
    (workflow) => workflow.moduleCode === moduleCode && workflow.status === "Active",
  );
}
