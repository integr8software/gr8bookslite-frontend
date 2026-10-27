import { PettyCashVoucherStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";

type PettyCashVoucherConfirmationOptions = {
  approvalActions: {
    decide: (action: "approve" | "disapprove", transactionId: string, remarks: string) => Promise<boolean>;
  };
  approvalTransaction?: ApprovalTransactionApiRecord;
  hasApprovalSetup?: boolean;
  page: {
    save: (status: PettyCashVoucherStatus) => Promise<boolean>;
    updateStatus: (status: PettyCashVoucherStatus, reason?: string) => Promise<boolean>;
  };
};

export function usePettyCashVoucherConfirmation({ approvalActions, approvalTransaction, hasApprovalSetup, page }: PettyCashVoucherConfirmationOptions) {
  async function execute(action: PettyCashVoucherConfirmationAction, remarks = "") {
    if (action === "save") {
      return page.save(hasApprovalSetup ? PettyCashVoucherStatuses.ForApproval : PettyCashVoucherStatuses.Saved);
    }
    if (action === "draft") return page.save(PettyCashVoucherStatuses.Draft);

    if (action === "approve" || action === "disapprove") {
      if (approvalTransaction?.canUpdateStatus) {
        return approvalActions.decide(action, approvalTransaction.id, remarks);
      }
    }

    const nextStatus = getPettyCashVoucherConfirmationStatus(action);
    return nextStatus ? page.updateStatus(nextStatus, remarks) : false;
  }

  return { execute };
}

function getPettyCashVoucherConfirmationStatus(action: PettyCashVoucherConfirmationAction): PettyCashVoucherStatus | null {
  switch (action) {
    case "approve":
      return PettyCashVoucherStatuses.Saved;
    case "disapprove":
      return PettyCashVoucherStatuses.Disapproved;
    case "returnDraft":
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
