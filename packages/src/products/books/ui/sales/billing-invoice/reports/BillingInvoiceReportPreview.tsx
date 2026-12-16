"use client";

import { createBillingInvoiceReportValues } from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceCustomizedReportData";
import type { BillingInvoiceFormValues } from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import { InvoiceCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/sales/shared/InvoiceCustomizedReportPreview";

type BillingInvoiceReportPreviewProps = {
  isOpen: boolean;
  onClose: () => void;
  values: BillingInvoiceFormValues;
};

export function BillingInvoiceReportPreview({ isOpen, onClose, values }: BillingInvoiceReportPreviewProps) {
  return (
    <InvoiceCustomizedReportPreview
      className="billing-invoice-report-preview-drawer"
      isOpen={isOpen}
      onClose={onClose}
      values={createBillingInvoiceReportValues(values)}
      moduleCode="BI"
      reportId="sales-billing-invoice"
      label="Billing Invoice"
    />
  );
}
