"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/books/hooks/approval-management/useApprovalDecision";
import { CashVoucherQueryKeys } from "@gr8books/books/services/cash-disbursement/cash-voucher/CashVoucherQueryKeys";

export function useCashVoucherOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "CV",
    queryKey: CashVoucherQueryKeys.all,
  });
}
