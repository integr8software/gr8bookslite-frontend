"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import type { PurchaseOrderRecord } from "@/app/src/types/modules/purchasing/purchase-order/PurchaseOrderTypes";
import { ReportPreviewDrawer } from "@/app/src/ui/shared/reports/Reports";
import {
  createPurchaseOrderCustomizeReportPreviewHtml,
  getStoredPurchaseOrderCustomizeReportLayout,
  loadPurchaseOrderCustomizeReportLayout,
  openPurchaseOrderCustomizedReportPdf,
} from "@/app/src/ui/modules/purchasing/purchase-order/reports/PurchaseOrderCustomizedReport";

type PurchaseOrderReportPreviewProps = {
  isOpen: boolean;
  onClose: () => void;
  record: PurchaseOrderRecord;
};

export function PurchaseOrderReportPreview({ isOpen, onClose, record }: PurchaseOrderReportPreviewProps) {
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeBranchName = useAppStore((state) => state.activeBranchName);
  const activeCompanyName = useAppStore((state) => state.activeCompanyName);
  const context = useMemo(() => ({ branchName: activeBranchName, companyName: activeCompanyName }), [activeBranchName, activeCompanyName]);
  const [layout, setLayout] = useState(() => getStoredPurchaseOrderCustomizeReportLayout());

  useEffect(() => {
    if (!isOpen) return;

    let isCancelled = false;

    void loadPurchaseOrderCustomizeReportLayout(activeBranchId).then((nextLayout) => {
      if (!isCancelled) setLayout(nextLayout);
    });

    return () => {
      isCancelled = true;
    };
  }, [activeBranchId, isOpen]);

  const customizedPreviewHtml = useMemo(
    () => createPurchaseOrderCustomizeReportPreviewHtml(record, layout, context),
    [context, layout, record],
  );

  return (
    <ReportPreviewDrawer
      className="purchase-order-preview-drawer"
      isOpen={isOpen}
      eyebrow="Purchasing document"
      title="Print Preview"
      description="Review the saved Customize Reports layout for this purchase order."
      onClose={onClose}
      onGeneratePdf={() => void openPurchaseOrderCustomizedReportPdf(record, activeBranchId, context)}
    >
      <iframe
        title={`Customized preview for ${record.transNo}`}
        srcDoc={customizedPreviewHtml}
        className="h-[760px] w-full rounded-lg border border-darknavy/10 bg-slate-100"
      />
    </ReportPreviewDrawer>
  );
}

export function formatPurchaseOrderNumber(value: string) {
  const numeric = value.replace(/\D/g, "");

  return (numeric || value || "0").padStart(6, "0").slice(-6);
}
