"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CornerUpLeft,
  Download,
  Eye,
  ExternalLink,
  FileText,
  LoaderCircle,
  Paperclip,
  Route,
  ThumbsDown,
  XCircle,
} from "lucide-react";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { joinClasses, moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { ApprovedStatus, DisapprovedStatus, DoneStatus, ReturnedForRevisionStatus } from "@gr8books/frontend/products/books/constants/approval-management/ApprovalTransactionConstants";
import {
  formatApproverStatus,
  getApprovalTransactionSourceHref,
} from "@gr8books/frontend/products/books/data/approval-management/ApprovalTransactionData";
import type { ApprovalTransactionRow } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { TransactionApprovalHistory } from "@gr8books/frontend/products/books/ui/transactions/approval/TransactionApprovalHistory";
import { ApprovalTransactionAuditTrail } from "./ApprovalTransactionAuditTrail";
import { AttachmentPreviewDialog } from "@gr8books/frontend/shared/ui/modules/attachments/AttachmentPreviewDialog";
import { PurchaseRequestQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestQueryKeys";
import { fetchPurchaseRequestById } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestApi";
import type { PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import { createPurchaseRequestCustomizedReportPdfBlob } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/reports/PurchaseRequestPdf";
import {
  enrichPurchaseRequestPrintRecord,
  formatPurchaseRequestCurrency,
  formatPurchaseRequestDate,
  getPurchaseRequestItemAmount,
  getPurchaseRequestTotal,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { fetchApprovalPreviewSource, hasConnectedApprovalAttachments, hasConnectedApprovalPreview, type ApprovalPreviewAttachment, type ApprovalPreviewSource } from "@gr8books/frontend/products/books/services/approval-management/ApprovalPreviewSource";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";

type Props = {
  isApproving: boolean;
  isDisapproving: boolean;
  isReturning: boolean;
  record: ApprovalTransactionRow | null;
  onApprove: (record: ApprovalTransactionRow) => void;
  onClose: () => void;
  onDisapprove: (record: ApprovalTransactionRow) => void;
  onReturn: (record: ApprovalTransactionRow) => void;
};

type ReviewTab = "details" | "document" | "attachments" | "history" | "audit";

const ReviewTabs: Array<{ id: ReviewTab; label: string; mobileLabel: string }> = [
  { id: "details", label: "Transaction Details", mobileLabel: "Details" },
  { id: "document", label: "Document Preview (PDF)", mobileLabel: "PDF Preview" },
  { id: "attachments", label: "Attachments", mobileLabel: "Attachments" },
  { id: "history", label: "Approval History", mobileLabel: "History" },
  { id: "audit", label: "Audit Trail", mobileLabel: "Audit Trail" },
];

export function ApprovalTransactionPreview({ isApproving, isDisapproving, isReturning, onApprove, onClose, onDisapprove, onReturn, record }: Props) {
  const [activeTab, setActiveTab] = useState<ReviewTab>("details");
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const companyId = authProfileQuery.data?.activeCompanyId ?? null;
  const companyLogoUrl = authProfileQuery.data?.companies?.find((company) => company.companyId === companyId)?.logoPublicUrl ?? "";
  const workspaceCompanyQuery = useWorkspaceCompanyRecord(companyId ? String(companyId) : undefined);
  const purchaseRequestQuery = useQuery({
    queryKey: PurchaseRequestQueryKeys.record(record?.referenceId ?? ""),
    queryFn: () => fetchPurchaseRequestById(record?.referenceId ?? ""),
    enabled: (activeTab === "document" || activeTab === "details" || activeTab === "attachments") && record?.moduleScope === "PR" && Boolean(record.referenceId),
    retry: false,
  });
  const connectedPreviewQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.previewSource(companyId, record?.moduleScope, record?.referenceId),
    queryFn: () => fetchApprovalPreviewSource(record!.moduleScope, record!.referenceId!),
    enabled: Boolean(record?.referenceId && hasConnectedApprovalPreview(record.moduleScope) && (activeTab === "document" || (activeTab === "attachments" && hasConnectedApprovalAttachments(record.moduleScope)))),
    retry: false,
  });
  const previewAttachments = record?.moduleScope === "PR"
    ? purchaseRequestQuery.data?.attachments
    : record && hasConnectedApprovalAttachments(record.moduleScope) ? connectedPreviewQuery.data?.attachments : undefined;
  const purchaseRequestPrintRecord = useMemo(
    () => purchaseRequestQuery.data
      ? enrichPurchaseRequestPrintRecord(purchaseRequestQuery.data, workspaceCompanyQuery.data, companyLogoUrl)
      : undefined,
    [companyLogoUrl, purchaseRequestQuery.data, workspaceCompanyQuery.data],
  );
  const isPurchaseRequestPrintContextLoading = Boolean(accessToken && authProfileQuery.isLoading)
    || Boolean(companyId && workspaceCompanyQuery.isLoading);
  useEffect(() => {
    setActiveTab("details");
  }, [record?.id]);
  const isPending = isApproving || isDisapproving || isReturning;
  const canAct = Boolean(record?.canAct && !isPending);
  const sourceHref = record ? getApprovalTransactionSourceHref(record) : null;

  return (
    <ModuleDrawer
      ariaLabel={record ? `Review approval transaction ${record.referenceNo}` : "Approval transaction review"}
      className="font-sans"
      compactMobileHeader
      isOpen={Boolean(record)}
      title="Review Approval"
      description={record ? `${record.moduleName} · ${record.referenceNo}` : "Review transaction"}
      eyebrow={
        <span className="inline-flex items-center gap-2 text-sm">
          <Route className="h-3.5 w-3.5" aria-hidden="true" /> Approval transaction
        </span>
      }
      footer={
        <div className="grid gap-2 pb-[env(safe-area-inset-bottom)]">
          {record && !record.canAct ? (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-center text-sm font-medium text-amber-900" role="status">
              {[ApprovedStatus, DisapprovedStatus, ReturnedForRevisionStatus].includes(record.transaction.status) || record.statusLabel === DoneStatus
                ? record.transaction.status === ReturnedForRevisionStatus
                  ? "This transaction was returned to the requester for revision."
                  : "This transaction is already complete."
                : `${record.statusLabel}. Only an eligible approver can take action.`}
            </p>
          ) : null}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={!canAct}
              onClick={() => record && onApprove(record)}
              className={joinClasses(
                "inline-flex min-h-12 items-center justify-center gap-1 rounded-lg px-2 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-45",
                moduleAccentClassNames.button,
              )}
            >
              <CheckCircle2 className={joinClasses("h-4 w-4 shrink-0", isApproving && "animate-pulse")} aria-hidden="true" />
              Approve
            </button>
            <button
              type="button"
              disabled={!canAct}
              onClick={() => record && onDisapprove(record)}
              className="inline-flex min-h-12 items-center justify-center gap-1 rounded-lg bg-rose-600 px-2 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isDisapproving ? <XCircle className="h-4 w-4 shrink-0 animate-pulse" aria-hidden="true" /> : <ThumbsDown className="h-4 w-4 shrink-0" aria-hidden="true" />}
              Reject
            </button>
            <button
              type="button"
              disabled={!canAct}
              onClick={() => record && onReturn(record)}
              className="inline-flex min-h-12 items-center justify-center gap-1 rounded-lg bg-amber-500 px-2 text-sm font-bold text-white transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/35 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CornerUpLeft className={joinClasses("h-4 w-4 shrink-0", isReturning && "animate-pulse")} aria-hidden="true" />
              <span className="leading-tight">Return for Revision</span>
            </button>
          </div>
        </div>
      }
      contentClassName="overscroll-contain overflow-x-hidden bg-offwhite/35"
      maxWidthClassName="max-w-none sm:max-w-5xl"
      onClose={onClose}
    >
      {record ? (
        <div className="grid min-h-full content-start gap-3 p-3 sm:gap-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-darknavy/10 bg-white p-3 shadow-sm">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-skyblue/10 text-skyblue" aria-hidden="true">
              <FileText className="h-7 w-7" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-extrabold text-darknavy">{record.moduleName}</h3>
                <span className="max-w-full break-all rounded-full bg-amber-100 px-2.5 py-1 text-sm font-extrabold text-darknavy">{record.referenceNo}</span>
              </div>
              <p className="mt-0.5 text-sm text-darknavy/60">{record.canAct ? "Ready for your decision." : record.statusLabel}</p>
            </div>
          </div>

          {record.moduleScope === "PR" ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="col-span-2 sm:col-span-1"><SummaryTile label="Amount" value={record.amount} /></div>
              <SummaryTile label="Requester" value={purchaseRequestQuery.data?.preparedBy || (purchaseRequestQuery.isLoading ? "Loading…" : "—")} />
              <SummaryTile label="Date Requested" value={purchaseRequestQuery.data ? formatPurchaseRequestDate(purchaseRequestQuery.data.prDate) : record.requestedAt} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 min-[480px]:grid-cols-4">
              <SummaryTile icon={<span className="text-lg font-extrabold">₱</span>} label="Amount" value={record.amount} />
              <SummaryTile icon={<Route className="h-5 w-5" />} label="Current Approver" value={record.currentApproverName} />
              <SummaryTile icon={<CalendarDays className="h-5 w-5" />} label="Date Requested" value={record.requestedAt} />
              <SummaryTile icon={<FileText className="h-5 w-5" />} label="Approval Rule" value={record.ruleName} />
            </div>
          )}

          <div className="border-b border-darknavy/10 bg-white px-1 sm:rounded-t-lg sm:border sm:border-b-0 sm:px-2">
            <div className="grid w-full grid-cols-3 sm:grid-cols-5" role="tablist" aria-label="Transaction review sections">
              {ReviewTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-11 min-w-0 border-b-2 px-1 text-center text-sm font-semibold leading-tight transition sm:px-2 ${activeTab === tab.id ? "border-skyblue text-skyblue" : "border-transparent text-darknavy/70 hover:text-darknavy"}`}
                >
                  <span className="hidden sm:inline">{tab.id === "attachments" ? `Attachments (${previewAttachments?.length ?? "—"})` : tab.label}</span>
                  <span className="sm:hidden">{tab.id === "attachments" ? `Attach. (${previewAttachments?.length ?? "—"})` : tab.mobileLabel}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-64 rounded-xl border border-darknavy/10 bg-white p-3 shadow-sm sm:p-4" role="tabpanel">
            {activeTab === "details" ? (
              record.moduleScope === "PR" ? (
                purchaseRequestQuery.isLoading ? (
                  <div className="grid min-h-56 content-center justify-items-center text-center" role="status">
                    <LoaderCircle className="h-8 w-8 animate-spin text-skyblue" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-darknavy">Loading transaction details…</p>
                  </div>
                ) : purchaseRequestQuery.data ? (
                  <PurchaseRequestTransactionDetails record={record} purchaseRequest={purchaseRequestQuery.data} />
                ) : (
                  <div className="grid min-h-56 content-center justify-items-center rounded-lg border border-dashed border-darknavy/15 bg-offwhite/40 px-5 text-center" role={purchaseRequestQuery.isError ? "alert" : "status"}>
                    <AlertCircle className="h-8 w-8 text-darknavy/35" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-darknavy">Transaction details unavailable</p>
                    <p className="mt-1 max-w-sm text-sm text-darknavy/55">
                      {purchaseRequestQuery.isError
                        ? "Could not load this Purchase Request's details."
                        : "No Purchase Request details were returned."}
                    </p>
                    <div className="mt-4 w-full max-w-sm"><ApprovalPathCard record={record} /></div>
                  </div>
                )
              ) : (
                <div className="grid gap-4 min-[480px]:grid-cols-2">
                  <section className="rounded-lg border border-darknavy/10 bg-white p-3">
                    <ReviewAccordion title="Transaction Details">
                      <dl className="divide-y divide-darknavy/10">
                        <DetailRow label="Document No." value={record.referenceNo} />
                        <DetailRow label="Module" value={record.moduleName} />
                        <DetailRow label="Amount" value={record.amount} />
                        <DetailRow label="Approval Rule" value={record.ruleName} />
                        <DetailRow label="Remarks" value={record.remarks} />
                      </dl>
                    </ReviewAccordion>
                  </section>
                  <ApprovalPathCard record={record} />
                </div>
              )
            ) : null}

            {activeTab === "document" ? (
              hasConnectedApprovalPreview(record.moduleScope) ? (
                connectedPreviewQuery.isLoading || isPurchaseRequestPrintContextLoading ? <PreviewLoading /> : connectedPreviewQuery.data ? (
                  <ConnectedDocumentPreview
                    record={record}
                    source={connectedPreviewQuery.data}
                    context={{ companyName: workspaceCompanyQuery.data?.name, companyAddress: workspaceCompanyQuery.data?.address, companyLogoUrl, workspaceCompany: workspaceCompanyQuery.data }}
                  />
                ) : <PreviewUnavailable message="Could not load this transaction's document." sourceHref={sourceHref} />
              ) : (
                <DocumentPreviewPanel
                  sourceHref={sourceHref}
                  isLoading={purchaseRequestQuery.isLoading || isPurchaseRequestPrintContextLoading}
                  error={purchaseRequestQuery.isError ? "Could not load the Purchase Request document." : null}
                  record={record}
                  purchaseRequest={purchaseRequestPrintRecord}
                />
              )
            ) : null}

            {activeTab === "attachments" ? (
              record.moduleScope === "PR" ? (
                purchaseRequestQuery.isLoading ? (
                  <div className="grid min-h-56 content-center justify-items-center text-center" role="status">
                    <LoaderCircle className="h-8 w-8 animate-spin text-skyblue" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-darknavy">Loading attachments…</p>
                  </div>
                ) : purchaseRequestQuery.data ? (
                  <ApprovalAttachmentsPanel attachments={purchaseRequestQuery.data.attachments ?? []} />
                ) : (
                  <ComingSoonPanel title="Attachments unavailable" description="Could not load this Purchase Request's attachments." />
                )
              ) : hasConnectedApprovalAttachments(record.moduleScope) ? (
                connectedPreviewQuery.isLoading ? <PreviewLoading /> : connectedPreviewQuery.data ? (
                  <ApprovalAttachmentsPanel attachments={connectedPreviewQuery.data.attachments} />
                ) : <PreviewUnavailable message="Could not load this transaction's attachments." sourceHref={sourceHref} />
              ) : (
                <ComingSoonPanel title="Attachments" description={`Attachment preview is not connected for ${record.moduleName} yet.`} />
              )
            ) : null}
            {activeTab === "audit" ? <ApprovalTransactionAuditTrail moduleId={record.moduleScope} referenceId={record.transaction.referenceId} /> : null}
            {activeTab === "history" ? (
              <div className="rounded-lg border border-darknavy/10 p-3 sm:p-4">
                <TransactionApprovalHistory moduleId={record.moduleScope} referenceId={record.transaction.referenceId} transaction={record.transaction} />
              </div>
            ) : null}
          </div>
          {sourceHref ? (
            <Link href={sourceHref} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-skyblue/30 bg-white px-4 text-sm font-semibold text-skyblue sm:hidden">
              View complete transaction <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </ModuleDrawer>
  );
}

function SummaryTile({ icon, label, value }: { icon?: ReactNode; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-darknavy/10 bg-white p-2.5 shadow-sm">
      {icon ? <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-skyblue/10 text-skyblue" aria-hidden="true">{icon}</span> : null}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-darknavy/70">{label}</p>
        <p className="break-words text-sm font-bold text-darknavy">{value}</p>
      </div>
    </div>
  );
}

function PurchaseRequestTransactionDetails({
  purchaseRequest,
  record,
}: {
  purchaseRequest: PurchaseRequestRecord;
  record: ApprovalTransactionRow;
}) {
  return (
    <div className="grid gap-2.5">
      <section className="rounded-lg border border-darknavy/10 bg-white p-2.5">
        <ReviewAccordion title="Transaction Details">
          <dl className="divide-y divide-darknavy/10">
            <DetailRow label="Supplier / Party" value={purchaseRequest.vceName || purchaseRequest.vceCode || "—"} />
            <DetailRow label="Purpose" value={purchaseRequest.forDepartment || purchaseRequest.projectName || "—"} />
            <DetailRow label="Remarks" value={purchaseRequest.remarks || "—"} />
          </dl>
        </ReviewAccordion>
      </section>

      <section className="rounded-lg border border-darknavy/10 bg-white p-2.5">
        <ReviewAccordion title={`Items (${purchaseRequest.items.length})`}>
          {purchaseRequest.items.length > 0 ? (
            <>
            <div className="mt-2 grid gap-2 md:hidden">
              {purchaseRequest.items.map((item, index) => (
                <article key={item.id} className="min-w-0 rounded-md border border-darknavy/10 bg-white p-2">
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-darknavy/70">{index + 1}. {item.itemCode || "Item"}</p>
                      <p className="break-words text-sm font-bold leading-tight text-darknavy">{item.description || "—"}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm text-darknavy/70">Item Amount</p>
                      <p className="text-sm font-bold text-darknavy">{formatPurchaseRequestCurrency(getPurchaseRequestItemAmount(item))}</p>
                    </div>
                  </div>
                  <div className="mt-1.5 grid grid-cols-3 gap-1 border-t border-darknavy/10 pt-1.5 text-sm">
                    <div><p className="text-darknavy/70">UOM</p><p className="font-semibold text-darknavy">{item.uom || "—"}</p></div>
                    <div className="text-center"><p className="text-darknavy/70">Qty</p><p className="font-semibold text-darknavy">{item.quantity}</p></div>
                    <div className="text-right"><p className="text-darknavy/70">Unit Cost</p><p className="font-semibold text-darknavy">{formatPurchaseRequestCurrency(item.cost)}</p></div>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-2 hidden overflow-x-auto rounded-md border border-darknavy/10 md:block">
              <table className="w-full min-w-[38rem] border-collapse text-[10px] text-darknavy">
                <thead className="bg-skyblue/10">
                  <tr>
                    <th className="border-b border-r border-darknavy/10 px-2 py-1.5 text-left">No.</th>
                    <th className="border-b border-r border-darknavy/10 px-2 py-1.5 text-left">Item Code</th>
                    <th className="border-b border-r border-darknavy/10 px-2 py-1.5 text-left">Item Name</th>
                    <th className="border-b border-r border-darknavy/10 px-2 py-1.5 text-left">UOM</th>
                    <th className="border-b border-r border-darknavy/10 px-2 py-1.5 text-right">Qty</th>
                    <th className="border-b border-r border-darknavy/10 px-2 py-1.5 text-right">Unit Cost</th>
                    <th className="border-b border-darknavy/10 px-2 py-1.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseRequest.items.map((item, index) => (
                    <tr key={item.id} className="odd:bg-white even:bg-offwhite/50">
                      <td className="border-b border-r border-darknavy/10 px-2 py-1.5">{index + 1}</td>
                      <td className="border-b border-r border-darknavy/10 px-2 py-1.5">{item.itemCode || "—"}</td>
                      <td className="border-b border-r border-darknavy/10 px-2 py-1.5">{item.description || "—"}</td>
                      <td className="border-b border-r border-darknavy/10 px-2 py-1.5">{item.uom || "—"}</td>
                      <td className="border-b border-r border-darknavy/10 px-2 py-1.5 text-right">{item.quantity}</td>
                      <td className="border-b border-r border-darknavy/10 px-2 py-1.5 text-right">{formatPurchaseRequestCurrency(item.cost)}</td>
                      <td className="border-b border-darknavy/10 px-2 py-1.5 text-right">{formatPurchaseRequestCurrency(getPurchaseRequestItemAmount(item))}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-skyblue/5 font-bold">
                  <tr>
                    <td colSpan={6} className="border-t border-darknavy/10 px-2 py-1.5 text-right">Total Amount</td>
                    <td className="border-t border-darknavy/10 px-2 py-1.5 text-right">{formatPurchaseRequestCurrency(getPurchaseRequestTotal(purchaseRequest))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div className="mt-1.5 flex items-center justify-between rounded-md bg-skyblue/5 px-2 py-1.5 text-sm font-bold text-darknavy md:hidden">
              <span>Total Amount</span><span>{formatPurchaseRequestCurrency(getPurchaseRequestTotal(purchaseRequest))}</span>
            </div>
            </>
          ) : (
            <p className="mt-2 rounded-md bg-offwhite/60 p-3 text-sm text-darknavy/55">No items on this transaction.</p>
          )}
        </ReviewAccordion>
      </section>

      <ApprovalPathCard record={record} />
    </div>
  );
}

function ReviewAccordion({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-darknavy [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5 text-skyblue" aria-hidden="true" />{title}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-darknavy/50 transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pt-1">{children}</div>
    </details>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2 py-2 text-sm leading-snug">
      <dt className="font-semibold text-darknavy/75">{label}</dt>
      <dd className="min-w-0 break-words text-darknavy">{value}</dd>
    </div>
  );
}

function ApprovalPathCard({ record }: { record: ApprovalTransactionRow }) {
  return (
    <section className="min-w-0 rounded-lg border border-darknavy/10 bg-white p-2.5">
      <ReviewAccordion title="Approval Path">
        <ApprovalPathSection record={record} />
      </ReviewAccordion>
    </section>
  );
}

function DocumentPreviewPanel({
  error,
  isLoading,
  purchaseRequest,
  record,
  sourceHref,
}: {
  error: string | null;
  isLoading: boolean;
  purchaseRequest?: PurchaseRequestRecord;
  record: ApprovalTransactionRow;
  sourceHref: string | null;
}) {
  if (record.moduleScope !== "PR") {
    return <ComingSoonPanel title="Document Preview" description={`The full-screen document preview is not connected for ${record.moduleName} yet.`} />;
  }

  if (isLoading) {
    return (
      <div className="grid min-h-56 content-center justify-items-center text-center" role="status">
        <LoaderCircle className="h-8 w-8 animate-spin text-skyblue" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-darknavy">Loading Purchase Request…</p>
      </div>
    );
  }

  if (error || !purchaseRequest) {
    return (
      <div className="grid min-h-56 content-center justify-items-center text-center">
        <AlertCircle className="h-8 w-8 text-rose-500" aria-hidden="true" />
        <h3 className="mt-3 text-sm font-bold text-darknavy">PDF preview unavailable</h3>
        <p className="mt-1 max-w-sm text-sm text-darknavy/55">{error ?? "This approval does not include a Purchase Request record."}</p>
        {sourceHref ? <Link href={sourceHref} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-skyblue px-4 text-sm font-semibold text-white">Open source record <ExternalLink className="h-4 w-4" aria-hidden="true" /></Link> : null}
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <InlinePurchaseRequestPdfViewer record={purchaseRequest} />
      <div className="grid gap-3">
        <section className="min-w-0 rounded-lg border border-darknavy/10 bg-white p-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-darknavy"><Route className="h-4 w-4 text-skyblue" aria-hidden="true" />Approval Path</h3>
          <ApprovalPathSection record={record} />
        </section>
      </div>
    </div>
  );
}

function InlinePurchaseRequestPdfViewer({ record }: { record: PurchaseRequestRecord }) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    let objectUrl: string | null = null;
    setPdfUrl(null);
    setError(null);

    void createPurchaseRequestCustomizedReportPdfBlob(record)
      .then((blob) => {
        if (!isCurrent) return;
        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      })
      .catch(() => {
        if (isCurrent) setError("Could not generate the Purchase Request PDF. Please try again.");
      });

    return () => {
      isCurrent = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [record]);

  return (
    <section className="overflow-hidden rounded-xl border border-darknavy/10 bg-slate-100 shadow-sm" aria-label={`Purchase Request PDF ${record.transNo}`}>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-darknavy/10 bg-white px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-skyblue/10 text-skyblue" aria-hidden="true">
            <FileText className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-darknavy">{record.transNo}.pdf</p>
            <p className="text-sm text-darknavy/50">Purchase Request document</p>
          </div>
        </div>
        {pdfUrl ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Open PDF in a new tab"
              className="inline-flex min-h-11 items-center gap-1 rounded-md border border-darknavy/15 bg-white px-2 text-sm font-semibold text-darknavy hover:bg-offwhite"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> <span className="hidden min-[380px]:inline">Open</span>
            </a>
            <a
              href={pdfUrl}
              download={`Purchase-Request-${record.transNo}.pdf`}
              className="inline-flex min-h-11 items-center gap-1 rounded-md bg-darknavy px-2.5 text-sm font-semibold text-white hover:bg-darknavy/90"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" /> Download
            </a>
          </div>
        ) : null}
      </div>
      <div className="flex h-[52dvh] min-h-72 max-h-[42rem] items-center justify-center p-2 sm:h-[58dvh] sm:p-3">
        {pdfUrl ? <iframe title={`Purchase Request PDF ${record.transNo}`} src={`${pdfUrl}#toolbar=0&navpanes=0&view=FitH`} className="h-full w-full rounded-md border border-darknavy/10 bg-white shadow-sm" /> : null}
        {!pdfUrl && !error ? (
          <div className="grid justify-items-center gap-2 px-5 text-center text-darknavy/65" role="status">
            <LoaderCircle className="h-7 w-7 animate-spin text-skyblue" aria-hidden="true" />
            <span className="text-sm font-semibold">Preparing {record.transNo}.pdf…</span>
          </div>
        ) : null}
        {error ? <p className="px-5 text-center text-sm font-semibold text-rose-700" role="alert">{error}</p> : null}
      </div>
    </section>
  );
}

function PreviewLoading() {
  return <div className="grid min-h-56 content-center justify-items-center text-center" role="status"><LoaderCircle className="h-8 w-8 animate-spin text-skyblue" aria-hidden="true" /><p className="mt-3 text-sm font-semibold text-darknavy">Loading transaction document…</p></div>;
}

function PreviewUnavailable({ message, sourceHref }: { message: string; sourceHref: string | null }) {
  return <div className="grid min-h-56 content-center justify-items-center text-center" role="alert"><AlertCircle className="h-8 w-8 text-rose-500" aria-hidden="true" /><p className="mt-3 text-sm font-bold text-darknavy">Preview unavailable</p><p className="mt-1 text-sm text-darknavy/55">{message}</p>{sourceHref ? <Link href={sourceHref} className="mt-4 text-sm font-semibold text-skyblue">Open source record</Link> : null}</div>;
}

function ConnectedDocumentPreview({ record, source, context }: {
  record: ApprovalTransactionRow;
  source: ApprovalPreviewSource;
  context: { companyName?: string; companyAddress?: string; companyLogoUrl?: string; workspaceCompany?: WorkspaceCompanyRecord };
}) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const { companyName, companyAddress, companyLogoUrl, workspaceCompany } = context;

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setPdfUrl(null);
    setError(false);
    void source.createPdfBlob({ companyName, companyAddress, companyLogoUrl, workspaceCompany })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [source, companyName, companyAddress, companyLogoUrl, workspaceCompany]);

  return <div className="grid gap-3">
    <section className="overflow-hidden rounded-xl border border-darknavy/10 bg-slate-100" aria-label={`${record.moduleName} PDF ${source.documentNo}`}>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-darknavy/10 bg-white px-3 py-2">
        <p className="min-w-0 truncate text-sm font-bold text-darknavy">{source.documentNo}.pdf</p>
        {pdfUrl ? <div className="flex gap-2"><a href={pdfUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-skyblue">Open</a><a href={pdfUrl} download={`${record.moduleScope}-${source.documentNo}.pdf`} className="text-sm font-semibold text-skyblue">Download</a></div> : null}
      </div>
      <div className="flex h-[52dvh] min-h-72 max-h-[42rem] items-center justify-center p-2 sm:h-[58dvh]">
        {pdfUrl ? <iframe title={`${record.moduleName} PDF ${source.documentNo}`} src={`${pdfUrl}#toolbar=0&navpanes=0&view=FitH`} className="h-full w-full rounded-md border border-darknavy/10 bg-white" /> : error ? <p role="alert" className="text-sm font-semibold text-rose-700">Could not generate this document PDF.</p> : <PreviewLoading />}
      </div>
    </section>
    <section className="rounded-lg border border-darknavy/10 bg-white p-3"><h3 className="text-sm font-bold text-darknavy">Approval Path</h3><ApprovalPathSection record={record} /></section>
  </div>;
}

function ApprovalAttachmentsPanel({ attachments }: { attachments: ApprovalPreviewAttachment[] }) {
  const [selectedAttachmentId, setSelectedAttachmentId] = useState<string | null>(null);
  const files = attachments ?? [];
  const selectedAttachment = files.find((attachment) => attachment.id === selectedAttachmentId) ?? files[0] ?? null;

  useEffect(() => {
    if (selectedAttachment && selectedAttachment.id !== selectedAttachmentId) {
      setSelectedAttachmentId(selectedAttachment.id);
    }
  }, [selectedAttachment, selectedAttachmentId]);

  return (
    <div className="grid content-start gap-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-darknavy">Attachments</h3>
          <p className="mt-0.5 text-sm text-darknavy/55">Preview the files saved with this transaction.</p>
        </div>
        <span className="rounded-full bg-skyblue/10 px-2.5 py-1 text-sm font-bold text-skyblue">{files.length} {files.length === 1 ? "file" : "files"}</span>
      </div>

      {files.length ? (
        <>
          {selectedAttachment ? (
            <AttachmentPreviewDialog
              mode="inline"
              attachment={selectedAttachment}
              onClose={() => setSelectedAttachmentId(files[0]?.id ?? null)}
            />
          ) : null}
          <ul className="grid gap-2">
            {files.map((attachment) => {
              const isSelected = selectedAttachment?.id === attachment.id;
              return (
                <li key={attachment.id} className={`flex min-w-0 items-center gap-3 rounded-lg border p-3 shadow-sm ${isSelected ? "border-skyblue/45 bg-skyblue/5" : "border-darknavy/10 bg-white"}`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-skyblue/10 text-skyblue" aria-hidden="true">
                    <Paperclip className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-darknavy" title={attachment.name}>{attachment.name}</p>
                    <p className="mt-0.5 text-sm text-darknavy/50">
                      {attachment.purpose === "ocr" ? "OCR document" : "Supporting file"}
                      {attachment.sizeLabel ? ` · ${attachment.sizeLabel}` : attachment.size ? ` · ${formatAttachmentSize(attachment.size)}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedAttachmentId(attachment.id)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-darknavy/15 bg-white px-2.5 text-sm font-semibold text-darknavy hover:bg-offwhite"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" /> {isSelected ? "Previewing" : "Preview"}
                    </button>
                    {attachment.dataUrl ? (
                      <a href={attachment.dataUrl} download={attachment.name} aria-label={`Download ${attachment.name}`} className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-darknavy text-white hover:bg-darknavy/90">
                        <Download className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <div className="grid min-h-52 content-center justify-items-center rounded-xl border border-dashed border-darknavy/20 bg-offwhite/50 px-5 text-center">
          <Paperclip className="h-8 w-8 text-darknavy/30" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-darknavy">No attachments found</p>
          <p className="mt-1 text-sm text-darknavy/55">This transaction has no saved supporting files.</p>
        </div>
      )}

    </div>
  );
}

function formatAttachmentSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function ApprovalPathSection({ record }: { record: ApprovalTransactionRow }) {
  const approvers = record.transaction.approvers.slice().sort((first, second) => first.sequence - second.sequence);

  return (
    <ol className="mt-2 grid gap-0">
      {approvers.map((approver, index) => {
        const isCurrent = record.transaction.currentApproverId === approver.userId;
        const isApproved = approver.status === ApprovedStatus;
        return (
          <li key={`${record.id}-${approver.userId}`} className="relative flex gap-2.5 pb-2.5 last:pb-0">
            {index < approvers.length - 1 ? <span className="absolute left-[13px] top-7 h-[calc(100%-1rem)] w-px bg-darknavy/15" aria-hidden="true" /> : null}
            <span className={joinClasses("z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full", isApproved ? "bg-emerald-100 text-emerald-700" : isCurrent ? "bg-skyblue/15 text-skyblue" : "bg-darknavy/5 text-darknavy/45")}>
              {isApproved ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <span className="text-sm font-bold">{approver.sequence}</span>}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className={`text-sm font-bold leading-tight ${isCurrent ? "text-skyblue" : "text-darknavy"}`}>{approver.name}{isCurrent ? " (You)" : ""}</p>
              <p className="text-sm leading-tight text-darknavy/55">{formatApproverStatus(approver)}</p>
              {approver.remarks ? <p className="mt-1 text-sm text-darknavy/65">{approver.remarks}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function ComingSoonPanel({ title, description }: { title: string; description: string }) {
  return (
    <div className="grid min-h-56 content-center justify-items-center text-center">
      <AlertCircle className="h-8 w-8 text-darknavy/30" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-bold text-darknavy">{title} is not connected yet</h3>
      <p className="mt-1 max-w-sm text-sm text-darknavy/55">{description}</p>
    </div>
  );
}
