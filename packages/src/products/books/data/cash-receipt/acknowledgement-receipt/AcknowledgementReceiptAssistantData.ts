import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import type { CashReceiptAssistantConfig } from "@gr8books/frontend/products/books/types/cash-receipt/CashReceiptAssistantTypes";

/** AI Assistant module: a new Acknowledgement Receipt from the customer, amount and purpose, or from a JV's Cash Advance return. */
export const AcknowledgementReceiptAssistant: CashReceiptAssistantConfig = {
  code: "AR",
  label: "Acknowledgement Receipt",
  document: "acknowledgement_receipt",
  href: AcknowledgementReceiptHref,
  canCopyCashAdvanceRefund: true,
  canUpdateDraft: false,
};
