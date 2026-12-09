export type CashReceiptAssistantCode = "AR" | "CR" | "OR" | "PVR";

/** The AI Assistant's guided document key for each receipt (useAiAssistantChat GuidedDocuments). */
export type CashReceiptAssistantDocument = "acknowledgement_receipt" | "collection_receipt" | "official_receipt" | "provisional_receipt";

/** One receipt module in the AI Assistant's "Cash Receipt" group. */
export type CashReceiptAssistantConfig = {
  code: CashReceiptAssistantCode;
  label: string;
  document: CashReceiptAssistantDocument;
  href: string;
  /** Offers "Copy from JV (CA return)", the receipt's Cash Advance Refund Copy From. */
  canCopyCashAdvanceRefund: boolean;
  /** Offers "Update a draft": the chat prefills changes into a Draft receipt's edit page. */
  canUpdateDraft: boolean;
};
