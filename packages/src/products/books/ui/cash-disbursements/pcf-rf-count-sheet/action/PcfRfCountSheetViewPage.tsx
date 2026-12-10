"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowLeft, Ban, FileText, Pencil, Printer, RotateCcw, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  PcfRfCountSheetActionCopy,
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetHref,
  PcfRfCountSheetModuleTitle,
  PcfRfCountSheetStatusLabels,
  PcfRfSettlementStatusLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { createPcfRfCountSheetPrintData } from "@gr8books/frontend/products/books/data/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetData";
import { usePcfRfCountSheetExcessRetention } from "@gr8books/frontend/products/books/hooks/cash-disbursements/pcf-rf-count-sheet/usePcfRfCountSheetExcessRetention";
import { usePcfRfCountSheetCustomizedReport } from "@gr8books/frontend/products/books/hooks/cash-disbursements/pcf-rf-count-sheet/usePcfRfCountSheetCustomizedReport";
import {
  usePcfRfCountSheetViewPage,
  type PcfRfCountSheetStatusAction,
} from "@gr8books/frontend/products/books/hooks/cash-disbursements/pcf-rf-count-sheet/usePcfRfCountSheetViewPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { PcfRfCountSheetReportFrame } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/reports/PcfRfCountSheetReportFrame";
import { PcfRfCountSheetFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/action/PcfRfCountSheetFileAttachmentFields";
import { ModuleApprovalAuditPanel, type ModuleApprovalTimelineItem } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";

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
  const retention = usePcfRfCountSheetExcessRetention(record);
  const money = (value: number) => formatCurrency(value, record?.currencyCode ?? "PHP");
  const pendingCopy = page.pendingAction ? PcfRfCountSheetActionCopy[page.pendingAction] : null;
  const currentApprover = page.approvalTransaction?.approvers.find((approver) => approver.userId === page.approvalTransaction?.currentApproverId);
  const approvalHistory = useMemo<ModuleApprovalTimelineItem[]>(
    () =>
      page.isApprovalHistoryLoading
        ? [{ label: "Loading approval history", active: true }]
        : page.approvalHistory.map((event) => ({
            label: `${event.label} · ${event.actor}`,
            detail: event.remarks || undefined,
            timestamp: event.createdAt,
            completed: true,
          })),
    [page.approvalHistory, page.isApprovalHistoryLoading],
  );

  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={
          record ? (
            <span className="inline-flex flex-wrap items-center gap-2">
              <span>
                View {PcfRfCountSheetFundTypeLabels[record.fundType]} Count Sheet | {record.sheetNo}
              </span>
              <ModuleStatusBadge status={PcfRfCountSheetStatusLabels[record.status]} />
            </span>
          ) : (
            PcfRfCountSheetModuleTitle
          )
        }
        description="Review the count, reconciliation, approval, and supporting files."
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement document
          </>
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={PcfRfCountSheetHref} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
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

      {/* Status is shown in the title badge; this line only adds approver details. */}
      {record && (record.status === "FOR_APPROVAL" || record.approvedBy) ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-darknavy print:hidden">
          {record.status === "FOR_APPROVAL" ? (
            <span>
              <span className="font-semibold">Current approver:</span>{" "}
              {currentApprover?.name ?? (page.hasApprovalSetup ? "Waiting for the approval workflow" : "No approval workflow configured")}
            </span>
          ) : null}
          {record.approvedBy ? (
            <span>
              <span className="font-semibold">Approved by:</span> {record.approvedBy}
              {record.approvedAt ? ` · ${formatDateTime(record.approvedAt)}` : ""}
            </span>
          ) : null}
        </div>
      ) : null}

      {record ? <PcfRfCountSheetReportFrame html={report.html} isReady={report.isReady} title={`${report.reportLabel} ${record.sheetNo}`} /> : null}

      {record && (
        <TransactionSection number={1} title="Discrepancy Settlement" collapsible>
          <div className="grid gap-3 text-sm text-darknavy">
            <p>{PcfRfSettlementStatusLabels[record.settlementStatus]} · {record.countResult === "OVERAGE" ? "Recognized" : "Written off"}: {money(record.settledAmount)}</p>
            {record.countResult === "SHORTAGE" && record.restoredAmount > 0 ? <p>Recovered into the fund: {money(record.restoredAmount)}</p> : null}
            {record.countResult === "OVERAGE" ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p>
                  Returned: {money(record.restoredAmount)} · Kept in fund: {money(record.retainedAmount)} · Excess pending:{" "}
                  <span className={record.remainingExcessAmount > 0 ? "font-semibold text-coralpink" : undefined}>{money(record.remainingExcessAmount)}</span>
                </p>
                {retention.canRetain ? (
                  <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={retention.open}>
                    Keep Excess in Fund
                  </button>
                ) : null}
              </div>
            ) : null}
            {record.retainedAmount > 0 ? (
              <p className="text-darknavy/60">
                Kept by {record.retainedBy ?? "-"}{record.retainedAt ? ` · ${formatDateTime(record.retainedAt)}` : ""}{record.retentionRemarks ? ` · ${record.retentionRemarks}` : ""}
              </p>
            ) : null}
            <p className="text-darknavy/60">
              The original count and variance remain unchanged. Only posted documents settle the discrepancy.
              {record.countResult === "OVERAGE" ? " Excess pending is not spendable: return it on a receipt copied from this sheet, or keep it in the fund." : ""}
            </p>
            {record.settlementDocuments.map((document) => {
              const href = MODULE_ROUTE_MAP[document.type as keyof typeof MODULE_ROUTE_MAP];
              return <div key={`${document.type}:${document.id}`} className="flex flex-wrap justify-between gap-2 border-b border-darknavy/10 py-2">
                {href ? <Link className="text-skyblue hover:underline" href={`${href}/view/${document.id}`}>{document.type} {document.documentNo}</Link> : <span>{document.documentNo}</span>}
                <span>{document.status} · {formatCurrency(document.amount, record.currencyCode ?? "PHP")}</span>
              </div>;
            })}
          </div>
        </TransactionSection>
      )}

      {record ? (
        <TransactionSection number={2} title="Attachments, Approval & Audit" collapsible flush className="print:hidden">
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            moduleName="PCF/RF Count Sheet"
            recordId={record.id}
            approvalHistory={approvalHistory}
            attachments={record.attachments.length ? <PcfRfCountSheetFileAttachmentFields attachments={record.attachments} isReadonly /> : undefined}
            approvalDetails={
              page.canDecideApproval ? (
                <div className="grid gap-2 text-sm text-darknavy">
                  <label htmlFor="pcf-rf-approval-remarks" className="font-semibold">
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
                  {/* Same Approve / Disapprove buttons as the other cash disbursement documents. */}
                  <div className="flex flex-wrap justify-end gap-2">
                    <ModuleActionButton variant="secondary" icon={ThumbsUp} label="Approve" disabled={page.isActionPending} onAction={() => page.requestAction("approve")} />
                    <ModuleActionButton variant="secondary" icon={ThumbsDown} label="Disapprove" disabled={page.isActionPending} onAction={() => page.requestAction("disapprove")} />
                  </div>
                </div>
              ) : undefined
            }
          />
        </TransactionSection>
      ) : null}

      <AppDialog
        isOpen={retention.isOpen}
        title="Keep excess in the fund?"
        description="This raises the fund's allocation by the kept amount. No cash or journal entry moves. Enter 0 to reverse it."
        confirmLabel="Save"
        isPending={retention.isPending}
        onCancel={retention.close}
        onConfirm={retention.submit}
        content={
          <div className="grid gap-3 text-left text-sm text-darknavy">
            <label htmlFor="pcf-rf-retained-amount" className="grid gap-1">
              <span className="font-semibold">Amount kept in fund * (up to {money(retention.maxAmount)})</span>
              <input
                id="pcf-rf-retained-amount"
                inputMode="decimal"
                value={retention.amount}
                onChange={(event) => retention.setAmount(event.target.value)}
                className="h-9 rounded-md border border-darknavy/10 px-3 text-right"
              />
            </label>
            <label htmlFor="pcf-rf-retention-remarks" className="grid gap-1">
              <span className="font-semibold">Authorization / remarks</span>
              <AppLimitedTextarea
                id="pcf-rf-retention-remarks"
                value={retention.remarks}
                onChange={(event) => retention.setRemarks(event.target.value)}
                maxLength={500}
                className="min-h-16 resize-y rounded-md border-darknavy/10 px-3 py-2"
              />
            </label>
          </div>
        }
      />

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
