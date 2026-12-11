"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalDecision";
import { RequestForPaymentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";

export function useRequestForPaymentOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "RFP",
    queryKey: RequestForPaymentQueryKeys.all,
  });
}
