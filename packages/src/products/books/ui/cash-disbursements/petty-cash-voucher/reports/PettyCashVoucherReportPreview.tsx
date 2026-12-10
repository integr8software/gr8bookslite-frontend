import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { PettyCashVoucherActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import {
  createPettyCashVoucherPreviewHtml,
  loadPettyCashVoucherLayout,
  openPettyCashVoucherCustomizedPdf,
} from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/reports/PettyCashVoucherCustomizedReport";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function PettyCashVoucherReportPreview({
  isOpen,
  onClose,
  page,
  company,
  branchUnitId,
  signatories,
}: {
  isOpen: boolean;
  onClose: () => void;
  page: PettyCashVoucherActionPageState;
  company?: WorkspaceCompanyRecord;
  branchUnitId?: number | null;
  signatories: FormSignatoryRow[];
}) {
  const [loadedReport, setLoadedReport] = useState<{ branchId: number | null | undefined; layout: CustomizeReportLayout } | null>(null);
  const [layoutError, setLayoutError] = useState("");
  const layout = loadedReport && loadedReport.branchId === branchUnitId ? loadedReport.layout : null;

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoadedReport(null);
    setLayoutError("");
    void loadPettyCashVoucherLayout(branchUnitId)
      .then((nextLayout) => {
        if (!cancelled) setLoadedReport({ branchId: branchUnitId, layout: nextLayout });
      })
      .catch((error: unknown) => {
        if (!cancelled) setLayoutError(getApiErrorMessage(error, "Unable to load the PCV report layout."));
      });
    return () => {
      cancelled = true;
    };
  }, [branchUnitId, isOpen]);

  const html = useMemo(
    () => (layout ? createPettyCashVoucherPreviewHtml(page.values, layout, company, page.record, signatories) : ""),
    [company, layout, page.record, page.values, signatories],
  );

  async function handleGeneratePdf() {
    if (!layout) return;
    try {
      await openPettyCashVoucherCustomizedPdf(page.values, layout, company, page.record, signatories);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to generate the PCV report PDF."));
    }
  }

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Petty Cash Voucher Preview"
      description="Review the saved Customize Report layout for this petty cash voucher."
      onClose={onClose}
      onGeneratePdf={layout ? () => void handleGeneratePdf() : undefined}
    >
      {layout ? (
        <iframe title={`Customized PCV preview for ${page.values.transactionNo || "draft"}`} srcDoc={html} className="h-[75vh] min-h-[600px] w-full border-0 bg-white" />
      ) : (
        <div className="p-10 text-center text-slate-500">{layoutError || "Loading report layout..."}</div>
      )}
    </ReportPreviewDrawer>
  );
}
