import type { CashAdvanceAccountingDocument } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceAccountingTypes";

export function createCashAdvanceAccountingTabs(documents: CashAdvanceAccountingDocument[]) {
  let releaseCount = 0;
  return documents.map((document) => {
    const label = document.purpose === "ADVANCE_RELEASE"
      ? (++releaseCount === 1 ? "Original Release" : "Additional Release")
      : document.purpose === "LIQUIDATION" ? "Liquidation"
      : document.purpose === "REIMBURSEMENT" ? "Reimbursement" : "Refund";
    return { id: document.key, label: `${label} (${document.number ?? `${document.type} #${document.documentId}`})` };
  });
}

export function selectCashAdvanceAccountingDocument(documents: CashAdvanceAccountingDocument[], selectedKey: string | null) {
  return documents.find((document) => document.key === selectedKey) ?? documents[0];
}

export function getCashAdvanceAccountingMessage(document: CashAdvanceAccountingDocument) {
  switch (document.availability) {
    case "FORBIDDEN": return "You do not have permission to view this document’s accounting entries.";
    case "MISSING_DOCUMENT": return "The linked document is unavailable.";
    case "MISSING_JOURNAL": return "This document is posted, but its posted journal is unavailable.";
    case "UNPOSTED": return ["CANCELLED", "DISAPPROVED"].includes(document.status)
      ? "No posted accounting entries are available for this document."
      : "Accounting entries will appear once the journal is posted.";
    default: return null;
  }
}
