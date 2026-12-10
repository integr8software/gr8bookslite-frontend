"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalDecision";
import { PettyCashReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentQueryKeys";

export function usePettyCashReplenishmentOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "PCR",
    queryKey: PettyCashReplenishmentQueryKeys.all,
  });
}
