"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalDecision";
import { RevolvingFundQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundQueryKeys";

export function useRevolvingFundOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "RF",
    queryKey: RevolvingFundQueryKeys.all,
  });
}
