import { PettyCashReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";

type ConfirmationOptions = {
  approvalActions: {
    decide: (action: "approve" | "disapprove", transactionId: string, remarks: string) => Promise<boolean>;
  };
  approvalTransaction?: ApprovalTransactionApiRecord;
  hasApprovalSetup?: boolean;
  page: {
    save: (status: PettyCashReplenishmentStatus) => Promise<boolean>;
    updateStatus: (status: PettyCashReplenishmentStatus, reason?: string) => Promise<boolean>;
  };
};

export function usePettyCashReplenishmentConfirmation({ approvalActions, approvalTransaction, page }: ConfirmationOptions) {
  async function execute(action: PettyCashReplenishmentConfirmationAction, remarks = "") {
    if (action === "save") {
      // The backend decides For Approval or Approved from the approval rule matching the amount.
      return page.save(PettyCashReplenishmentStatuses.ForApproval);
    }
    if (action === "draft") return page.save(PettyCashReplenishmentStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      return approvalTransaction?.canUpdateStatus ? approvalActions.decide(action, approvalTransaction.id, remarks) : false;
    }

    const nextStatus = getConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus, remarks) : false;
  }

  return { execute };
}

function getConfirmationStatus(action: PettyCashReplenishmentConfirmationAction): PettyCashReplenishmentStatus | null {
  switch (action) {
    case "undoApproval":
    case "undoDisapproval":
    case "undoApprove":
    case "undoDisapprove":
      return PettyCashReplenishmentStatuses.ForApproval;
    case "returnDraft":
      return PettyCashReplenishmentStatuses.Draft;
    case "uncancel":
      return PettyCashReplenishmentStatuses.Draft;
    case "cancel":
      return PettyCashReplenishmentStatuses.Cancelled;
    default:
      return null;
  }
}
