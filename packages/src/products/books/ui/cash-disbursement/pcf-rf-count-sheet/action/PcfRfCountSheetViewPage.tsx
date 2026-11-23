"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowLeft, Ban, Pencil, Printer, RotateCcw, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  PcfRfCountSheetActionCopy,
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetHref,
  PcfRfCountSheetModuleTitle,
  PcfRfCountSheetStatusLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { createPcfRfCountSheetPrintData } from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import { usePcfRfCountSheetCustomizedReport } from "@gr8books/frontend/products/books/hooks/cash-disbursement/pcf-rf-count-sheet/usePcfRfCountSheetCustomizedReport";
import {
  usePcfRfCountSheetViewPage,
  type PcfRfCountSheetStatusAction,
} from "@gr8books/frontend/products/books/hooks/cash-disbursement/pcf-rf-count-sheet/usePcfRfCountSheetViewPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { PcfRfCountSheetReportFrame } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/reports/PcfRfCountSheetReportFrame";

const StatusActionIcons: Record<PcfRfCountSheetStatusAction, typeof Undo2> = {
  recall: Undo2,
  reopen: RotateCcw,
  cancel: Ban,
  uncancel: RotateCcw,
};

export function PcfRfCountSheetViewPage() {
  const page = usePcfRfCountSheetViewPage();
  const { record } = page;
  const printData = useMemo(() => (record ? createPcfRfCountSheetPrintData(record) : null), [record]);
  const report = usePcfRfCountSheetCustomizedReport(printData);
  const pendingCopy = page.pendingAction ? PcfRfCountSheetActionCopy[page.pendingAction] : null;
  const currentApprover = page.approvalTransaction?.approvers.find((approver) => approver.userId === page.approvalTransaction?.currentApproverId);

  return (
    <section className="grid gap-5">
      <ModuleHeader
        titleAs="h1"
        title={record ? `${PcfRfCountSheetFundTypeLabels[record.fundType]} Count Sheet | ${record.sheetNo}` : PcfRfCountSheetModuleTitle}
        description="Read-only PCF/RF Count Sheet report"
        actions={
          <>
            <Link href={PcfRfCountSheetHref} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to reports
            </Link>
            {record && page.canEdit ? (
              <Link href={`${PcfRfCountSheetHref}/edit/${record.id}`} className={moduleHeaderActionClassNames.secondary}>
                <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
              </Link>
            ) : null}
            {page.statusActions.map((action) => {
              const Icon = StatusActionIcons[action];
              return (
                <button
                  key={action}
                  type="button"
                  disabled={page.isActionPending}
                  onClick={() => page.requestAction(action)}
                  className={moduleHeaderActionClassNames.secondary}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" /> {PcfRfCountSheetActionCopy[action].label}
                </button>
              );
            })}
            {record ? (
              <button type="button" disabled={!report.isReady} onClick={() => void report.openPdf()} className={moduleHeaderActionClassNames.primary}>
                <Printer className="h-4 w-4" aria-hidden="true" /> Print
              </button>
            ) : null}
          </>
        }
      />
      {page.isLoading ? <p className="rounded-lg bg-white p-6 text-sm text-darknavy/60">Loading report...</p> : null}
      {page.error ? (
        <p role="alert" className="rounded-lg border border-coralpink/30 bg-coralpink/5 p-6 text-sm text-coralpink">
          {page.error}
        </p>
      ) : null}

      {record ? (
        <div className="grid gap-3 rounded-lg border border-darknavy/10 bg-white p-4 text-sm text-darknavy print:hidden">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="flex items-center gap-2">
              <span className="font-semibold">Status</span>
              <ModuleStatusBadge status={PcfRfCountSheetStatusLabels[record.status]} />
            </span>
            {record.status === "FOR_APPROVAL" ? (
              <span>
                <span className="font-semibold">Current approver:</span>{" "}
                {currentApprover?.name ?? (page.hasApprovalSetup ? "Waiting for the approval workflow" : "No approval workflow configured")}
              </span>
            ) : null}
            {record.approvedBy ? (
              <span>
                <span className="font-semibold">Approved by:</span> {record.approvedBy}
                {record.approvedAt ? ` · ${new Date(record.approvedAt).toLocaleString()}` : ""}
              </span>
            ) : null}
          </div>

          {page.canDecideApproval ? (
            <div className="grid gap-2 border-t border-darknavy/10 pt-3">
              <label htmlFor="pcf-rf-approval-remarks" className="font-medium">
                Approval remarks
              </label>
              <AppLimitedTextarea
                id="pcf-rf-approval-remarks"
                value={page.approvalRemarks}
                onChange={(event) => page.setApprovalRemarks(event.target.value)}
                disabled={page.isActionPending}
                maxLength={500}
                className="min-h-16 resize-y rounded-md border-darknavy/10 px-3 py-2"
              />
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  disabled={page.isActionPending}
                  onClick={() => page.requestAction("disapprove")}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-coralpink/25 px-3 font-semibold text-coralpink hover:bg-coralpink/10 disabled:opacity-50"
                >
                  <ThumbsDown className="h-4 w-4" aria-hidden="true" /> Disapprove
                </button>
                <button
                  type="button"
                  disabled={page.isActionPending}
                  onClick={() => page.requestAction("approve")}
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-skyblue px-3 font-semibold text-white hover:bg-skyblue/90 disabled:opacity-50"
                >
                  <ThumbsUp className="h-4 w-4" aria-hidden="true" /> Approve
                </button>
              </div>
            </div>
          ) : null}

          {page.approvalHistory.length || page.isApprovalHistoryLoading ? (
            <div className="border-t border-darknavy/10 pt-3">
              <h2 className="mb-1 font-semibold">Approval history</h2>
              {page.isApprovalHistoryLoading ? (
                <p className="text-darknavy/60">Loading approval history...</p>
              ) : (
                <ul className="grid gap-1 text-darknavy/80">
                  {page.approvalHistory.map((event, index) => (
                    <li key={`${event.label}-${event.createdAt}-${index}`}>
                      <span className="font-medium text-darknavy">{event.label}</span> · {event.actor} · {new Date(event.createdAt).toLocaleString()}
                      {event.remarks ? ` · ${event.remarks}` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {record ? (
        <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white">
          <PcfRfCountSheetReportFrame html={report.html} isReady={report.isReady} title={`${report.reportLabel} ${record.sheetNo}`} />
        </div>
      ) : null}

      <AppDialog
        isOpen={Boolean(pendingCopy)}
        title={pendingCopy?.title ?? ""}
        description={pendingCopy?.description ?? ""}
        confirmLabel={pendingCopy?.label ?? "Confirm"}
        tone={pendingCopy?.tone === "danger" ? "danger" : "default"}
        isPending={page.isActionPending}
        onCancel={page.cancelPendingAction}
        onConfirm={page.confirmPendingAction}
      />
    </section>
  );
}
