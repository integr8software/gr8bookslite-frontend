"use client";

import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/books/hooks/approval-management/useApprovalDecision";
import { RequestForPaymentQueryKeys } from "@gr8books/books/services/cash-disbursement/request-for-payment/RequestForPaymentService";

export function useRequestForPaymentOverviewApproval(reference: ApprovalDecisionReference) {
  return useApprovalDecision({
    ...reference,
    moduleScope: "RFP",
    queryKey: RequestForPaymentQueryKeys.all,
  });
}
