"use client";

import toast from "react-hot-toast";
import { createCashAdvanceCustomizedReportData } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceCustomizedReportData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useCurrentCustomizedReportLayout } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportRuntime";
import type { CashAdvanceReportPreviewProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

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
  const currentLayout = useCurrentCustomizedReportLayout("CA", "cash-disbursements-cash-advance", isOpen, branchUnitId, companyId);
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
        void openCustomizedReportPdf(currentLayout.layout, data, values.transNo || "CA-draft")
          .catch((error: unknown) => toast.error(getApiErrorMessage(error, "Unable to generate the cash advance PDF.")));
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
