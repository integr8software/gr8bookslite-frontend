import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { compareNumberedSalesFlowSources } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";
import { splitDeliveryReceiptSalesOrderNos } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptSalesOrderData";
import type { DeliveryReceiptRecord } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { ModuleTransactionTrackerTransaction } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTrackerTransactionsDialog";

/** DRs listed in a reference text such as "DR000001, DR000002" (SI drNo, CR reference). */
export function findDeliveryReceiptsByNumbers(receipts: DeliveryReceiptRecord[], referenceText?: string | null) {
  const numbers = (referenceText ?? "")
    .split(/[,;\r\n]+/)
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return receipts.filter((receipt) => numbers.includes(receipt.transactionNo.trim().toLowerCase()));
}

/** DRs that deliver any of the given SOs (a DR soNo can list many SOs: "SO-1, SO-2"). */
export function findDeliveryReceiptsForSalesOrders(receipts: DeliveryReceiptRecord[], salesOrderNos: string[]) {
  const orderNos = new Set(salesOrderNos.map((value) => value.trim().toLowerCase()).filter(Boolean));
  if (!orderNos.size) return [];
  return receipts.filter((receipt) =>
    splitDeliveryReceiptSalesOrderNos(receipt.formValues?.soNo || receipt.referenceNo).some((orderNo) => orderNos.has(orderNo.toLowerCase())),
  );
}

/** Workflow tracker list for the DR step, oldest first (DR FIFO order: date, then DR number). */
export function toDeliveryReceiptTrackerTransactions(receipts: DeliveryReceiptRecord[]): ModuleTransactionTrackerTransaction[] {
  return [...receipts].sort(compareNumberedSalesFlowSources).map((receipt) => ({
    documentNo: receipt.transactionNo,
    date: receipt.documentDate,
    status: receipt.status,
    href: `${DeliveryReceiptHref}/view/${receipt.id}`,
  }));
}
