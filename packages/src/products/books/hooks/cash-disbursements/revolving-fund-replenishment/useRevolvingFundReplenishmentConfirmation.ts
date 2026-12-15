import { RevolvingFundReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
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

export function useRevolvingFundReplenishmentConfirmation({ approvalActions, approvalTransaction, page }: ConfirmationOptions) {
  async function execute(action: RevolvingFundReplenishmentConfirmationAction, remarks = "") {
    if (action === "save") {
      // The backend decides For Approval or Approved from the approval rule matching the amount.
      const targetStatus = RevolvingFundReplenishmentStatuses.ForApproval;
      return page.save(targetStatus);
    }
    if (action === "draft") return page.save(RevolvingFundReplenishmentStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      return approvalTransaction?.canUpdateStatus ? approvalActions.decide(action, approvalTransaction.id, remarks) : false;
    }

    const nextStatus = getConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus, remarks) : false;
  }

  return { execute };
}

function getConfirmationStatus(action: RevolvingFundReplenishmentConfirmationAction): RevolvingFundReplenishmentStatus | null {
  switch (action) {
    case "undoApproval":
    case "undoDisapproval":
    case "undoApprove":
    case "undoDisapprove":
      return RevolvingFundReplenishmentStatuses.ForApproval;
    case "returnDraft":
      return RevolvingFundReplenishmentStatuses.Draft;
    case "uncancel":
      return RevolvingFundReplenishmentStatuses.Draft;
    case "cancel":
      return RevolvingFundReplenishmentStatuses.Cancelled;
    default:
      return null;
  }
}
