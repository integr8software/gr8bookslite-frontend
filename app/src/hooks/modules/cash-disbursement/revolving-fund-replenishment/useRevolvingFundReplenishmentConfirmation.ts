import { RevolvingFundReplenishmentStatuses } from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentStatus,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";

type ConfirmationOptions = {
  approvalActions: {
    decide: (action: "approve" | "disapprove", transactionId: string, remarks: string) => Promise<boolean>;
  };
  approvalTransaction?: ApprovalTransactionApiRecord;
  page: {
    save: (status: RevolvingFundReplenishmentStatus) => Promise<boolean>;
    updateStatus: (status: RevolvingFundReplenishmentStatus) => Promise<boolean>;
  };
};

export function useRevolvingFundReplenishmentConfirmation({ approvalActions, approvalTransaction, page }: ConfirmationOptions) {
  async function execute(action: RevolvingFundReplenishmentConfirmationAction, remarks = "") {
    if (action === "save") return page.save(RevolvingFundReplenishmentStatuses.ForApproval);
    if (action === "draft") return page.save(RevolvingFundReplenishmentStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      if (!approvalTransaction?.canUpdateStatus) return false;
      return approvalActions.decide(action, approvalTransaction.id, remarks);
    }

    const nextStatus = getConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus) : false;
  }

  return { execute };
}

function getConfirmationStatus(action: RevolvingFundReplenishmentConfirmationAction): RevolvingFundReplenishmentStatus | null {
  switch (action) {
    case "undoApprove":
    case "undoDisapprove":
    case "uncancelForApproval":
      return RevolvingFundReplenishmentStatuses.ForApproval;
    case "returnDraft":
    case "uncancelDraft":
      return RevolvingFundReplenishmentStatuses.Draft;
    case "cancel":
      return RevolvingFundReplenishmentStatuses.Cancelled;
    case "uncancelSaved":
      return RevolvingFundReplenishmentStatuses.Saved;
    case "uncancelDisapproved":
      return RevolvingFundReplenishmentStatuses.Disapproved;
    default:
      return null;
  }
}
