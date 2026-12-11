"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { PettyCashReplenishmentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import {
  createPettyCashReplenishmentPreviewHtml,
  loadPettyCashReplenishmentLayout,
  openPettyCashReplenishmentCustomizedPdf,
} from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-replenishment/reports/PettyCashReplenishmentCustomizedReport";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function PettyCashReplenishmentReportPreview({
  isOpen,
  onClose,
  page,
  signatories,
  company,
  branchUnitId,
}: {
  isOpen: boolean;
  onClose: () => void;
  page: PettyCashReplenishmentActionPageState;
  signatories: FormSignatoryRow[];
  company?: WorkspaceCompanyRecord;
  branchUnitId?: number | null;
}) {
  const [layout, setLayout] = useState<CustomizeReportLayout | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void loadPettyCashReplenishmentLayout(branchUnitId)
      .then((nextLayout) => {
        if (!cancelled) setLayout(nextLayout);
      })
      .catch((error) => toast.error(getApiErrorMessage(error, "Unable to load the PCR report layout.")));
    return () => {
      cancelled = true;
    };
  }, [branchUnitId, isOpen]);

  const html = useMemo(
    () => (layout ? createPettyCashReplenishmentPreviewHtml(page.values, layout, company, signatories) : ""),
    [company, layout, page.values, signatories],
  );

  async function handleGeneratePdf() {
    if (!layout) return;
    try {
      await openPettyCashReplenishmentCustomizedPdf(page.values, layout, company, signatories);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to generate the PCR report PDF."));
    }
  }

  return (
    <ReportPreviewDrawer
      isOpen={isOpen}
      eyebrow="Cash disbursement"
      title="Petty Cash Replenishment Preview"
      description="Review the customized replenishment report before printing."
      onClose={onClose}
      onGeneratePdf={() => {
        void handleGeneratePdf();
      }}
    >
      {layout ? (
        <iframe title="Petty Cash Replenishment Report" srcDoc={html} className="h-[75vh] min-h-[600px] w-full border-0 bg-white" />
      ) : (
        <div className="p-10 text-center text-slate-500">Loading report layout...</div>
      )}
    </ReportPreviewDrawer>
  );
}
