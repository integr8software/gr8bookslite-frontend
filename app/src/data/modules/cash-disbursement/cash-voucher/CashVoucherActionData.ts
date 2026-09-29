import {
  CashVoucherFormModes,
  CashVoucherConfirmationDialogCopy,
  CashVoucherLink,
  CashVoucherStatuses,
  EditableCashVoucherStatuses,
  getCashVoucherViewLink,
} from "@/app/src/constants/modules/cash-disbursement/cash-voucher/CashVoucherConstants";
import { createCashVoucherFormValues } from "@/app/src/data/modules/cash-disbursement/cash-voucher/CashVoucherData";
import type {
  CashVoucherTransactionRecord,
  CashVoucherFormMode,
  CashVoucherRecord,
  CashVoucherStatus,
} from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherTypes";

export function canEditCashVoucherStatus(status: CashVoucherStatus) {
  return EditableCashVoucherStatuses.includes(status);
}

export function canApproveCashVoucherStatus(status: CashVoucherStatus) {
  return status === CashVoucherStatuses.ForApproval || status === CashVoucherStatuses.Posted;
}

export function canDisapproveCashVoucherStatus(status: CashVoucherStatus) {
  return status === CashVoucherStatuses.ForApproval || status === CashVoucherStatuses.Disapproved;
}

export function canCancelCashVoucherStatus(status: CashVoucherStatus) {
  return status === CashVoucherStatuses.Draft || status === CashVoucherStatuses.ForApproval || status === CashVoucherStatuses.Cancelled;
}

export function getCashVoucherSubmitDialogCopy(mode: CashVoucherFormMode, status: CashVoucherStatus, recordLabel = "this cash voucher") {
  const action = mode === CashVoucherFormModes.Edit ? "update" : status === CashVoucherStatuses.Draft ? "draft" : "save";
  const description = action === "update"
    ? `This will update ${recordLabel}.`
    : action === "draft"
      ? `This will save ${recordLabel} as draft.`
      : `This will save and submit ${recordLabel}.`;

  return { ...CashVoucherConfirmationDialogCopy[action], description };
}

export function getCashVoucherStatusDialogCopy(status: CashVoucherStatus, recordLabel: string, currentStatus?: CashVoucherStatus) {
  if (status === CashVoucherStatuses.ForApproval && currentStatus === CashVoucherStatuses.Posted) {
    return {
      ...CashVoucherConfirmationDialogCopy.undoApprove,
      description: `This will undo the approval of ${recordLabel} and return it to For Approval.`,
    };
  }

  if (status === CashVoucherStatuses.ForApproval && currentStatus === CashVoucherStatuses.Disapproved) {
    return {
      ...CashVoucherConfirmationDialogCopy.undoDisapprove,
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval.`,
    };
  }

  if (currentStatus === CashVoucherStatuses.Cancelled) {
    return {
      ...CashVoucherConfirmationDialogCopy.undoCancel,
      description: `This will undo the cancellation of ${recordLabel}.`,
    };
  }

  if (status === CashVoucherStatuses.Posted) {
    return {
      ...CashVoucherConfirmationDialogCopy.approve,
      description: `This will approve ${recordLabel} and update its status to Posted.`,
    };
  }

  if (status === CashVoucherStatuses.Disapproved) {
    return {
      ...CashVoucherConfirmationDialogCopy.disapprove,
      description: `This will mark ${recordLabel} as Disapproved.`,
    };
  }

  return {
    ...CashVoucherConfirmationDialogCopy.cancel,
    description: `This will mark ${recordLabel} as Cancelled.`,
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
    return (
      currentStatus === CashVoucherStatuses.Posted ||
      currentStatus === CashVoucherStatuses.Disapproved ||
      currentStatus === CashVoucherStatuses.Cancelled
    );
  }

  if (
    nextStatus === CashVoucherStatuses.Draft &&
    (currentStatus === CashVoucherStatuses.Posted || currentStatus === CashVoucherStatuses.Disapproved)
  ) {
    return true;
  }

  if (nextStatus === CashVoucherStatuses.Draft) {
    return currentStatus === CashVoucherStatuses.Cancelled;
  }

  return false;
}

export function createVoucherActionReturnLink(from: string | null, transactionId?: string) {
  if (from === "view" && transactionId) {
    return getCashVoucherViewLink(transactionId);
  }

  return CashVoucherLink;
}
