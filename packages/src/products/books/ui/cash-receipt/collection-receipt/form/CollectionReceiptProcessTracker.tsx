"use client";

import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { CashAdvanceProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceProcessTracker";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes";
import type { CollectionReceiptSourceReference } from "@gr8books/frontend/products/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

type SalesInvoiceFlow = {
  references: CollectionReceiptSourceReference[];
  invoiceNo?: string;
  invoiceId?: string;
  receiptLabel: string;
  receiptHref?: string;
};

export function CollectionReceiptProcessTracker({ documentId, receiptNo, salesInvoiceFlow, copiedSources }: { documentId?: string; receiptNo: string; salesInvoiceFlow?: SalesInvoiceFlow; copiedSources?: CashAdvanceProcessSource[] }) {
  if (salesInvoiceFlow) return <ModuleTransactionTracker
    label="Collection receipt workflow"
    currentStep="CR"
    steps={[
      ...(["SQ", "SO", "DR"] as const).map((code) => {
        const reference = salesInvoiceFlow.references.find((item) => item.moduleCode === code);
        const route = { SQ: SalesQuotationHref, SO: SalesOrderHref, DR: DeliveryReceiptHref }[code];
        return {
          code,
          label: code === "SQ" ? "Sales Quotation" : code === "SO" ? "Sales Order" : "Delivery Receipt",
          documentNo: reference?.moduleRefNo,
          href: reference?.sourceRecordId ? `${route}/view/${reference.sourceRecordId}` : route,
        };
      }),
      {
        code: "SI",
        label: "Sales Invoice",
        documentNo: salesInvoiceFlow.invoiceNo,
        href: salesInvoiceFlow.invoiceId ? `${SalesInvoiceHref}/view/${salesInvoiceFlow.invoiceId}` : SalesInvoiceHref,
      },
      { code: "CR", label: salesInvoiceFlow.receiptLabel, documentNo: receiptNo, href: salesInvoiceFlow.receiptHref },
    ]}
  />;
  return <CashAdvanceProcessTracker documentType="CR" documentId={documentId} documentNo={receiptNo} copiedSources={copiedSources} fallback={documentId ? <ModuleTransactionTracker currentStep="CR" steps={[{ code: "CR", label: "Collection Receipt", documentNo: receiptNo, href: `${CollectionReceiptHref}/view/${documentId}` }]} /> : undefined} />;
}
