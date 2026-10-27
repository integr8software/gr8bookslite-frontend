"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/books/hooks/approval-management/useApprovalDecision";
import { RevolvingFundQueryKeys } from "@gr8books/books/services/cash-disbursement/revolving-fund/RevolvingFundQueryKeys";

export function useRevolvingFundOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "RF",
    queryKey: RevolvingFundQueryKeys.all,
  });
}
