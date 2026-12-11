"use client";

import { useMemo } from "react";
import { buildReceiptSalesInvoiceReferenceRows } from "@gr8books/frontend/products/books/data/cash-receipts/official-receipt/ReceiptSalesInvoiceReferenceData";
import { useDeliveryReceiptStore } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import { useSalesInvoiceStore } from "@gr8books/frontend/products/books/hooks/sales/sales-invoice/useSalesInvoice";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import { useSalesQuotationStore } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotation";

/** SQ > SO > DR > SI rows for the Reference Information of an OR, AR or PR that collects a Sales Invoice. */
export function useReceiptSalesInvoiceReferenceRows(referenceText: string, sourceSalesInvoiceId?: string | null) {
  const salesInvoices = useSalesInvoiceStore((state) => state.invoices);
  const salesOrders = useSalesOrderStore((state) => state.orders);
  const deliveryReceipts = useDeliveryReceiptStore((state) => state.receipts);
  const salesQuotations = useSalesQuotationStore((state) => state.requests);
  return useMemo(
    () =>
      buildReceiptSalesInvoiceReferenceRows({
        referenceNos: referenceText.split(/[,;]/).map((no) => no.trim()).filter(Boolean),
        sourceSalesInvoiceId,
        salesInvoices,
        salesOrders,
        deliveryReceipts,
        salesQuotations,
      }),
    [deliveryReceipts, referenceText, salesInvoices, salesOrders, salesQuotations, sourceSalesInvoiceId],
  );
}
