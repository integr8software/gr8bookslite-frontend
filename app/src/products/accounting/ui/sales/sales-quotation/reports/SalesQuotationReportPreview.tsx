"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { useAuthProfileQuery } from "@/app/src/platform/auth/hooks/useAuthProfileQuery";
import { useWorkspaceCompanyRecord } from "@/app/src/platform/workspace/hooks/companies/useWorkspaceCompanyRecord";
import { createSalesQuotationReportData } from "@/app/src/products/accounting/data/system-administration/customized-reports/SalesQuotationReportData";
import { SalesQuotationStandardDocumentPreset } from "@/app/src/products/accounting/data/system-administration/customized-reports/SalesQuotationStandardDocumentPreset";
import { getDefaultCustomizeReportLayout } from "@/app/src/products/accounting/data/system-administration/customized-reports/CustomizeReportData";
import { GetCustomizedReportLayout } from "@/app/src/products/accounting/services/system-administration/customized-reports/CustomizeReportApi";
import { RenderCustomizeReportPdf } from "@/app/src/products/accounting/services/system-administration/customized-reports/CustomizeReportPdfService";
import type { SalesQuotationRecord } from "@/app/src/products/accounting/types/sales/sales-quotation/SalesQuotationTypes";
import type { CustomizeReportLayout } from "@/app/src/products/accounting/types/system-administration/customized-reports/CustomizeReportTypes";
import { ReportPreviewDrawer } from "@/app/src/shared/ui/reports/ReportPreview";
import { createCustomizeReportCodeDataUrl } from "@/app/src/products/accounting/ui/system-administration/customized-reports/utils/CustomizeReportCodeUtils";
import { buildReportTemplate, getPageSetupWithDefaults, getReportStorageKey, isSavedLayout, renderCustomizeReportPreviewHtml } from "@/app/src/products/accounting/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

const reportId = "sales-sales-quotation";

type SalesQuotationReportPreviewProps = {
  isOpen: boolean;
  onClose: () => void;
  record: SalesQuotationRecord;
};

export function SalesQuotationReportPreview({ isOpen, onClose, record }: SalesQuotationReportPreviewProps) {
  const accessToken = useAppStore((state) => state.accessToken);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyName = useAppStore((state) => state.activeCompanyName);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const activeCompany = authProfileQuery.data?.companies?.find(
    (company) => company.companyId === (activeCompanyId ?? authProfileQuery.data?.activeCompanyId),
  );
  const workspaceCompanyQuery = useWorkspaceCompanyRecord(isOpen && activeCompany?.companyId ? String(activeCompany.companyId) : undefined);
  const workspaceCompany = workspaceCompanyQuery.data;
  const company = useMemo(
    () => ({
      name: workspaceCompany?.name ?? activeCompany?.companyName ?? activeCompanyName ?? "",
      address: workspaceCompany?.address ?? "",
      tin: workspaceCompany?.tin ?? "",
      contactNumber: workspaceCompany?.contactNumber ?? "",
      website: workspaceCompany?.website ?? "",
      logoUrl: workspaceCompany?.logoUrl || activeCompany?.logoPublicUrl || "",
    }),
    [activeCompany?.companyName, activeCompany?.logoPublicUrl, activeCompanyName, workspaceCompany],
  );
  const [layout, setLayout] = useState(() => getStoredSalesQuotationLayout(activeBranchId));
  const recordKey = JSON.stringify(record);
  const recordSnapshot = useMemo(() => JSON.parse(recordKey) as SalesQuotationRecord, [recordKey]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void loadSalesQuotationLayout(activeBranchId).then((nextLayout) => {
      if (!cancelled) setLayout(nextLayout);
    });
    return () => {
      cancelled = true;
    };
  }, [activeBranchId, isOpen]);

  const pageSetup = useMemo(() => getPageSetupWithDefaults(layout.pageSetup), [layout.pageSetup]);
  const template = useMemo(() => buildReportTemplate(
    layout.fields,
    layout.lines,
    pageSetup,
    layout.tableSetup || SalesQuotationStandardDocumentPreset.tableSetup!,
  ), [layout, pageSetup]);
  const reportData = useMemo(() => {
    const data = createSalesQuotationReportData(recordSnapshot, company);
    const codeField = layout.fields.find((field) => field.visible && field.binding === "referenceCodeImage");
    return {
      ...data,
      referenceCodeImage: codeField
        ? createCustomizeReportCodeDataUrl(codeField.codeFormat || "qrcode", data.documentNo)
        : "",
    };
  }, [company, layout.fields, recordSnapshot]);
  const previewHtml = useMemo(() => renderCustomizeReportPreviewHtml(template, reportData), [template, reportData]);

  async function handleGeneratePdf() {
    const previewWindow = window.open("", "_blank");
    try {
      const blob = await RenderCustomizeReportPdf({
        template,
        data: reportData,
        fileName: `SQ-${recordSnapshot.transNo || "preview"}`,
        page: {
          format: pageSetup.format,
          width: pageSetup.width,
          height: pageSetup.height,
          landscape: pageSetup.orientation === "landscape",
        },
      });
      const pdfUrl = URL.createObjectURL(blob);
      if (previewWindow) previewWindow.location.href = pdfUrl;
      else window.location.href = pdfUrl;
    } catch (cause) {
      previewWindow?.close();
      toast.error(cause instanceof Error ? cause.message : "Unable to generate the sales quotation PDF.");
    }
  }

  return (
    <ReportPreviewDrawer
      className="sales-quotation-preview-drawer"
      isOpen={isOpen}
      eyebrow="Sales document"
      title="Print Preview"
      description="Review the sales quotation using its saved report layout."
      onClose={onClose}
      onGeneratePdf={() => void handleGeneratePdf()}
    >
      <iframe
        title={`Customized preview for ${recordSnapshot.transNo}`}
        srcDoc={previewHtml}
        className="h-[760px] w-full rounded-lg border border-darknavy/10 bg-slate-100"
      />
    </ReportPreviewDrawer>
  );
}

function getStoredSalesQuotationLayout(branchUnitId?: number | null): CustomizeReportLayout {
  const fallback = getDefaultCustomizeReportLayout(reportId);
  if (typeof window === "undefined") return fallback;
  const stored = window.localStorage.getItem(getReportStorageKey(reportId, branchUnitId))
    || window.localStorage.getItem(getReportStorageKey(reportId));
  if (!stored) return fallback;
  try {
    const parsed: unknown = JSON.parse(stored);
    return isSavedLayout(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

async function loadSalesQuotationLayout(branchUnitId?: number | null) {
  if (branchUnitId) {
    try {
      const saved = await GetCustomizedReportLayout("SQ", branchUnitId);
      if (saved && isSavedLayout(saved.layout)) return saved.layout;
    } catch {
      // First-use and offline previews use the saved local/default layout.
    }
  }
  return getStoredSalesQuotationLayout(branchUnitId);
}
