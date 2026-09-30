import toast from "react-hot-toast";
import { createRevolvingFundCustomizedReportData } from "@/app/src/data/modules/cash-disbursement/revolving-fund/RevolvingFundCustomizedReportData";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useCurrentCustomizedReportLayout } from "@/app/src/hooks/modules/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import {
  createCustomizedReportPreviewHtml,
  getCustomizedReportPreviewHeight,
  openCustomizedReportPdf,
} from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportRuntime";
import type { RevolvingFundActionPageState } from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";
import { ReportPreviewDrawer } from "@/app/src/ui/shared/reports/Reports";

export function RevolvingFundReportPreview({
  isOpen,
  onClose,
  page,
  signatories,
  company,
  vatOptions,
}: {
  isOpen: boolean;
  onClose: () => void;
  page: RevolvingFundActionPageState;
  signatories: FormSignatoryRow[];
  company?: WorkspaceCompanyRecord;
  vatOptions: AppAdvancedDropdownOption[];
}) {
  const { values } = page;
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const companyId = useAppStore((state) => state.activeCompanyId);
  const currentLayout = useCurrentCustomizedReportLayout(
    "RF",
    "cash-disbursement-revolving-fund",
    isOpen,
    branchUnitId,
    companyId,
  );
  const data = createRevolvingFundCustomizedReportData(values, company, signatories, vatOptions);
  const isSaved = currentLayout.status === "saved";

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Revolving Fund Preview"
      description="Preview the report using its saved Customized Reports layout."
      onClose={onClose}
      onGeneratePdf={
        isSaved
          ? () => {
              void openCustomizedReportPdf(currentLayout.layout, data, `RF-${values.transactionNo || "draft"}`).catch(
                (error: unknown) =>
                  toast.error(
                    error instanceof Error ? error.message : "Unable to generate the customized revolving fund PDF.",
                  ),
              );
            }
          : undefined
      }
    >
      {isSaved ? (
        <iframe
          title={`Customized revolving fund preview for ${values.transactionNo || "draft"}`}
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
