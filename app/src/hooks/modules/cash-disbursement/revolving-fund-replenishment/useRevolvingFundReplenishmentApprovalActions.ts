import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  ApproveApprovalTransaction,
  DisapproveApprovalTransaction,
} from "@/app/src/services/modules/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@/app/src/services/modules/approval-management/ApprovalManagementQueryKeys";
import { RevolvingFundReplenishmentQueryKeys } from "@/app/src/services/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";
import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";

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
          queryKey: ["approval-management", "transaction-history", updatedTransaction.moduleScope, updatedTransaction.referenceId],
        }),
        queryClient.invalidateQueries({ queryKey: ["revolving-fund-replenishment", "audit-trail", updatedTransaction.referenceId] }),
        queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.all }),
      ]);
      toast.success(action === "approve" ? "Transaction approved." : "Transaction disapproved.");
    },
    onError: (_error, { action }) => {
      toast.error(action === "approve" ? "Could not approve this transaction." : "Could not disapprove this transaction.");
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
