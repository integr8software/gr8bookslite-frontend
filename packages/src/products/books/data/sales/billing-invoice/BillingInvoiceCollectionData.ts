import { CollectionReceiptHref, CollectionReceiptStatuses } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import type { CollectionReceiptRecord } from "@gr8books/frontend/products/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

/** Copy From link that opens a new Collection Receipt prefilled from a posted Billing Invoice. */
export function createBillingInvoiceCollectionReceiptHref(billingInvoiceId: string | undefined, billingInvoiceNo: string) {
  const query = new URLSearchParams({ source: "billing-invoice", sourceNo: billingInvoiceNo });
  if (billingInvoiceId) query.set("sourceId", billingInvoiceId);
  return `${CollectionReceiptHref}/add?${query.toString()}`;
}

function receiptReferencesInvoice(receipt: CollectionReceiptRecord, billingInvoiceNo: string) {
  const lineReferences = receipt.formValues?.lineEntries.map((line) => line.referenceNo.trim()) ?? [];
  const headerReferences = receipt.referenceNo.split(/[,;]/).map((referenceNo) => referenceNo.trim());
  return [...lineReferences, ...headerReferences].includes(billingInvoiceNo);
}

/** Collection Receipts that reference the Billing Invoice, cancelled ones excluded, oldest first. */
export function findBillingInvoiceCollectionReceipts(billingInvoiceNo: string, receipts: CollectionReceiptRecord[]) {
  const invoiceNo = billingInvoiceNo.trim();
  if (!invoiceNo) return [];
  return receipts
    .filter((receipt) => receipt.status !== CollectionReceiptStatuses.Cancelled && receiptReferencesInvoice(receipt, invoiceNo))
    .sort((left, right) => (left.receiptDate || "").localeCompare(right.receiptDate || "") || left.receiptNo.localeCompare(right.receiptNo));
}

/**
 * Gross amount a posted Collection Receipt collected on the Billing Invoice.
 * Lines that reference the invoice are counted. A receipt linked only through its header reference
 * (no line names any invoice) counts all its lines, but only when the header names this one invoice;
 * with several header references the amount cannot be split, so it is left out.
 */
function receiptCollectedAmount(receipt: CollectionReceiptRecord, invoiceNo: string) {
  const lineEntries = receipt.formValues?.lineEntries ?? [];
  const sumGross = (lines: typeof lineEntries) => lines.reduce((total, line) => total + parseMoneyNumberInput(line.grossReceipt), 0);

  const referencedLines = lineEntries.filter((line) => line.referenceNo.trim() === invoiceNo);
  if (referencedLines.length > 0) return sumGross(referencedLines);

  const headerReferences = receipt.referenceNo.split(/[,;]/).map((referenceNo) => referenceNo.trim()).filter(Boolean);
  const linesReferenceNothing = lineEntries.every((line) => !line.referenceNo.trim());
  if (linesReferenceNothing && headerReferences.length === 1 && headerReferences[0] === invoiceNo) return sumGross(lineEntries);

  return 0;
}

/** Gross amount collected on the Billing Invoice by posted Collection Receipts. */
export function getBillingInvoiceCollectedAmount(billingInvoiceNo: string, receipts: CollectionReceiptRecord[]) {
  const invoiceNo = billingInvoiceNo.trim();
  return receipts
    .filter((receipt) => receipt.status === CollectionReceiptStatuses.Posted)
    .reduce((sum, receipt) => sum + receiptCollectedAmount(receipt, invoiceNo), 0);
}
