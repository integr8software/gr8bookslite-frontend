"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import {
  createPurchaseOrderCustomizeReportPreviewHtml,
  getStoredPurchaseOrderCustomizeReportLayout,
  loadPurchaseOrderCustomizeReportLayout,
  openPurchaseOrderCustomizedReportPdf,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/reports/PurchaseOrderCustomizedReport";

type PurchaseOrderReportPreviewProps = {
  isOpen: boolean;
  onClose: () => void;
  record: PurchaseOrderRecord;
};

export function PurchaseOrderReportPreview({ isOpen, onClose, record }: PurchaseOrderReportPreviewProps) {
  const accessToken = useAppStore((state) => state.accessToken);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeBranchName = useAppStore((state) => state.activeBranchName);
  const activeCompanyName = useAppStore((state) => state.activeCompanyName);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const activeCompany = authProfileQuery.data?.companies?.find(
    (company) => company.companyId === (activeCompanyId ?? authProfileQuery.data?.activeCompanyId),
  );
  const workspaceCompanyQuery = useWorkspaceCompanyRecord(isOpen && activeCompany?.companyId ? String(activeCompany.companyId) : undefined);
  const workspaceCompany = workspaceCompanyQuery.data;
  const context = useMemo(
    () => ({
      branchName: activeBranchName,
      companyName: workspaceCompany?.name ?? activeCompany?.companyName ?? activeCompanyName,
      companyAddress: workspaceCompany?.address ?? "",
      companyContactNumber: workspaceCompany?.contactNumber ?? "",
      companyWebsite: workspaceCompany?.website ?? "",
      companyLogoUrl: workspaceCompany?.logoUrl || activeCompany?.logoPublicUrl || "",
      companyTin: workspaceCompany?.tin ?? "",
    }),
    [activeBranchName, activeCompany?.companyName, activeCompany?.logoPublicUrl, activeCompanyName, workspaceCompany],
  );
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
