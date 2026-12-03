"use client";

import type { SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import { SalesQuotationPrintPreview } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/reports/SalesQuotationPrintPreview";
import { openSalesQuotationPdf } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/reports/SalesQuotationPdf";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";

type SalesOrderReportPreviewProps = {
  isOpen: boolean;
  onClose: () => void;
  record: SalesOrderRecord;
};

export function SalesOrderReportPreview({ isOpen, onClose, record }: SalesOrderReportPreviewProps) {
  return (
    <ReportPreviewDrawer
      className="sales-order-preview-drawer"
      isOpen={isOpen}
      eyebrow="Sales document"
      title="Print Preview"
      description="Review the printable sales order layout."
      onClose={onClose}
      onGeneratePdf={() => openSalesQuotationPdf(record, "order")}
    >
      <SalesQuotationPrintPreview record={record} showControls={false} documentKind="order" />
    </ReportPreviewDrawer>
  );
}
