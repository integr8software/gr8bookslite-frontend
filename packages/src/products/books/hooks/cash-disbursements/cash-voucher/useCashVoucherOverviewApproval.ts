"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalDecision";
import { CashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-voucher/CashVoucherQueryKeys";

export function useCashVoucherOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "CV",
    queryKey: CashVoucherQueryKeys.all,
  });
}
