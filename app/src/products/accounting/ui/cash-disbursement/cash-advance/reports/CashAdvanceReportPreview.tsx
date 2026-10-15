"use client";

import toast from "react-hot-toast";
import { createCashAdvanceCustomizedReportData } from "@/app/src/products/accounting/data/cash-disbursement/cash-advance/CashAdvanceCustomizedReportData";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { useCurrentCustomizedReportLayout } from "@/app/src/products/accounting/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@/app/src/products/accounting/services/system-administration/customized-reports/CustomizeReportRuntime";
import type { CashAdvanceReportPreviewProps } from "@/app/src/products/accounting/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { ReportPreviewDrawer } from "@/app/src/shared/ui/reports/ReportPreview";

export function CashAdvanceReportPreview({
  isOpen,
  onClose,
  responsibilityCenterOptions,
  values,
  company,
  signatories,
}: CashAdvanceReportPreviewProps) {
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const companyId = useAppStore((state) => state.activeCompanyId);
  const currentLayout = useCurrentCustomizedReportLayout("CA", "cash-disbursement-cash-advance", isOpen, branchUnitId, companyId);
  const data = createCashAdvanceCustomizedReportData(values, responsibilityCenterOptions, company, signatories);
  const isSaved = currentLayout.status === "saved";

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Cash Advance Preview"
      description="Preview the report using its Customized Reports layout."
      onClose={onClose}
      onGeneratePdf={isSaved ? () => {
        void openCustomizedReportPdf(currentLayout.layout, data, `CA-${values.transNo || "draft"}`)
          .catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Unable to generate the cash advance PDF."));
      } : undefined}
    >
      {isSaved ? (
        <iframe
          title={`Customized cash advance preview for ${values.transNo || "draft"}`}
          srcDoc={createCustomizedReportPreviewHtml(currentLayout.layout, data)}
          height={getCustomizedReportPreviewHeight(currentLayout.layout, data.items.length)}
          scrolling="no"
          className="w-full rounded-lg border border-darknavy/10 bg-slate-100"
        />
      ) : (
        <p className="p-6 text-sm text-darknavy">Loading the Customized Reports layout…</p>
      )}
    </ReportPreviewDrawer>
  );
}
