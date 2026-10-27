"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/books/hooks/approval-management/useApprovalDecision";
import { RevolvingFundReplenishmentQueryKeys } from "@gr8books/books/services/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";

export function useRevolvingFundReplenishmentOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "RFR",
    queryKey: RevolvingFundReplenishmentQueryKeys.all,
  });
}
