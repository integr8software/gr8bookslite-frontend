import { useMemo } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { PcfRfCountSheetReports } from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import {
  createPcfRfCountSheetAfterItemsHtml,
  createPcfRfCountSheetReportData,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/PcfRfCountSheetStandardDocumentPreset";
import { useCurrentCustomizedReportLayout } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import {
  createCustomizedReportPreviewHtml,
  openCustomizedReportPdf,
} from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportRuntime";
import type { PcfRfCountSheetPrintData } from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const LogoFallbackPath = "/img/icons/gr8booksneo-logo-wide.png";

/**
 * Renders a count sheet with its fund type's Customized Reports layout: the branch's saved layout when one
 * was edited, otherwise the default (the same layout for Petty Cash and Revolving Fund).
 */
export function usePcfRfCountSheetCustomizedReport(data: PcfRfCountSheetPrintData | null, isOpen = true) {
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const companyId = useAppStore((state) => state.activeCompanyId);
  const company = useWorkspaceCompanyRecord(companyId ? String(companyId) : undefined).data;
  const report = PcfRfCountSheetReports[data?.fundType ?? "PETTY_CASH"];
  const currentLayout = useCurrentCustomizedReportLayout(report.layoutCode, report.reportId, isOpen && Boolean(data), branchUnitId, companyId);

  const rendered = useMemo(() => {
    if (!data || currentLayout.status !== "saved") return null;
    // The PDF is rendered outside the browser, so the fallback logo needs an absolute URL.
    const logoFallbackUrl = typeof window === "undefined" ? "" : `${window.location.origin}${LogoFallbackPath}`;
    const reportData = createPcfRfCountSheetReportData(data, company, logoFallbackUrl);
    const afterItemsHtml = createPcfRfCountSheetAfterItemsHtml(reportData);
    return {
      afterItemsHtml,
      layout: currentLayout.layout,
      reportData,
      html: createCustomizedReportPreviewHtml(currentLayout.layout, reportData, afterItemsHtml),
    };
  }, [company, currentLayout, data]);

  async function openPdf() {
    if (!rendered) return;
    try {
      await openCustomizedReportPdf(
        rendered.layout,
        rendered.reportData,
        data?.sheetNo || `${report.layoutCode}-draft`,
        rendered.afterItemsHtml,
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to generate the count sheet PDF."));
    }
  }

  return {
    html: rendered?.html ?? "",
    isReady: Boolean(rendered),
    reportLabel: report.label,
    openPdf,
  };
}
