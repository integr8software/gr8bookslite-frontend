"use client";

import { useQuery } from "@tanstack/react-query";
import { useServiceInvoiceStore } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoice";
import { fetchSalesQuotationServices } from "@gr8books/frontend/products/books/services/sales/sales-quotation-services/SalesQuotationServicesApi";
import { SalesQuotationServicesQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-quotation-services/SalesQuotationServicesQueryKeys";
import { SalesQuotationServicesHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation-services/SalesQuotationServicesConstants";
import { ServiceInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/service-invoice/ServiceInvoiceConstants";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { BillingHref } from "@gr8books/frontend/products/books/constants/sales/billing/BillingConstants";
import { BillingInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/billing-invoice/BillingInvoiceConstants";
import { BillingStatementHref } from "@gr8books/frontend/products/books/constants/sales/billing-statement/BillingStatementConstants";
import { useSalesInvoiceStore } from "@gr8books/frontend/products/books/hooks/sales/sales-invoice/useSalesInvoice";
import { useBillingStore } from "@gr8books/frontend/products/books/hooks/sales/billing/useBilling";
import { useBillingInvoiceStore } from "@gr8books/frontend/products/books/hooks/sales/billing-invoice/useBillingInvoice";
import { useBillingStatementStore } from "@gr8books/frontend/products/books/hooks/sales/billing-statement/useBillingStatement";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import { useDeliveryReceiptStore } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import { useSalesQuotationStore } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotation";
import { toDeliveryReceiptTrackerTransactions } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptTrackerData";
import { splitDeliveryReceiptSalesOrderNos } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptSalesOrderData";
import { ReceiptModuleWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/ReceiptModuleWorkflowTracker";

export function ReceiptWorkflowTracker({ code, label, receiptNo, recordId, baseHref, referenceNo, sourceSalesInvoiceId }: {
  code: "CR" | "OR" | "AR" | "PVR";
  label: string;
  receiptNo: string;
  recordId?: string;
  baseHref: string;
  referenceNo: string;
  /** The Sales Invoice an add-mode receipt was opened from (URL source): shows SQ > SO > DR > SI before Copy From fills referenceNo. */
  sourceSalesInvoiceId?: string | null;
}) {
  const invoices = useServiceInvoiceStore((state) => state.invoices);
  const salesInvoices = useSalesInvoiceStore((state) => state.invoices);
  const billings = useBillingStore((state) => state.invoices);
  const billingInvoices = useBillingInvoiceStore((state) => state.invoices);
  const billingStatements = useBillingStatementStore((state) => state.statements);
  const salesOrders = useSalesOrderStore((state) => state.orders);
  const deliveryReceipts = useDeliveryReceiptStore((state) => state.receipts);
  const salesQuotations = useSalesQuotationStore((state) => state.requests);
  const referenceNumbers = referenceNo.split(/[,;]/).map((no) => no.trim().toLowerCase()).filter(Boolean);
  const matchesReference = (value?: string | null) => Boolean(value && referenceNumbers.includes(value.trim().toLowerCase()));
  const invoice = invoices.find((candidate) => matchesReference(candidate.transactionNo));
  const salesInvoice =
    salesInvoices.find((candidate) => matchesReference(candidate.invoiceNo)) ??
    (sourceSalesInvoiceId ? salesInvoices.find((candidate) => candidate.id === sourceSalesInvoiceId) : undefined);
  const billing = billings.find((candidate) => matchesReference(candidate.transactionNo) || matchesReference(candidate.invoiceNo));
  const billingInvoice = billingInvoices.find((candidate) => matchesReference(candidate.transactionNo) || matchesReference(candidate.invoiceNo));
  const billingStatement = billingStatements.find((candidate) => matchesReference(candidate.transNo));
  const invoiceOrderNo = salesInvoice?.formValues?.soNo ?? "";
  const invoiceDeliveryNo = salesInvoice?.formValues?.drNo ?? "";
  const deliveryNumbers = invoiceDeliveryNo.split(/[,;]/).map((no) => no.trim().toLowerCase());
  // An SI (and so a CR) can cover many DRs: keep all of them, oldest first, not only the first match.
  const linkedDeliveryReceipts = toDeliveryReceiptTrackerTransactions(
    deliveryReceipts.filter((candidate) => deliveryNumbers.includes(candidate.transactionNo.toLowerCase()) || matchesReference(candidate.transactionNo)),
  );
  const deliveryReceipt = deliveryReceipts.find((candidate) => candidate.transactionNo === linkedDeliveryReceipts.at(-1)?.documentNo);
  const deliveryOrderNumbers = splitDeliveryReceiptSalesOrderNos(deliveryReceipt?.formValues?.soNo).map((no) => no.toLowerCase());
  const salesOrder = salesOrders.find((candidate) =>
    invoiceOrderNo.split(/[,;]/).map((no) => no.trim().toLowerCase()).includes(candidate.transNo.toLowerCase()) ||
    deliveryOrderNumbers.includes(candidate.transNo.toLowerCase()) ||
    matchesReference(candidate.transNo),
  );
  const deliveryStep = (documentNo?: string | null) => ({
    code: "DR",
    label: "Delivery Receipt",
    documentNo: documentNo ?? undefined,
    href: deliveryReceipt ? `${DeliveryReceiptHref}/view/${deliveryReceipt.id}` : DeliveryReceiptHref,
    transactions: linkedDeliveryReceipts,
  });
  const salesQuotation = salesQuotations.find((candidate) => candidate.transNo === salesOrder?.referenceNo || matchesReference(candidate.transNo));
  const quotationsQuery = useQuery({
    queryKey: SalesQuotationServicesQueryKeys.byTransactionNo(invoice?.referenceNo),
    queryFn: fetchSalesQuotationServices,
    enabled: Boolean(invoice?.referenceNo),
    retry: false,
  });
  const quotationServices = quotationsQuery.data ?? [];
  const quotation = quotationServices.find((candidate) => candidate.formValues.transNo === invoice?.referenceNo);
  const isLoadingQuotation = Boolean(invoice?.referenceNo && quotationsQuery.isLoading);
  const hasQuotationError = Boolean(invoice?.referenceNo && quotationsQuery.isError);
  const hasNoQuotationServices = Boolean(invoice?.referenceNo && quotationsQuery.isSuccess && quotationServices.length === 0);
  const hasNoMatchingQuotation = Boolean(invoice?.referenceNo && quotationsQuery.isSuccess && quotationServices.length > 0 && !quotation);
  const sourceSteps = invoice
    ? [
        { code: "SQS", label: "Service Quotation", documentNo: invoice.referenceNo, href: quotation ? `${SalesQuotationServicesHref}/view/${quotation.id}` : SalesQuotationServicesHref },
        { code: "SVI", label: "Service Invoice", documentNo: invoice.transactionNo, href: `${ServiceInvoiceHref}/view/${invoice.id}` },
      ]
    : salesInvoice
      ? [
          { code: "SQ", label: "Sales Quotation", documentNo: salesOrder?.referenceNo, href: salesQuotation ? `${SalesQuotationHref}/view/${salesQuotation.id}` : SalesQuotationHref },
          { code: "SO", label: "Sales Order", documentNo: salesOrder?.transNo ?? invoiceOrderNo, href: salesOrder ? `${SalesOrderHref}/view/${salesOrder.id}` : SalesOrderHref },
          deliveryStep(deliveryReceipt?.transactionNo ?? invoiceDeliveryNo),
          { code: "SI", label: "Sales Invoice", documentNo: salesInvoice.invoiceNo, href: `${SalesInvoiceHref}/view/${salesInvoice.id}` },
        ]
      : deliveryReceipt
        ? [
            { code: "SQ", label: "Sales Quotation", documentNo: salesOrder?.referenceNo, href: salesQuotation ? `${SalesQuotationHref}/view/${salesQuotation.id}` : SalesQuotationHref },
            { code: "SO", label: "Sales Order", documentNo: salesOrder?.transNo ?? deliveryReceipt.formValues?.soNo, href: salesOrder ? `${SalesOrderHref}/view/${salesOrder.id}` : SalesOrderHref },
            deliveryStep(deliveryReceipt.transactionNo),
          ]
        : salesOrder
          ? [
              { code: "SQ", label: "Sales Quotation", documentNo: salesOrder.referenceNo, href: salesQuotation ? `${SalesQuotationHref}/view/${salesQuotation.id}` : SalesQuotationHref },
              { code: "SO", label: "Sales Order", documentNo: salesOrder.transNo, href: `${SalesOrderHref}/view/${salesOrder.id}` },
            ]
          : salesQuotation
            ? [{ code: "SQ", label: "Sales Quotation", documentNo: salesQuotation.transNo, href: `${SalesQuotationHref}/view/${salesQuotation.id}` }]
            : billing
              ? [{ code: "B", label: "Billing", documentNo: billing.transactionNo, href: `${BillingHref}/view/${billing.id}` }]
              : billingInvoice
                ? [{ code: "BI", label: "Billing Invoice", documentNo: billingInvoice.transactionNo, href: `${BillingInvoiceHref}/view/${billingInvoice.id}` }]
                : billingStatement
                  ? [{ code: "BS", label: "Billing Statement", documentNo: billingStatement.transNo, href: `${BillingStatementHref}/view/${billingStatement.id}` }]
                  : [];

  return (
    <>
      {isLoadingQuotation ? <p role="status" className="text-sm text-slate-500">Loading the linked Service Quotation…</p> : null}
      {hasQuotationError ? (
        <p role="alert" className="text-sm text-red-700">
          Could not load the linked Service Quotation. <button type="button" className="underline" onClick={() => void quotationsQuery.refetch()}>Retry</button>
        </p>
      ) : null}
      {hasNoQuotationServices ? <p role="status" className="text-sm text-slate-500">No linked Service Quotation was found.</p> : null}
      {hasNoMatchingQuotation ? <p role="status" className="text-sm text-slate-500">No Service Quotation matched the linked reference.</p> : null}
      <ReceiptModuleWorkflowTracker
        code={code}
        label={label}
        receiptNo={receiptNo}
        recordId={recordId}
        baseHref={baseHref}
        sourceSteps={sourceSteps}
      />
    </>
  );
}
