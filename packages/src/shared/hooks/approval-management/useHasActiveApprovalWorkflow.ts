"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetApprovalManagementWorkflows } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";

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
