import { RevolvingFundStatuses } from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { getRevolvingFundUncancelStatus } from "@/app/src/data/modules/cash-disbursement/revolving-fund/RevolvingFundData";
import type {
  RevolvingFundConfirmationAction,
  RevolvingFundStatus,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";

type RevolvingFundConfirmationOptions = {
  approvalActions: {
    decide: (action: "approve" | "disapprove", transactionId: string, remarks: string) => Promise<boolean>;
  };
  approvalTransaction?: ApprovalTransactionApiRecord;
  page: {
    save: (status: RevolvingFundStatus) => Promise<boolean>;
    updateStatus: (status: RevolvingFundStatus) => Promise<boolean>;
  };
};

export function useRevolvingFundConfirmation({ approvalActions, approvalTransaction, page }: RevolvingFundConfirmationOptions) {
  async function execute(action: RevolvingFundConfirmationAction, remarks = "") {
    if (action === "save") return page.save(RevolvingFundStatuses.ForApproval);
    if (action === "draft") return page.save(RevolvingFundStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      if (!approvalTransaction?.canUpdateStatus) return false;
      return approvalActions.decide(action, approvalTransaction.id, remarks);
    }

    const nextStatus = getRevolvingFundConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus) : false;
  }

  return { execute };
}

function getRevolvingFundConfirmationStatus(action: RevolvingFundConfirmationAction): RevolvingFundStatus | null {
  switch (action) {
    case "returnDraft":
    case "uncancelDraft":
      return RevolvingFundStatuses.Draft;
    case "cancel":
      return RevolvingFundStatuses.Cancelled;
    case "uncancelForApproval":
    case "uncancelSaved":
    case "uncancelDisapproved":
      return getRevolvingFundUncancelStatus(action);
    default:
      return null;
  }
}
