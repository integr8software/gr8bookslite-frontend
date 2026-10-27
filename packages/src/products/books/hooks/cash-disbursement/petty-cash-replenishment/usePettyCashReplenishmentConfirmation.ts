import { PettyCashReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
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

export function usePettyCashReplenishmentConfirmation({ approvalActions, approvalTransaction, hasApprovalSetup, page }: ConfirmationOptions) {
  async function execute(action: PettyCashReplenishmentConfirmationAction, remarks = "") {
    if (action === "save") {
      return page.save(hasApprovalSetup ? PettyCashReplenishmentStatuses.ForApproval : PettyCashReplenishmentStatuses.Saved);
    }
    if (action === "draft") return page.save(PettyCashReplenishmentStatuses.Draft);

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

function getConfirmationStatus(action: PettyCashReplenishmentConfirmationAction): PettyCashReplenishmentStatus | null {
  switch (action) {
    case "approve":
      return PettyCashReplenishmentStatuses.Saved;
    case "disapprove":
      return PettyCashReplenishmentStatuses.Disapproved;
    case "undoApproval":
    case "undoDisapproval":
    case "undoApprove":
    case "undoDisapprove":
      return PettyCashReplenishmentStatuses.ForApproval;
    case "returnDraft":
      return PettyCashReplenishmentStatuses.Draft;
    case "cancel":
      return PettyCashReplenishmentStatuses.Cancelled;
    default:
      return null;
  }
}
