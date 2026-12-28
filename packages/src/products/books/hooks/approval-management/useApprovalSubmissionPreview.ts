"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { describeApprovalSubmission } from "@gr8books/frontend/products/books/data/approval-management/ApprovalSubmissionData";
import { GetApprovalSubmissionPreview } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";

type ApprovalSubmissionPreviewOptions = {
  moduleCode: string; amount: number; enabled: boolean; documentLabel: string; completedVerb: string;
};

/** Save confirmation text for a document of this amount; loads only while the confirmation is open. */
export function useApprovalSubmissionMessage(options: ApprovalSubmissionPreviewOptions) {
  return useSubmissionPreview(options, false).message;
}

/**
 * Save confirmation text plus whether this save leaves the user as the only remaining approver (completesOnSave).
 * The dialog then offers "Save and Approve" next to Save, which stays For Approval (decision 2026-12-22).
 */
export function useApprovalSubmissionPreview(options: ApprovalSubmissionPreviewOptions) {
  return useSubmissionPreview(options, true);
}

function useSubmissionPreview({ moduleCode, amount, enabled, documentLabel, completedVerb }: ApprovalSubmissionPreviewOptions, offersApproveNow: boolean) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const roundedAmount = Math.round((Number.isFinite(amount) ? amount : 0) * 100) / 100;
  const previewQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.submissionPreview(companyId, branchId, moduleCode, roundedAmount),
    queryFn: () => GetApprovalSubmissionPreview({ moduleCode, amount: roundedAmount, branchUnitId: branchId }),
    enabled: enabled && companyId !== null,
    staleTime: 0,
  });
  const preview = enabled ? previewQuery.data : undefined;
  return {
    message: describeApprovalSubmission(preview, documentLabel, completedVerb, moduleCode, offersApproveNow),
    completesOnSave: Boolean(offersApproveNow && preview?.requiresApproval && preview.completesOnSave),
  };
}
