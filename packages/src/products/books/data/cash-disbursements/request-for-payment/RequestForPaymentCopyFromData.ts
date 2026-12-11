import {
  calculateRequestForPaymentItemTaxFields,
  createBlankRequestForPaymentItem,
  formatRequestForPaymentAmount,
  syncRequestForPaymentItemsWithPayee,
} from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData";
import type { RequestForPaymentCopyDocument } from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import type { RequestForPaymentFormValues, RequestForPaymentItem } from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function toRequestForPaymentCopyRecord(document: RequestForPaymentCopyDocument): AppCopyFromRecord {
  return {
    id: `${document.sourceModule}:${document.id}`,
    source: document.source,
    sourceNo: document.sourceNo,
    documentDate: document.documentDate,
    partyName: document.partyName,
    remarks: document.remarks,
    amount: formatRequestForPaymentAmount(document.details.reduce((sum, detail) => sum + Math.max(detail.amount, 0), 0)),
  };
}

export function applyRequestForPaymentCopyDocuments(
  current: RequestForPaymentFormValues,
  documents: RequestForPaymentCopyDocument[],
): RequestForPaymentFormValues {
  if (!documents.length) return current;
  const first = documents[0];
  const existingItems = current.items.filter(
    (item) => item.sourceModule || item.particulars.trim() || item.disbursementType.trim() || parseMoneyNumberInput(item.amount) > 0,
  );
  const headerPayee = { partyCode: current.partyCode || first.partyCode, partyName: current.partyName || first.partyName };
  const copiedItems = documents.flatMap((document) => document.details
    .filter((detail) => detail.amount > 0)
    .map((detail): RequestForPaymentItem => {
      const line: RequestForPaymentItem = {
      ...createBlankRequestForPaymentItem(headerPayee),
      date: document.documentDate,
      particulars: detail.particulars || document.remarks || document.sourceNo,
      amount: formatRequestForPaymentAmount(detail.amount),
      responsibilityCenterName: detail.responsibilityCenterName ?? "",
      sourceModule: document.sourceModule,
      sourceRecordId: document.id,
      sourceDetailId: detail.id,
      sourceTransactionNoSnapshot: document.sourceNo,
      sourcePartyCodeSnapshot: document.partyCode,
      sourcePartyNameSnapshot: document.partyName,
      sourceCurrencyCodeSnapshot: document.currency,
      sourceAmountSnapshot: detail.amount,
      };
      return { ...line, ...calculateRequestForPaymentItemTaxFields(line) };
    }));
  const hasContent = Boolean(current.partyCode || current.partyName || existingItems.length);
  return {
    ...current,
    partyCode: headerPayee.partyCode,
    partyName: headerPayee.partyName,
    currency: hasContent ? current.currency : first.currency,
    exchangeRate: hasContent ? current.exchangeRate : String(first.exchangeRate),
    remarks: current.remarks || documents.map((document) => document.remarks).filter(Boolean).join("; ").slice(0, 500),
    items: syncRequestForPaymentItemsWithPayee([...existingItems, ...copiedItems], current, headerPayee),
  };
}
