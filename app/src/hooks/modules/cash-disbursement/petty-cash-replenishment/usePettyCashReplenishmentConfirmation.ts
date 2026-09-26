import { PettyCashReplenishmentStatuses } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentStatus,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";

type ConfirmationOptions = {
  approvalActions: {
    decide: (action: "approve" | "disapprove", transactionId: string, remarks: string) => Promise<boolean>;
  };
  approvalTransaction?: ApprovalTransactionApiRecord;
  page: {
    save: (status: PettyCashReplenishmentStatus) => Promise<boolean>;
    updateStatus: (status: PettyCashReplenishmentStatus) => Promise<boolean>;
  };
};

export function usePettyCashReplenishmentConfirmation({ approvalActions, approvalTransaction, page }: ConfirmationOptions) {
  async function execute(action: PettyCashReplenishmentConfirmationAction, remarks = "") {
    if (action === "save") return page.save(PettyCashReplenishmentStatuses.ForApproval);
    if (action === "draft") return page.save(PettyCashReplenishmentStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      if (!approvalTransaction?.canUpdateStatus) return false;
      return approvalActions.decide(action, approvalTransaction.id, remarks);
    }

    const nextStatus = getConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus) : false;
  }

  return { execute };
}

function getConfirmationStatus(action: PettyCashReplenishmentConfirmationAction): PettyCashReplenishmentStatus | null {
  switch (action) {
    case "undoApprove":
    case "undoDisapprove":
    case "uncancelForApproval":
      return PettyCashReplenishmentStatuses.ForApproval;
    case "returnDraft":
    case "uncancelDraft":
      return PettyCashReplenishmentStatuses.Draft;
    case "cancel":
      return PettyCashReplenishmentStatuses.Cancelled;
    case "uncancelSaved":
      return PettyCashReplenishmentStatuses.Saved;
    case "uncancelDisapproved":
      return PettyCashReplenishmentStatuses.Disapproved;
    default:
      return null;
  }
}
