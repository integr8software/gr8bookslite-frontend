import { PettyCashVoucherStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";

type PettyCashVoucherConfirmationOptions = {
  approvalActions: {
    decide: (action: "approve" | "disapprove", transactionId: string, remarks: string) => Promise<boolean>;
  };
  approvalTransaction?: ApprovalTransactionApiRecord;
  hasApprovalSetup?: boolean;
  page: {
    save: (status: PettyCashVoucherStatus) => Promise<boolean>;
    saveAndReleaseCash: () => Promise<boolean>;
    updateStatus: (status: PettyCashVoucherStatus, reason?: string) => Promise<boolean>;
  };
};

export function usePettyCashVoucherConfirmation({ approvalActions, approvalTransaction, page }: PettyCashVoucherConfirmationOptions) {
  async function execute(action: PettyCashVoucherConfirmationAction, remarks = "") {
    if (action === "save") {
      // The backend decides For Approval or Approved from the approval rule matching the amount.
      return page.save(PettyCashVoucherStatuses.ForApproval);
    }
    if (action === "draft") return page.save(PettyCashVoucherStatuses.Draft);
    if (action === "saveRelease") return page.saveAndReleaseCash();

    if (action === "approve" || action === "disapprove") {
      return approvalTransaction?.canUpdateStatus ? approvalActions.decide(action, approvalTransaction.id, remarks) : false;
    }

    const nextStatus = getPettyCashVoucherConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus, remarks) : false;
  }

  return { execute };
}

function getPettyCashVoucherConfirmationStatus(action: PettyCashVoucherConfirmationAction): PettyCashVoucherStatus | null {
  switch (action) {
    case "returnDraft":
      return PettyCashVoucherStatuses.Draft;
    case "uncancel":
      return PettyCashVoucherStatuses.Draft;
    case "undoApproval":
    case "undoDisapproval":
      return PettyCashVoucherStatuses.ForApproval;
    case "cancel":
      return PettyCashVoucherStatuses.Cancelled;
    default:
      return null;
  }
}
