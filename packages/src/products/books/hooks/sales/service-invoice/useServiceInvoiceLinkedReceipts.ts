"use client";

import { useCollectionReceiptStore } from "@gr8books/frontend/products/books/hooks/cash-receipts/collection-receipt/useCollectionReceipt";
import { useOfficialReceiptStore } from "@gr8books/frontend/products/books/hooks/cash-receipts/official-receipt/useOfficialReceipt";
import { useAcknowledgementReceiptStore } from "@gr8books/frontend/products/books/hooks/cash-receipts/acknowledgement-receipt/useAcknowledgementReceipt";
import { useProvisionalReceiptStore } from "@gr8books/frontend/products/books/hooks/cash-receipts/provisional-receipt/useProvisionalReceipt";

export function useServiceInvoiceLinkedReceipts(invoiceNo: string) {
  const collectionReceipts = useCollectionReceiptStore((state) => state.receipts);
  const officialReceipts = useOfficialReceiptStore((state) => state.receipts);
  const acknowledgementReceipts = useAcknowledgementReceiptStore((state) => state.receipts);
  const provisionalReceipts = useProvisionalReceiptStore((state) => state.receipts);
  return {
    CR: findLinkedReceipts(collectionReceipts, invoiceNo),
    OR: findLinkedReceipts(officialReceipts, invoiceNo),
    AR: findLinkedReceipts(acknowledgementReceipts, invoiceNo),
    PVR: findLinkedReceipts(provisionalReceipts, invoiceNo),
  };
}

function findLinkedReceipts<T extends { id: string; receiptNo: string; referenceNo: string; status: string }>(receipts: T[], invoiceNo: string) {
  if (!invoiceNo) return [];
  return receipts.filter((receipt) => receipt.status !== "Cancelled" && receipt.referenceNo.split(/[,;]/).map((no) => no.trim()).includes(invoiceNo));
}
