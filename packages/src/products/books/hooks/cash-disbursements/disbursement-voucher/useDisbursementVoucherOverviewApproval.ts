"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalDecision";
import { DisbursementVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/disbursement-voucher/DisbursementVoucherQueryKeys";

export function useDisbursementVoucherOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "DV",
    queryKey: DisbursementVoucherQueryKeys.all,
  });
}
