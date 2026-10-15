import {
  DisbursementVoucherLink,
  DisbursementVoucherStatuses,
  canApproveDisbursementVoucherStatus,
  canCancelDisbursementVoucherStatus,
  canDisapproveDisbursementVoucherStatus,
  getDisbursementVoucherViewLink,
} from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { createDisbursementVoucherFormValues } from "@/app/src/products/accounting/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import type {
  DisbursementTransactionRecord,
  DisbursementVoucherActionMode,
  DisbursementVoucherRecord,
  DisbursementVoucherStatus,
} from "@/app/src/products/accounting/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";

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
  if (currentStatus === DisbursementVoucherStatuses.Cancelled) {
    return false;
  }

  if (currentStatus === DisbursementVoucherStatuses.Posted) {
    return nextStatus === DisbursementVoucherStatuses.Cancelled;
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
