import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { getRequestForPaymentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import { applyRequestForPaymentCopyDocuments } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentCopyFromData";
import { createRequestForPaymentReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData";
import { createRequestForPaymentTrackerSteps } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentProcessData";
import type { RequestForPaymentCopyDocument } from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import type {
  RequestForPaymentFormValues,
  RequestForPaymentItem,
  RequestForPaymentRecord,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import type { ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export type RequestForPaymentSourceModule = NonNullable<RequestForPaymentItem["sourceModule"]>;
export type RequestForPaymentHandoff = {
  sourceModule: RequestForPaymentSourceModule;
  sourceRecordId: string;
  /** Payment Method chosen in the AI assistant. */
  paymentMethod?: string;
  /** Set by the AI assistant, so a new hand-off applies while the form is already open. */
  requestId?: string;
};

const SourceStepLabels: Record<RequestForPaymentSourceModule, string> = { PO: "Purchase Order", APV: "AP Voucher" };
const HandoffParams: Record<RequestForPaymentSourceModule, { id: string; no: string }> = {
  APV: { id: "sourceApvId", no: "sourceApvNo" },
  PO: { id: "sourcePurchaseOrderId", no: "sourcePurchaseOrderNo" },
};

/** Query string the Request for Payment add page reads to copy a PO or APV automatically. */
export function createRequestForPaymentHandoffQuery(
  sourceModule: RequestForPaymentSourceModule,
  id: string,
  transactionNo: string,
  options: Pick<RequestForPaymentHandoff, "paymentMethod" | "requestId"> = {},
) {
  const params = HandoffParams[sourceModule];
  const query = new URLSearchParams({ [params.id]: id, [params.no]: transactionNo });
  if (options.paymentMethod) query.set("paymentMethod", options.paymentMethod);
  if (options.requestId) query.set("assistantRequest", options.requestId);
  return query.toString();
}

/** An APV hand-off can also carry its Purchase Order, so the APV is read first. */
export function parseRequestForPaymentHandoff(searchParams: { get: (name: string) => string | null }): RequestForPaymentHandoff | null {
  for (const sourceModule of ["APV", "PO"] as const) {
    const sourceRecordId = searchParams.get(HandoffParams[sourceModule].id);
    if (!sourceRecordId) continue;
    const paymentMethod = searchParams.get("paymentMethod");
    const requestId = searchParams.get("assistantRequest");
    return { sourceModule, sourceRecordId, ...(paymentMethod ? { paymentMethod } : {}), ...(requestId ? { requestId } : {}) };
  }
  return null;
}

/**
 * Copies the source into a new request. The source's payee, currency and rate win over the Add defaults, and any
 * lines already on the form are replaced. A chosen Payment Method replaces the payee's default and its bank details.
 */
export function createRequestForPaymentHandoffValues(
  current: RequestForPaymentFormValues,
  document: RequestForPaymentCopyDocument,
  paymentType?: { id: string; paymentType: string },
): RequestForPaymentFormValues {
  return applyRequestForPaymentCopyDocuments(
    {
      ...current,
      partyCode: document.partyCode,
      partyName: document.partyName,
      currency: document.currency,
      exchangeRate: String(document.exchangeRate),
      remarks: "",
      items: [],
      ...(paymentType && paymentType.id !== current.paymentTypeId
        ? {
            paymentTypeId: paymentType.id,
            paymentTypeName: paymentType.paymentType,
            bankId: "",
            bankAccountNo: "",
            bankName: "",
            toBank: "",
            toAccountNo: "",
          }
        : {}),
    },
    [document],
  );
}

/** Tracker steps for the POs and APVs a request was copied from, shown before the request. */
export function createRequestForPaymentSourceSteps(items: RequestForPaymentItem[]): ModuleTransactionTrackerStep[] {
  return (["PO", "APV"] as const).flatMap((sourceModule): ModuleTransactionTrackerStep[] => {
    const documents = createRequestForPaymentReferenceRows(items.filter((item) => item.sourceModule === sourceModule));
    if (!documents.length) return [];
    const step = { code: sourceModule, label: SourceStepLabels[sourceModule] };
    return documents.length === 1
      ? [{ ...step, documentNo: documents[0].moduleRefNo, href: documents[0].href }]
      : [{
          ...step,
          documentNo: `${documents.length} transactions`,
          references: documents.map((document) => ({ label: document.moduleRefNo, href: document.href })),
        }];
  });
}

/** Active requests with a line copied from the document, in the order given. */
export function findRequestsForPaymentBySource(
  records: RequestForPaymentRecord[],
  sourceModule: RequestForPaymentSourceModule,
  sourceRecordId: string,
) {
  return records.filter(
    (record) =>
      record.status !== "Cancelled" &&
      record.status !== "Disapproved" &&
      record.formValues?.items.some((item) => item.sourceModule === sourceModule && item.sourceRecordId === sourceRecordId),
  );
}

/** Request → Payment steps for a PO or APV tracker. Shows the first request; the others open from its menu. */
export function createLinkedRequestForPaymentSteps(requests: RequestForPaymentRecord[]): ModuleTransactionTrackerStep[] {
  const [record] = requests;
  if (!record) return [];
  const [requestStep, ...paymentSteps] = createRequestForPaymentTrackerSteps({
    documentNo: record.transactionNo,
    recordHref: getRequestForPaymentViewLink(record.id),
    allowedVoucherTypes: record.allowedVoucherTypes ?? ["CV", "DV"],
    record,
    addLinks: { CV: CashVoucherAddLink, DV: DisbursementVoucherAddLink },
  });
  return [
    requests.length > 1
      ? {
          ...requestStep,
          referenceMenuLabel: "View requests",
          references: requests.map((request) => ({
            label: `${request.transactionNo} · ${request.status}`,
            href: getRequestForPaymentViewLink(request.id),
          })),
        }
      : requestStep,
    ...paymentSteps,
  ];
}
