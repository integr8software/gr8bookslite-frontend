import toast from "react-hot-toast";
import { createRevolvingFundCustomizedReportData } from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundCustomizedReportData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useCurrentCustomizedReportLayout } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import {
  createCustomizedReportPreviewHtml,
  getCustomizedReportPreviewHeight,
  openCustomizedReportPdf,
} from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportRuntime";
import type { RevolvingFundActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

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
    "cash-disbursements-revolving-fund",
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
              void openCustomizedReportPdf(currentLayout.layout, data, values.transactionNo || "RF-draft").catch(
                (error: unknown) =>
                  toast.error(
                    getApiErrorMessage(error, "Unable to generate the customized revolving fund PDF."),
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
