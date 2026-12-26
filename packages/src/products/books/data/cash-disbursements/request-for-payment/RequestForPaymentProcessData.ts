import type { ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import { formatRequestForPaymentAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData";
import type {
  RequestForPaymentRecord,
  RequestForPaymentVoucherReference,
  RequestForPaymentVoucherType,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import type { PaymentTypeClassification } from "@gr8books/frontend/products/books/types/financial-setup/payment-methods/PaymentTypeTypes";

export const RequestForPaymentTrackerCode = "RFP";
export const RequestForPaymentPaymentStepCode = "PAY";

const VoucherLabels: Record<RequestForPaymentVoucherType, string> = { CV: "Cash Voucher", DV: "Disbursement Voucher" };
const PayingVoucherLabels: Record<RequestForPaymentVoucherReference["type"], string> = { ...VoucherLabels, PCV: "Petty Cash Voucher" };
const PayingVoucherViewLinks: Record<RequestForPaymentVoucherReference["type"], (id: string) => string> = {
  CV: getCashVoucherViewLink,
  DV: getDisbursementVoucherViewLink,
  PCV: getPettyCashVoucherViewLink,
};

/** "FOR_APPROVAL" → "For Approval". */
const formatVoucherStatus = (status: string) =>
  status.toLowerCase().split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

export function getRequestForPaymentAllowedVoucherTypes(input: {
  paymentClassification?: PaymentTypeClassification | null;
}): RequestForPaymentVoucherType[] {
  if (!input.paymentClassification) return ["CV", "DV"];
  return input.paymentClassification === "Cash" ? ["CV"] : ["DV"];
}

/** Reference rows for the vouchers paying a request, in the order the server lists them (creation order). */
export function createRequestForPaymentVoucherReferenceRows(vouchers: RequestForPaymentVoucherReference[] = []): ModuleReferenceRow[] {
  return vouchers.map((voucher) => ({
    moduleRefNo: voucher.transactionNo,
    sourceModule: PayingVoucherLabels[voucher.type],
    amount: formatRequestForPaymentAmount(voucher.amount),
    referenceDate: voucher.documentDate ? formatTransactionDisplayDate(voucher.documentDate) : undefined,
    href: PayingVoucherViewLinks[voucher.type](voucher.id),
  }));
}

export function getRequestForPaymentVoucherLabel(type: RequestForPaymentVoucherType) {
  return VoucherLabels[type];
}

/**
 * Process flow: Request for Payment → Payment. Before any voucher, Payment offers Cash or Disbursement Voucher.
 * Once vouchers exist, Payment shows them (one voucher links directly; several open a menu), and a request
 * with balance left also offers another voucher for that balance, as a partially released Cash Advance does.
 */
export function createRequestForPaymentTrackerSteps(input: {
  documentNo: string;
  recordHref?: string;
  allowedVoucherTypes: RequestForPaymentVoucherType[];
  record?: Pick<RequestForPaymentRecord, "id" | "transactionNo" | "status" | "balanceAmount" | "amount" | "currency" | "nextPaymentSchedule" | "vouchers"> | null;
  addLinks: Record<RequestForPaymentVoucherType, string>;
}): ModuleTransactionTrackerStep[] {
  const isFullyPaid =
    input.record?.status === "Closed" ||
    (input.record !== undefined && input.record !== null && input.record.balanceAmount !== undefined && input.record.amount > 0 && input.record.balanceAmount <= 0);
  const isNotPayable = input.record?.status === "Cancelled" || input.record?.status === "Disapproved";
  const vouchers = input.record?.vouchers ?? [];
  const requestStep: ModuleTransactionTrackerStep = { code: RequestForPaymentTrackerCode, label: "Request for Payment", documentNo: input.documentNo, href: input.recordHref };
  if (input.record && vouchers.length > 0) {
    const record = input.record;
    const references = vouchers.map((voucher) => ({
      label: [
        `${PayingVoucherLabels[voucher.type]} ${voucher.transactionNo}`,
        `${record.currency} ${formatRequestForPaymentAmount(voucher.amount)}`,
        formatVoucherStatus(voucher.status),
        ...(voucher.awaitingCheckRelease ? [voucher.type === "CV" ? "Awaiting cash release" : "Awaiting check release"] : []),
      ].join(" · "),
      href: PayingVoucherViewLinks[voucher.type](voucher.id),
    }));
    const balance = record.balanceAmount ?? 0;
    const additionalPayments = record.status === "Approved" && !isFullyPaid && balance > 0
      ? input.allowedVoucherTypes.map((type) => ({
          label: `Create ${getRequestForPaymentVoucherLabel(type)} · ${record.currency} ${formatRequestForPaymentAmount(record.nextPaymentSchedule?.amount ?? balance)}`,
          href: `${input.addLinks[type]}?${createRequestForPaymentVoucherQuery(record)}`,
        }))
      : [];
    const [single] = vouchers;
    const payment: ModuleTransactionTrackerStep = vouchers.length === 1
      ? { code: RequestForPaymentPaymentStepCode, label: PayingVoucherLabels[single.type], documentNo: single.transactionNo, href: references[0].href }
      : { code: RequestForPaymentPaymentStepCode, label: "Payment", documentNo: `${vouchers.length} transactions` };
    return [requestStep, {
      ...payment,
      references: [...references, ...additionalPayments],
      referenceMenuLabel: additionalPayments.length ? "View vouchers or create another" : "View vouchers",
    }];
  }
  const payment: ModuleTransactionTrackerStep = isFullyPaid
    // Paying vouchers come from the server; a closed request with none listed shows its status, not a made-up "Fully paid".
    ? { code: RequestForPaymentPaymentStepCode, label: "Payment", documentNo: "Closed" }
    : isNotPayable
      ? { code: RequestForPaymentPaymentStepCode, label: "Payment", documentNo: "Not payable" }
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
          documentNo: "Choose Voucher",
          openChoicesOnStepClick: true,
          choices: input.allowedVoucherTypes.map((type) => ({ code: type, label: getRequestForPaymentVoucherLabel(type), href: input.addLinks[type] })),
        };
  return [requestStep, payment];
}

/** Query string the CV/DV add page reads to copy the request automatically; `amount` makes it a partial payment. */
export function createRequestForPaymentVoucherQuery(record: { id: string; transactionNo: string }, amount?: number) {
  const query = new URLSearchParams({ sourceRfpId: record.id, sourceRfpNo: record.transactionNo });
  if (amount !== undefined && amount > 0) query.set("sourceRfpAmount", String(amount));
  return query.toString();
}

/** Partial payment amount from the `sourceRfpAmount` hand-off parameter; undefined pays the full balance. */
export function parseRequestForPaymentVoucherAmount(value: string | null) {
  const amount = Number(value);
  return value && Number.isFinite(amount) && amount > 0 ? amount : undefined;
}
