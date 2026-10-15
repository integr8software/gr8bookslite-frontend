import toast from "react-hot-toast";
import { createRevolvingFundReplenishmentCustomizedReportData } from "@/app/src/products/accounting/data/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentCustomizedReportData";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { useCurrentCustomizedReportLayout } from "@/app/src/products/accounting/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@/app/src/products/accounting/services/system-administration/customized-reports/CustomizeReportRuntime";
import type { RevolvingFundReplenishmentActionPageState } from "@/app/src/products/accounting/types/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { FormSignatoryRow } from "@/app/src/products/accounting/types/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/platform/workspace/types/WorkspaceCompanyTypes";
import { ReportPreviewDrawer } from "@/app/src/shared/ui/reports/ReportPreview";

export function RevolvingFundReplenishmentReportPreview({
  isOpen,
  onClose,
  page,
  signatories,
  company,
}: {
  isOpen: boolean;
  onClose: () => void;
  page: RevolvingFundReplenishmentActionPageState;
  signatories: FormSignatoryRow[];
  company?: WorkspaceCompanyRecord;
}) {
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const companyId = useAppStore((state) => state.activeCompanyId);
  const currentLayout = useCurrentCustomizedReportLayout("RFR", "cash-disbursement-revolving-fund-replenishment", isOpen, branchUnitId, companyId);
  const data = createRevolvingFundReplenishmentCustomizedReportData(page.values, company, signatories);
  const isSaved = currentLayout.status === "saved";

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Revolving Fund Replenishment Preview"
      description="Preview the report using its saved Customized Reports layout."
      onClose={onClose}
      onGeneratePdf={isSaved ? () => {
        void openCustomizedReportPdf(currentLayout.layout, data, `RFR-${page.values.transactionNo || "draft"}`)
          .catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Unable to generate the customized replenishment PDF."));
      } : undefined}
    >
      {isSaved ? (
        <iframe
          title={`Customized replenishment preview for ${page.values.transactionNo || "draft"}`}
          srcDoc={createCustomizedReportPreviewHtml(currentLayout.layout, data)}
          height={getCustomizedReportPreviewHeight(currentLayout.layout, data.items.length)}
          scrolling="no"
          className="w-full rounded-lg border border-darknavy/10 bg-slate-100"
        />
      ) : (
        <p className="p-6 text-sm text-darknavy">
          Loading the Customized Reports layout…
        </p>
      )}
    </ReportPreviewDrawer>
  );
}
