import { RevolvingFundStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import type {
  RevolvingFundConfirmationAction,
  RevolvingFundStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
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

export function useRevolvingFundConfirmation({ approvalActions, approvalTransaction, page }: RevolvingFundConfirmationOptions) {
  async function execute(action: RevolvingFundConfirmationAction, remarks = "") {
    if (action === "save") {
      // The backend decides For Approval or Approved from the approval rule matching the amount.
      const targetStatus = RevolvingFundStatuses.ForApproval;
      return page.save(targetStatus);
    }
    if (action === "draft") return page.save(RevolvingFundStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      return approvalTransaction?.canUpdateStatus ? approvalActions.decide(action, approvalTransaction.id, remarks) : false;
    }

    const nextStatus = getRevolvingFundConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus, remarks) : false;
  }

  return { execute };
}

function getRevolvingFundConfirmationStatus(action: RevolvingFundConfirmationAction): RevolvingFundStatus | null {
  switch (action) {
    case "undoApproval":
    case "undoDisapproval":
    case "undoApprove":
    case "undoDisapprove":
      return RevolvingFundStatuses.ForApproval;
    case "returnDraft":
      return RevolvingFundStatuses.Draft;
    case "uncancel":
      return RevolvingFundStatuses.Draft;
    case "cancel":
      return RevolvingFundStatuses.Cancelled;
    default:
      return null;
  }
}
