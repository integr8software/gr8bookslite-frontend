"use client";

import { canSetCashAdvanceApprovalAmount } from "@gr8books/frontend/products/books/data/approval-management/ApprovalTransactionData";
import { useCashAdvanceRowApproval } from "./useCashAdvanceRowApproval";
import type { CashAdvanceItem } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { useApprovalDecision, type ApprovalDecisionReference } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalDecision";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";

export function useCashAdvanceOverviewApproval(reference: ApprovalDecisionReference, items?: CashAdvanceItem[], loadRows = true, approvalAmountEnabled?: boolean) {
  const approval = useApprovalDecision({
    ...reference,
    moduleScope: "CA",
    queryKey: CashAdvanceQueryKeys.all,
  });
  const eligible = approval.canDecide && canSetCashAdvanceApprovalAmount(approval.transaction);
  const rows = useCashAdvanceRowApproval({ referenceId: reference.referenceId, enabled: eligible && loadRows, items, approvalAmountEnabled, disabled: approval.isPending });
  const canSetApprovedAmount = eligible && rows.approvalAmountEnabled;
  return {
    ...approval, ...rows, canSetApprovedAmount,
    resetApprovedAmount: rows.reset,
    decide: (action: "approve" | "disapprove", remarks: string, limitExceptionAcknowledged = false) => {
      if (action === "approve" && eligible && (rows.error || rows.isLoading)) return Promise.resolve(false);
      return approval.decide(action, remarks, action === "approve" && canSetApprovedAmount ? rows.cashAdvanceRows : undefined, { limitExceptionAcknowledged });
    },
  };
}
