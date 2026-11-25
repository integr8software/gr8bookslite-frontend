"use client";

import type { PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import {
  openPurchaseRequestCustomizedReportPdf,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/reports/PurchaseRequestPdf";
import { PurchaseRequestCustomizeReportPreviewFrame } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/reports/PurchaseRequestCustomizeReportPreviewFrame";

type PurchaseRequestPreviewDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  record: PurchaseRequestRecord;
};

export function PurchaseRequestPreviewDrawer({ isOpen, onClose, record }: PurchaseRequestPreviewDrawerProps) {
  return (
    <ReportPreviewDrawer
      className="purchase-request-preview-drawer"
      isOpen={isOpen}
      eyebrow="Purchasing document"
      title="Print Preview"
      description={
        record.id === "preview"
          ? "Save this purchase request to add a QR code that opens its PDF."
          : "Review the saved Customize Reports layout for this purchase request. The QR code opens its PDF."
      }
      onClose={onClose}
      onGeneratePdf={() => void openPurchaseRequestCustomizedReportPdf(record)}
    >
      <PurchaseRequestCustomizeReportPreviewFrame
        active={isOpen}
        record={record}
        className="min-h-190 w-full rounded-lg border border-darknavy/10 bg-slate-100"
      />
    </ReportPreviewDrawer>
  );
}
