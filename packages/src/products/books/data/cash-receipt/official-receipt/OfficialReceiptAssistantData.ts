import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import type { CashReceiptAssistantConfig } from "@gr8books/frontend/products/books/types/cash-receipt/CashReceiptAssistantTypes";

/** AI Assistant module: a new Official Receipt from the customer, amount and purpose, or from a JV's Cash Advance return. */
export const OfficialReceiptAssistant: CashReceiptAssistantConfig = {
  code: "OR",
  label: "Official Receipt",
  document: "official_receipt",
  href: OfficialReceiptHref,
  canCopyCashAdvanceRefund: true,
  canUpdateDraft: false,
};
