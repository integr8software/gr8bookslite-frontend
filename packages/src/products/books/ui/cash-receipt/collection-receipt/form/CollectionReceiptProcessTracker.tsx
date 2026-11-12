"use client";

import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import { useCashAdvanceProcessSummary } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessSummary";
import type { CollectionReceiptSourceReference } from "@gr8books/frontend/products/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

type SalesInvoiceFlow = {
  references: CollectionReceiptSourceReference[];
  invoiceNo?: string;
  invoiceId?: string;
  receiptLabel: string;
  receiptHref?: string;
};

export function CollectionReceiptProcessTracker({ documentId, receiptNo, salesInvoiceFlow }: { documentId?: string; receiptNo: string; salesInvoiceFlow?: SalesInvoiceFlow }) {
  const { source, summary } = useCashAdvanceProcessSummary("CR", documentId, !salesInvoiceFlow);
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
  if (!documentId) return null;
  if (source.isLoading) return <p role="status" className="text-sm">Loading Collection Receipt workflow…</p>;
  if (source.isError && !source.data) return <p role="alert" className="text-sm">Could not load Collection Receipt workflow. <button type="button" className="underline" onClick={() => source.refetch()}>Retry</button></p>;
  if (source.data === null) return <ModuleTransactionTracker
    label="Collection receipt workflow"
    currentStep="CR"
    steps={[{ code: "CR", label: "Collection Receipt", documentNo: receiptNo, href: `${CollectionReceiptHref}/view/${documentId}` }]}
  />;
  if (source.data === undefined) return null;
  if (summary.isLoading) return <p role="status" className="text-sm">Loading Collection Receipt workflow…</p>;
  if (summary.isError && !summary.data) return <p role="alert" className="text-sm">Could not load Collection Receipt workflow. <button type="button" className="underline" onClick={() => summary.refetch()}>Retry</button></p>;
  if (!summary.data) return <p role="status" className="text-sm">No Cash Advance workflow information available for this Collection Receipt.</p>;

  const isSettlement = summary.data.documents.some((document) => document.type === "CR" && document.documentId === documentId);

  return <ModuleTransactionTracker
    label="Collection receipt workflow"
    currentStep={isSettlement ? "CR" : ""}
    steps={[
      { code: "CA", label: "Cash Advance", documentNo: source.data.no, href: getCashAdvanceViewLink(source.data.id) },
      ...createCashAdvanceWorkflowStages(summary.data).map((stage) => stage.code === "SETTLEMENT" && isSettlement
        ? { ...stage, code: "CR", documentNo: receiptNo, href: `${CollectionReceiptHref}/view/${documentId}` }
        : stage),
    ]}
  />;
}
