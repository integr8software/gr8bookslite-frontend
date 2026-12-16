"use client";

import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { createCashVoucherCustomizedReportData } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCustomizedReportData";
import { useCurrentCustomizedReportLayout } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportRuntime";
import type { CashVoucherReportPreviewProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Cash Voucher Print Preview, rendered from the module's Customized Reports layout. */
export function CashVoucherReportPreview({ isOpen, onClose, values }: CashVoucherReportPreviewProps) {
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const companyId = useAppStore((state) => state.activeCompanyId);
  const company = useWorkspaceCompanyRecord(companyId ? String(companyId) : undefined).data;
  const currentLayout = useCurrentCustomizedReportLayout("CV", "cash-disbursements-cash-voucher", isOpen, branchUnitId, companyId);
  const data = createCashVoucherCustomizedReportData(values, company);
  const isSaved = currentLayout.status === "saved";

  return (
    <ReportPreviewDrawer
      className="cash-voucher-report-preview-drawer"
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Cash Voucher Preview"
      description="Preview the report using its Customized Reports layout."
      onClose={onClose}
      onGeneratePdf={isSaved ? () => {
        void openCustomizedReportPdf(currentLayout.layout, data, values.voucherNo || "CV-draft")
          .catch((error: unknown) => toast.error(getApiErrorMessage(error, "Unable to generate the cash voucher PDF.")));
      } : undefined}
    >
      {isSaved ? (
        <iframe
          title={`Customized cash voucher preview for ${values.voucherNo || "draft"}`}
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
