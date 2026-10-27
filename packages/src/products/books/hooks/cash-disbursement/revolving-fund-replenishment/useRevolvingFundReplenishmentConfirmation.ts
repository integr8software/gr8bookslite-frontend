import { RevolvingFundReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";

type ConfirmationOptions = {
  approvalActions: {
    decide: (action: "approve" | "disapprove", transactionId: string, remarks: string) => Promise<boolean>;
  };
  approvalTransaction?: ApprovalTransactionApiRecord;
  hasApprovalSetup?: boolean;
  page: {
    save: (status: RevolvingFundReplenishmentStatus) => Promise<boolean>;
    updateStatus: (status: RevolvingFundReplenishmentStatus, reason?: string) => Promise<boolean>;
  };
};

export function useRevolvingFundReplenishmentConfirmation({ approvalActions, approvalTransaction, hasApprovalSetup, page }: ConfirmationOptions) {
  async function execute(action: RevolvingFundReplenishmentConfirmationAction, remarks = "") {
    if (action === "save") {
      const targetStatus = hasApprovalSetup ? RevolvingFundReplenishmentStatuses.ForApproval : RevolvingFundReplenishmentStatuses.Saved;
      return page.save(targetStatus);
    }
    if (action === "draft") return page.save(RevolvingFundReplenishmentStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      if (approvalTransaction?.canUpdateStatus) {
        return approvalActions.decide(action, approvalTransaction.id, remarks);
      }
    }

    const nextStatus = getConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus, remarks) : false;
  }

  return { execute };
}

function getConfirmationStatus(action: RevolvingFundReplenishmentConfirmationAction): RevolvingFundReplenishmentStatus | null {
  switch (action) {
    case "approve":
      return RevolvingFundReplenishmentStatuses.Saved;
    case "disapprove":
      return RevolvingFundReplenishmentStatuses.Disapproved;
    case "undoApproval":
    case "undoDisapproval":
    case "undoApprove":
    case "undoDisapprove":
      return RevolvingFundReplenishmentStatuses.ForApproval;
    case "returnDraft":
      return RevolvingFundReplenishmentStatuses.Draft;
    case "cancel":
      return RevolvingFundReplenishmentStatuses.Cancelled;
    default:
      return null;
  }
}
