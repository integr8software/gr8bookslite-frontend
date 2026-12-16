"use client";

import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { createAdvancesToSuppliersCustomizedReportData } from "@gr8books/frontend/products/books/data/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersCustomizedReportData";
import { useCurrentCustomizedReportLayout } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportRuntime";
import type { AdvancesToSuppliersFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Advances to Suppliers Print Preview, rendered from the module's Customized Reports layout. */
export function AdvancesToSuppliersReportPreview({
  isOpen,
  onClose,
  values,
}: {
  isOpen: boolean;
  onClose: () => void;
  values: AdvancesToSuppliersFormValues;
}) {
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const companyId = useAppStore((state) => state.activeCompanyId);
  const company = useWorkspaceCompanyRecord(companyId ? String(companyId) : undefined).data;
  const currentLayout = useCurrentCustomizedReportLayout("ATS", "cash-disbursements-advances-to-suppliers", isOpen, branchUnitId, companyId);
  const data = createAdvancesToSuppliersCustomizedReportData(values, company);
  const isSaved = currentLayout.status === "saved";

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Advances to Suppliers Preview"
      description="Preview the report using its Customized Reports layout."
      onClose={onClose}
      onGeneratePdf={isSaved ? () => {
        void openCustomizedReportPdf(currentLayout.layout, data, values.transactionNo || "ATS-draft")
          .catch((error: unknown) => toast.error(getApiErrorMessage(error, "Unable to generate the advances to suppliers PDF.")));
      } : undefined}
    >
      {isSaved ? (
        <iframe
          title={`Customized advances to suppliers preview for ${values.transactionNo || "draft"}`}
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
