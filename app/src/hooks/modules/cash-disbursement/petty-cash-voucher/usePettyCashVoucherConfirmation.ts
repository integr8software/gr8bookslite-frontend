import { PettyCashVoucherStatuses } from "@/app/src/constants/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { getPettyCashVoucherUncancelStatus } from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import type {
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherStatus,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";

type PettyCashVoucherConfirmationOptions = {
  approvalActions: {
    decide: (action: "approve" | "disapprove", transactionId: string, remarks: string) => Promise<boolean>;
  };
  approvalTransaction?: ApprovalTransactionApiRecord;
  page: {
    save: (status: PettyCashVoucherStatus) => Promise<boolean>;
    updateStatus: (status: PettyCashVoucherStatus) => Promise<boolean>;
  };
};

export function usePettyCashVoucherConfirmation({ approvalActions, approvalTransaction, page }: PettyCashVoucherConfirmationOptions) {
  async function execute(action: PettyCashVoucherConfirmationAction, remarks = "") {
    if (action === "save") return page.save(PettyCashVoucherStatuses.ForApproval);
    if (action === "draft") return page.save(PettyCashVoucherStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      if (!approvalTransaction?.canUpdateStatus) return false;
      return approvalActions.decide(action, approvalTransaction.id, remarks);
    }

    const nextStatus = getPettyCashVoucherConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus) : false;
  }

  return { execute };
}

function getPettyCashVoucherConfirmationStatus(action: PettyCashVoucherConfirmationAction): PettyCashVoucherStatus | null {
  switch (action) {
    case "undoApprove":
    case "undoDisapprove":
      return PettyCashVoucherStatuses.ForApproval;
    case "returnDraft":
    case "uncancelDraft":
      return PettyCashVoucherStatuses.Draft;
    case "cancel":
      return PettyCashVoucherStatuses.Cancelled;
    case "uncancelForApproval":
    case "uncancelSaved":
    case "uncancelDisapproved":
      return getPettyCashVoucherUncancelStatus(action);
    default:
      return null;
  }
}
