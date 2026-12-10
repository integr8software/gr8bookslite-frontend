"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalDecision";
import { AdvancesToSuppliersQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersQueryKeys";

export function useAdvancesToSuppliersOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "ATS",
    queryKey: AdvancesToSuppliersQueryKeys.all,
  });
}
