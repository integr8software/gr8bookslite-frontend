"use client";

import { useMemo } from "react";
import type { PurchaseRequestRecord } from "@/app/src/types/modules/purchasing/purchase-request/PurchaseRequestTypes";
import { ReportPreviewDrawer } from "@/app/src/ui/shared/reports/Reports";
import {
  createPurchaseRequestCustomizeReportPreviewHtml,
  openPurchaseRequestCustomizedReportPdf,
} from "@/app/src/ui/modules/purchasing/purchase-request/reports/PurchaseRequestPdf";

type PurchaseRequestPreviewDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  record: PurchaseRequestRecord;
};

export function PurchaseRequestPreviewDrawer({ isOpen, onClose, record }: PurchaseRequestPreviewDrawerProps) {
  const customizedPreviewHtml = useMemo(
    () => (typeof window === "undefined" ? "" : createPurchaseRequestCustomizeReportPreviewHtml(record)),
    [record],
  );

  return (
    <ReportPreviewDrawer
      className="purchase-request-preview-drawer"
      isOpen={isOpen}
      eyebrow="Purchasing document"
      title="Print Preview"
      description="Review the saved Customize Reports layout for this purchase request."
      onClose={onClose}
      onGeneratePdf={() => void openPurchaseRequestCustomizedReportPdf(record)}
    >
      <iframe
        title={`Customized preview for ${record.transNo}`}
        srcDoc={customizedPreviewHtml}
        className="h-[760px] w-full rounded-lg border border-darknavy/10 bg-slate-100"
      />
    </ReportPreviewDrawer>
  );
}
