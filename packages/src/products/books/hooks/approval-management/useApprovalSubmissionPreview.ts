"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { describeApprovalSubmission } from "@gr8books/frontend/products/books/data/approval-management/ApprovalSubmissionData";
import { GetApprovalSubmissionPreview } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";

/** Save confirmation text for a document of this amount; loads only while the confirmation is open. */
export function useApprovalSubmissionMessage({ moduleCode, amount, enabled, documentLabel, completedVerb }: {
  moduleCode: string; amount: number; enabled: boolean; documentLabel: string; completedVerb: string;
}) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const roundedAmount = Math.round((Number.isFinite(amount) ? amount : 0) * 100) / 100;
  const previewQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.submissionPreview(companyId, branchId, moduleCode, roundedAmount),
    queryFn: () => GetApprovalSubmissionPreview({ moduleCode, amount: roundedAmount, branchUnitId: branchId }),
    enabled: enabled && companyId !== null,
    staleTime: 0,
  });
  return describeApprovalSubmission(previewQuery.data, documentLabel, completedVerb, moduleCode);
}
