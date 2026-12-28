"use client";

import { createServiceInvoiceReportAdditions, createServiceInvoiceReportValues } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceCustomizedReportData";
import type { ServiceInvoiceFormValues } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { InvoiceCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/sales/shared/InvoiceCustomizedReportPreview";

type ServiceInvoiceReportPreviewProps = {
  isOpen: boolean;
  onClose: () => void;
  values: ServiceInvoiceFormValues;
  customerTin: string;
};

export function ServiceInvoiceReportPreview({ isOpen, onClose, values, customerTin }: ServiceInvoiceReportPreviewProps) {
  return (
    <InvoiceCustomizedReportPreview
      className="service-invoice-report-preview-drawer"
      isOpen={isOpen}
      onClose={onClose}
      values={createServiceInvoiceReportValues(values)}
      moduleCode="SVI"
      reportId="sales-service-invoice"
      label="Service Invoice"
      getAdditions={(company) => createServiceInvoiceReportAdditions(values, customerTin, company)}
    />
  );
}
