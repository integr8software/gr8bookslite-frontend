import toast from "react-hot-toast";
import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import {
  RequestForPaymentModuleCode,
  RequestForPaymentStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import {
  createRequestForPaymentVoucherQuery,
  getRequestForPaymentVoucherLabel,
} from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentProcessData";
import type {
  RequestForPaymentRecord,
  RequestForPaymentVoucherType,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";

/** Opens the Cash or Disbursement Voucher that pays a saved request, or explains why it cannot be paid yet. */
export function openRequestForPaymentVoucher(
  saved: RequestForPaymentRecord,
  voucherType: RequestForPaymentVoucherType,
  navigate: (href: string) => void,
) {
  if (saved.status === RequestForPaymentStatuses.draft) {
    toast.error(`Submit Request for Payment ${saved.transactionNo} before creating a voucher.`);
    return;
  }
  if (saved.status === RequestForPaymentStatuses.cancelled || saved.status === RequestForPaymentStatuses.disapproved) {
    toast.error(`Request for Payment ${saved.transactionNo} is ${saved.status} and cannot be paid.`);
    return;
  }
  const voucherLabel = getRequestForPaymentVoucherLabel(voucherType);
  if (saved.status === RequestForPaymentStatuses.closed || (saved.balanceAmount !== undefined && saved.amount > 0 && saved.balanceAmount <= 0)) {
    toast.error(`Request for Payment ${saved.transactionNo} is already fully paid.`);
    return;
  }
  if (saved.allowedVoucherTypes && !saved.allowedVoucherTypes.includes(voucherType)) {
    toast.error(`Request for Payment ${saved.transactionNo} is not paid by a ${voucherLabel}.`);
    return;
  }
  const target = `${voucherType === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${createRequestForPaymentVoucherQuery(saved)}`;
  if (saved.status === RequestForPaymentStatuses.approved) {
    navigate(target);
    return;
  }
  showApprovalRequiredToast({
    moduleCode: RequestForPaymentModuleCode,
    moduleLabel: "Request for Payment",
    documentNo: saved.transactionNo,
    referenceId: saved.id,
    returnTo: target,
    navigate,
  });
}
