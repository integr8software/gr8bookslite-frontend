"use client";

import { createSalesInvoiceReportValues } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceCustomizedReportData";
import type { SalesInvoiceFormValues } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { InvoiceCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/sales/shared/InvoiceCustomizedReportPreview";

type SalesInvoiceReportPreviewProps = {
  isOpen: boolean;
  onClose: () => void;
  values: SalesInvoiceFormValues;
};

export function SalesInvoiceReportPreview({ isOpen, onClose, values }: SalesInvoiceReportPreviewProps) {
  return (
    <InvoiceCustomizedReportPreview
      isOpen={isOpen}
      onClose={onClose}
      values={createSalesInvoiceReportValues(values)}
      moduleCode="SI"
      reportId="sales-sales-invoice"
      label="Sales Invoice"
    />
  );
}
