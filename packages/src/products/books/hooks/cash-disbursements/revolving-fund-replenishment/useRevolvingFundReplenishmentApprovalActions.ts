import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import {
  ApproveApprovalTransaction,
  DisapproveApprovalTransaction,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { RevolvingFundReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

type ApprovalDecision = "approve" | "disapprove";

export function useRevolvingFundReplenishmentApprovalActions() {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const decisionMutation = useMutation({
    mutationFn: async ({ action, remarks, transactionId }: { action: ApprovalDecision; remarks: string; transactionId: string }) => {
      const payload = { transactionId, data: { remarks: remarks.trim() || null } };
      return action === "approve" ? ApproveApprovalTransaction(payload) : DisapproveApprovalTransaction(payload);
    },
    onSuccess: async (updatedTransaction, { action }) => {
      queryClient.setQueryData(
        ApprovalManagementQueryKeys.transactions(activeCompanyId),
        (transactions: ApprovalTransactionApiRecord[] = []) =>
          transactions.map((transaction) => (transaction.id === updatedTransaction.id ? updatedTransaction : transaction)),
      );
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ApprovalManagementQueryKeys.transactionHistory(updatedTransaction.moduleScope, updatedTransaction.referenceId),
        }),
        queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.auditTrail(updatedTransaction.referenceId) }),
        queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.all }),
      ]);
      toast.success(action === "approve" ? "Transaction approved." : "Transaction disapproved.");
    },
    onError: (error, { action }) => {
      toast.error(getApiErrorMessage(error, action === "approve" ? "Could not approve this transaction." : "Could not disapprove this transaction."));
    },
  });

  async function decide(action: ApprovalDecision, transactionId: string, remarks: string) {
    try {
      await decisionMutation.mutateAsync({ action, remarks, transactionId });
      return true;
    } catch {
      return false;
    }
  }

  return { decide, isPending: decisionMutation.isPending };
}
