"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalDecision";
import { PettyCashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherQueryKeys";

export function usePettyCashVoucherOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "PCV",
    queryKey: PettyCashVoucherQueryKeys.all,
  });
}
