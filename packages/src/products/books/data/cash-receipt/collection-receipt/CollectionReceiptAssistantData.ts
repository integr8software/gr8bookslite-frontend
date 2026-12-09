import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import type { CashReceiptAssistantConfig } from "@gr8books/frontend/products/books/types/cash-receipt/CashReceiptAssistantTypes";

/** AI Assistant module: a new Collection Receipt from the customer, amount and purpose, or from a JV's Cash Advance return. */
export const CollectionReceiptAssistant: CashReceiptAssistantConfig = {
  code: "CR",
  label: "Collection Receipt",
  document: "collection_receipt",
  href: CollectionReceiptHref,
  canCopyCashAdvanceRefund: true,
  canUpdateDraft: false,
};
