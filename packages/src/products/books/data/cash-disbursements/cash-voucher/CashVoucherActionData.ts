import {
  CashVoucherFormModes,
  CashVoucherConfirmationDialogCopy,
  CashVoucherLink,
  CashVoucherStatuses,
  EditableCashVoucherStatuses,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { createCashVoucherFormValues } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import type {
  CashVoucherTransactionRecord,
  CashVoucherConfirmationAction,
  CashVoucherFormMode,
  CashVoucherRecord,
  CashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";

export function canEditCashVoucherStatus(status: CashVoucherStatus) {
  return EditableCashVoucherStatuses.includes(status);
}

export function canApproveCashVoucherStatus(status: CashVoucherStatus) {
  return status === CashVoucherStatuses.ForApproval;
}

export function canDisapproveCashVoucherStatus(status: CashVoucherStatus) {
  return status === CashVoucherStatuses.ForApproval;
}

export function canReturnToDraftCashVoucherStatus(status: CashVoucherStatus) {
  return status === CashVoucherStatuses.ForApproval || status === CashVoucherStatuses.Disapproved;
}

export function canUndoDisapprovalCashVoucherStatus(status: CashVoucherStatus) {
  return status === CashVoucherStatuses.Disapproved;
}

export function canCancelCashVoucherStatus(status: CashVoucherStatus) {
  return (
    status === CashVoucherStatuses.ForApproval ||
    status === CashVoucherStatuses.Posted ||
    status === CashVoucherStatuses.Disapproved
  );
}

export function canDeleteDraftCashVoucherStatus(status: CashVoucherStatus) {
  return status === CashVoucherStatuses.Draft;
}

export function getCashVoucherSubmitDialogCopy(mode: CashVoucherFormMode, status: CashVoucherStatus, recordLabel = "this cash voucher") {
  const action = mode === CashVoucherFormModes.Edit ? "update" : status === CashVoucherStatuses.Draft ? "draft" : "save";
  const isPlainSave = status === CashVoucherStatuses.Posted;
  const description = action === "update"
    ? `This will update ${recordLabel}.`
    : action === "draft"
      ? `This will save ${recordLabel} as draft.`
      : isPlainSave
        ? `This will save ${recordLabel}.`
        : `This will save and submit ${recordLabel}.`;

  const confirmLabel = isPlainSave && action === "save" ? "Save" : CashVoucherConfirmationDialogCopy[action].confirmLabel;

  return { ...CashVoucherConfirmationDialogCopy[action], confirmLabel, description };
}

export function getCashVoucherStatusDialogCopy(
  actionOrStatus: CashVoucherStatus | CashVoucherConfirmationAction,
  recordLabel: string,
  currentStatus?: CashVoucherStatus,
) {
  if (actionOrStatus === "deleteDraft") {
    return {
      ...CashVoucherConfirmationDialogCopy.deleteDraft,
      description: "This saved draft will be deleted and removed from the active draft list.",
    };
  }

  if (
    actionOrStatus === "returnDraft" ||
    (actionOrStatus === CashVoucherStatuses.Draft && currentStatus !== CashVoucherStatuses.Draft)
  ) {
    const cancelLabel = currentStatus ? `Keep ${currentStatus}` : "Keep Current Status";
    return {
      ...CashVoucherConfirmationDialogCopy.returnDraft,
      cancelLabel,
      description: "This transaction will be withdrawn from approval so you can edit and submit it again.",
    };
  }

  if (
    actionOrStatus === "undoDisapproval" ||
    actionOrStatus === "undoDisapprove" ||
    (actionOrStatus === CashVoucherStatuses.ForApproval && currentStatus === CashVoucherStatuses.Disapproved)
  ) {
    return {
      ...CashVoucherConfirmationDialogCopy.undoDisapproval,
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval for another review.`,
    };
  }

  if (actionOrStatus === "approve" || actionOrStatus === CashVoucherStatuses.Posted) {
    return {
      ...CashVoucherConfirmationDialogCopy.approve,
      description: `This will approve ${recordLabel}.`,
    };
  }

  if (actionOrStatus === "disapprove" || actionOrStatus === CashVoucherStatuses.Disapproved) {
    return {
      ...CashVoucherConfirmationDialogCopy.disapprove,
      description: `This will mark ${recordLabel} as Disapproved.`,
    };
  }

  return {
    ...CashVoucherConfirmationDialogCopy.cancel,
    description: "This transaction will be marked Cancelled and removed from active processing.",
  };
}

export function createInitialCashVoucherFormValues({
  transaction,
  voucher,
}: {
  mode: CashVoucherFormMode;
  transaction?: CashVoucherTransactionRecord;
  voucher?: CashVoucherRecord;
}) {
  return createCashVoucherFormValues(transaction, voucher);
}

export function canUpdateCashVoucherStatus(currentStatus: CashVoucherStatus, nextStatus: CashVoucherStatus) {
  if (currentStatus === CashVoucherStatuses.Cancelled) {
    return false;
  }

  if (currentStatus === CashVoucherStatuses.Posted) {
    return nextStatus === CashVoucherStatuses.Cancelled;
  }

  if (nextStatus === CashVoucherStatuses.Posted) {
    return canApproveCashVoucherStatus(currentStatus);
  }

  if (nextStatus === CashVoucherStatuses.Disapproved) {
    return canDisapproveCashVoucherStatus(currentStatus);
  }

  if (nextStatus === CashVoucherStatuses.Cancelled) {
    return canCancelCashVoucherStatus(currentStatus);
  }

  if (nextStatus === CashVoucherStatuses.ForApproval) {
    return currentStatus === CashVoucherStatuses.Disapproved;
  }

  if (nextStatus === CashVoucherStatuses.Draft) {
    return canReturnToDraftCashVoucherStatus(currentStatus);
  }

  return false;
}

export function createVoucherActionReturnLink(from: string | null, transactionId?: string) {
  if (from === "view" && transactionId) {
    return getCashVoucherViewLink(transactionId);
  }

  return CashVoucherLink;
}
