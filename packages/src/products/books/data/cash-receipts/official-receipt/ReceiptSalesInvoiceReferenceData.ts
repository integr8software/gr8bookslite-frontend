import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { splitDeliveryReceiptSalesOrderNos } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptSalesOrderData";
import type { DeliveryReceiptRecord } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { SalesInvoiceRecord } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type { SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import type { SalesQuotationRecord } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

const splitNos = (value?: string | null) =>
  (value ?? "")
    .split(/[,;]/)
    .map((no) => no.trim())
    .filter(Boolean);
const sameNo = (left?: string | null, right?: string | null) => Boolean(left && right && left.trim().toLowerCase() === right.trim().toLowerCase());
const displayDate = (value?: string | null) => (value ? formatTransactionDisplayDate(value) : undefined);

/**
 * Reference Information rows for an OR, AR or PR that collects a Sales Invoice: SQ > SO > DR > SI, like the Collection Receipt.
 * Returns no rows when none of the receipt's references is a Sales Invoice number.
 */
export function buildReceiptSalesInvoiceReferenceRows({
  referenceNos,
  sourceSalesInvoiceId,
  salesInvoices,
  salesOrders,
  deliveryReceipts,
  salesQuotations,
}: {
  referenceNos: string[];
  sourceSalesInvoiceId?: string | null;
  salesInvoices: SalesInvoiceRecord[];
  salesOrders: SalesOrderRecord[];
  deliveryReceipts: DeliveryReceiptRecord[];
  salesQuotations: SalesQuotationRecord[];
}): ModuleReferenceRow[] {
  const invoices = salesInvoices.filter(
    (invoice) => referenceNos.some((no) => sameNo(no, invoice.invoiceNo)) || (sourceSalesInvoiceId != null && invoice.id === sourceSalesInvoiceId),
  );
  const rows = new Map<string, ModuleReferenceRow>();
  const add = (row: ModuleReferenceRow) => {
    const key = row.moduleRefNo.toLowerCase();
    if (!rows.has(key)) rows.set(key, row);
  };

  for (const invoice of invoices) {
    const deliveryReceiptsForInvoice = splitNos(invoice.formValues?.drNo)
      .map((no) => deliveryReceipts.find((receipt) => sameNo(receipt.transactionNo, no)) ?? no);
    const orderNos = [
      ...splitNos(invoice.formValues?.soNo),
      ...deliveryReceiptsForInvoice.flatMap((receipt) => (typeof receipt === "string" ? [] : splitDeliveryReceiptSalesOrderNos(receipt.formValues?.soNo))),
    ];
    const orders = [...new Set(orderNos.map((no) => no.toLowerCase()))].map(
      (no) => salesOrders.find((order) => sameNo(order.transNo, no)) ?? orderNos.find((candidate) => candidate.toLowerCase() === no) ?? no,
    );
    const quotations = orders.flatMap((order) => {
      if (typeof order === "string" || !order.referenceNo) return [];
      return [salesQuotations.find((quotation) => sameNo(quotation.transNo, order.referenceNo)) ?? order.referenceNo];
    });

    for (const quotation of quotations)
      add(
        typeof quotation === "string"
          ? { moduleRefNo: quotation, sourceModule: "Sales Quotation" }
          : { moduleRefNo: quotation.transNo, sourceModule: "Sales Quotation", referenceDate: displayDate(quotation.prDate), href: `${SalesQuotationHref}/view/${quotation.id}` },
      );
    for (const order of orders)
      add(
        typeof order === "string"
          ? { moduleRefNo: order, sourceModule: "Sales Order" }
          : { moduleRefNo: order.transNo, sourceModule: "Sales Order", referenceDate: displayDate(order.prDate), href: `${SalesOrderHref}/view/${order.id}` },
      );
    for (const receipt of deliveryReceiptsForInvoice)
      add(
        typeof receipt === "string"
          ? { moduleRefNo: receipt, sourceModule: "Delivery Receipt" }
          : {
              moduleRefNo: receipt.transactionNo,
              sourceModule: "Delivery Receipt",
              referenceDate: displayDate(receipt.documentDate),
              href: `${DeliveryReceiptHref}/view/${receipt.id}`,
            },
      );
    add({ moduleRefNo: invoice.invoiceNo, sourceModule: "Sales Invoice", referenceDate: displayDate(invoice.invoiceDate), href: `${SalesInvoiceHref}/view/${invoice.id}` });
  }
  return [...rows.values()];
}
