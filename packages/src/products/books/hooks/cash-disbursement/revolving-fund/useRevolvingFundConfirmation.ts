import { RevolvingFundStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type {
  RevolvingFundConfirmationAction,
  RevolvingFundStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";

type RevolvingFundConfirmationOptions = {
  approvalActions: {
    decide: (action: "approve" | "disapprove", transactionId: string, remarks: string) => Promise<boolean>;
  };
  approvalTransaction?: ApprovalTransactionApiRecord;
  hasApprovalSetup?: boolean;
  page: {
    save: (status: RevolvingFundStatus) => Promise<boolean>;
    updateStatus: (status: RevolvingFundStatus, reason?: string) => Promise<boolean>;
  };
};

export function useRevolvingFundConfirmation({ approvalActions, approvalTransaction, hasApprovalSetup, page }: RevolvingFundConfirmationOptions) {
  async function execute(action: RevolvingFundConfirmationAction, remarks = "") {
    if (action === "save") {
      const targetStatus = hasApprovalSetup ? RevolvingFundStatuses.ForApproval : RevolvingFundStatuses.Saved;
      return page.save(targetStatus);
    }
    if (action === "draft") return page.save(RevolvingFundStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      if (approvalTransaction?.canUpdateStatus) {
        return approvalActions.decide(action, approvalTransaction.id, remarks);
      }
    }

    const nextStatus = getRevolvingFundConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus, remarks) : false;
  }

  return { execute };
}

function getRevolvingFundConfirmationStatus(action: RevolvingFundConfirmationAction): RevolvingFundStatus | null {
  switch (action) {
    case "approve":
      return RevolvingFundStatuses.Saved;
    case "disapprove":
      return RevolvingFundStatuses.Disapproved;
    case "undoApproval":
    case "undoDisapproval":
    case "undoApprove":
    case "undoDisapprove":
      return RevolvingFundStatuses.ForApproval;
    case "returnDraft":
      return RevolvingFundStatuses.Draft;
    case "cancel":
      return RevolvingFundStatuses.Cancelled;
    default:
      return null;
  }
}
