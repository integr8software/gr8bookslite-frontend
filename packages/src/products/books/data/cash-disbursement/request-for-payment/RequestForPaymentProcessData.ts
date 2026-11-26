import type { ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import type {
  RequestForPaymentRecord,
  RequestForPaymentVoucherType,
} from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { PaymentTypeClassification } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";

export const RequestForPaymentTrackerCode = "RFP";
export const RequestForPaymentPaymentStepCode = "PAY";

const VoucherLabels: Record<RequestForPaymentVoucherType, string> = { CV: "Cash Voucher", DV: "Disbursement Voucher" };

/**
 * Same rule as the backend: Allow Partial Payments on or no Payment Method → CV or DV;
 * a Payment Method classified Cash → CV only; any other Payment Method → DV only.
 */
export function getRequestForPaymentAllowedVoucherTypes(input: {
  allowPartialPayments: boolean;
  paymentClassification?: PaymentTypeClassification | null;
}): RequestForPaymentVoucherType[] {
  if (input.allowPartialPayments || !input.paymentClassification) return ["CV", "DV"];
  return input.paymentClassification === "Cash" ? ["CV"] : ["DV"];
}

export function getRequestForPaymentVoucherLabel(type: RequestForPaymentVoucherType) {
  return VoucherLabels[type];
}

/** Process flow: Request for Payment → Payment (choose Cash or Disbursement Voucher). */
export function createRequestForPaymentTrackerSteps(input: {
  documentNo: string;
  recordHref?: string;
  allowedVoucherTypes: RequestForPaymentVoucherType[];
  record?: Pick<RequestForPaymentRecord, "id" | "status" | "balanceAmount" | "amount"> | null;
  addLinks: Record<RequestForPaymentVoucherType, string>;
}): ModuleTransactionTrackerStep[] {
  const isFullyPaid =
    input.record?.status === "Closed" ||
    (input.record !== undefined && input.record !== null && input.record.balanceAmount !== undefined && input.record.amount > 0 && input.record.balanceAmount <= 0);
  const payment: ModuleTransactionTrackerStep = isFullyPaid
    ? { code: RequestForPaymentPaymentStepCode, label: "Payment", documentNo: "Fully paid" }
    : input.allowedVoucherTypes.length === 1
      ? {
          code: input.allowedVoucherTypes[0],
          label: getRequestForPaymentVoucherLabel(input.allowedVoucherTypes[0]),
          documentNo: "Create voucher",
          href: input.addLinks[input.allowedVoucherTypes[0]],
        }
      : {
          code: RequestForPaymentPaymentStepCode,
          label: "Payment",
          documentNo: "Choose voucher",
          choices: input.allowedVoucherTypes.map((type) => ({ code: type, label: getRequestForPaymentVoucherLabel(type), href: input.addLinks[type] })),
        };
  return [{ code: RequestForPaymentTrackerCode, label: "Request for Payment", documentNo: input.documentNo, href: input.recordHref }, payment];
}

/** Query string the CV/DV add page reads to copy the request automatically. */
export function createRequestForPaymentVoucherQuery(record: { id: string; transactionNo: string }) {
  return new URLSearchParams({ sourceRfpId: record.id, sourceRfpNo: record.transactionNo }).toString();
}
