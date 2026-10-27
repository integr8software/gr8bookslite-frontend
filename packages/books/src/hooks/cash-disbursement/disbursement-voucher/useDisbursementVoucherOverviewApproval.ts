"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/books/hooks/approval-management/useApprovalDecision";
import { DisbursementVoucherQueryKeys } from "@gr8books/books/services/cash-disbursement/disbursement-voucher/DisbursementVoucherQueryKeys";

export function useDisbursementVoucherOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "DV",
    queryKey: DisbursementVoucherQueryKeys.all,
  });
}
