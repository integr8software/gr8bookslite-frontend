import { CollectionReceiptHref, CollectionReceiptStatuses } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import type { CollectionReceiptRecord } from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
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

/** Gross amount collected on the Billing Invoice by posted Collection Receipts. */
export function getBillingInvoiceCollectedAmount(billingInvoiceNo: string, receipts: CollectionReceiptRecord[]) {
  const invoiceNo = billingInvoiceNo.trim();
  return receipts
    .filter((receipt) => receipt.status === CollectionReceiptStatuses.Posted)
    .reduce((sum, receipt) => {
      const lines = receipt.formValues?.lineEntries.filter((line) => line.referenceNo.trim() === invoiceNo) ?? [];
      return sum + lines.reduce((total, line) => total + parseMoneyNumberInput(line.grossReceipt), 0);
    }, 0);
}
