"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/books/hooks/approval-management/useApprovalDecision";
import { PettyCashVoucherQueryKeys } from "@gr8books/books/services/cash-disbursement/petty-cash-voucher/PettyCashVoucherQueryKeys";

export function usePettyCashVoucherOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "PCV",
    queryKey: PettyCashVoucherQueryKeys.all,
  });
}
