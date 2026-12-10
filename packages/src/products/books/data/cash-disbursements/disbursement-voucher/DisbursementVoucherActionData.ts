import {
  DisbursementVoucherLink,
  DisbursementVoucherStatuses,
  canApproveDisbursementVoucherStatus,
  canCancelDisbursementVoucherStatus,
  canDisapproveDisbursementVoucherStatus,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { createDisbursementVoucherFormValues } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import type {
  DisbursementTransactionRecord,
  DisbursementVoucherActionMode,
  DisbursementVoucherRecord,
  DisbursementVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";

export function createInitialDisbursementVoucherFormValues({
  transaction,
  voucher,
}: {
  mode: DisbursementVoucherActionMode;
  transaction?: DisbursementTransactionRecord;
  voucher?: DisbursementVoucherRecord;
}) {
  return createDisbursementVoucherFormValues(transaction, voucher);
}

export function canUpdateDisbursementVoucherStatus(currentStatus: DisbursementVoucherStatus, nextStatus: DisbursementVoucherStatus) {
  // Cancelled and Posted are final on the backend; a posted voucher needs Void or Reverse.
  if (currentStatus === DisbursementVoucherStatuses.Cancelled || currentStatus === DisbursementVoucherStatuses.Posted) {
    return false;
  }

  if (nextStatus === DisbursementVoucherStatuses.Posted) {
    return canApproveDisbursementVoucherStatus(currentStatus);
  }

  if (nextStatus === DisbursementVoucherStatuses.Disapproved) {
    return canDisapproveDisbursementVoucherStatus(currentStatus);
  }

  if (nextStatus === DisbursementVoucherStatuses.Cancelled) {
    return canCancelDisbursementVoucherStatus(currentStatus);
  }

  if (nextStatus === DisbursementVoucherStatuses.ForApproval) {
    return currentStatus === DisbursementVoucherStatuses.Disapproved;
  }

  if (nextStatus === DisbursementVoucherStatuses.Draft) {
    return (
      currentStatus === DisbursementVoucherStatuses.ForApproval ||
      currentStatus === DisbursementVoucherStatuses.Disapproved
    );
  }

  return false;
}

export function createVoucherActionReturnLink(from: string | null, transactionId?: string) {
  if (from === "view" && transactionId) {
    return getDisbursementVoucherViewLink(transactionId);
  }

  return DisbursementVoucherLink;
}
