"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ApprovalManagementHref } from "@gr8books/frontend/products/books/constants/approval-management/ApprovalManagementConstants";
import type { SalesApprovalHistoryResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useSalesDocumentSupportQueries } from "@gr8books/frontend/products/books/hooks/sales/shared/useSalesDocumentSupportQueries";
import {
  ModuleApprovalAuditPanel,
  type ModuleApprovalTimelineItem,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

type SalesDocumentSupportSectionsProps = {
  number?: number;
  attachments?: ReactNode;
  apiPath: string;
  recordId?: string;
  status: string;
  moduleName?: string;
  moduleCode?: string;
};

export function SalesDocumentSupportSections({ number = 5, attachments, apiPath, recordId, status, moduleName, moduleCode }: SalesDocumentSupportSectionsProps) {
  const combinedAttachments = attachments !== undefined;
  const { approvalQuery, auditQuery, routingQuery } = useSalesDocumentSupportQueries(apiPath, recordId, moduleCode);
  const approvalHistory: ModuleApprovalTimelineItem[] = !recordId && moduleName
    ? [{ label: `${moduleName} not saved`, detail: "Approval history will appear after saving.", active: true }]
    : makeApprovalTimeline(approvalQuery.data?.history);
  const auditTrailTotalCount = (auditQuery.data as { total?: number } | undefined)?.total;
  const auditTrail = !recordId && moduleName
    ? [{ label: "Not saved", detail: `Audit events will appear after this ${moduleName.toLowerCase()} is saved.` }]
    : (auditQuery.data?.events ?? []).map((event): ModuleApprovalTimelineItem => ({
      label: event.action
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b[a-z]/g, (letter) => letter.toUpperCase()),
      detail: [event.description, event.actorName].filter(Boolean).join(" · "),
      timestamp: event.timestamp,
    }));
  const auditTrailHref = moduleName
    ? `${WorkspaceAuditLogsHref}?module=${encodeURIComponent(moduleName)}&dateRange=all`
    : WorkspaceAuditLogsHref;

  return (
    <TransactionSection
      number={number}
      title={combinedAttachments ? "Attachments, Approval & Audit" : "Approval & Audit"}
      collapsible
      flush={combinedAttachments}
    >
      {moduleCode && recordId && status === "For Approval" ? (
        <div className="px-3 pt-3 text-sm">
          <Link className="font-semibold text-skyblue underline" href={`${ApprovalManagementHref}/approval-transactions?${new URLSearchParams({ moduleCode, referenceId: recordId })}`}>
            Open approval
          </Link>
        </div>
      ) : null}
      {combinedAttachments ? (
        <>
          {recordId && (approvalQuery.isError || auditQuery.isError || (moduleCode && routingQuery.isError)) ? (
            <p role="status" className="px-3 pt-3 text-sm text-red-700">
              Could not load this document’s history.
            </p>
          ) : null}
          <ModuleApprovalAuditPanel
            moduleName={moduleCode ? moduleName : undefined}
            recordId={moduleCode ? recordId : undefined}
            isUnsaved={!recordId}
            compact
            layout="three-column"
            attachments={attachments}
            approvalHistory={approvalHistory}
            auditTrail={auditTrail}
            auditTrailTotalCount={auditTrailTotalCount}
            auditTrailHref={auditTrailHref}
            currentApprover={approvalQuery.data?.history?.approvers?.find((item) => item.status.toUpperCase() === "PENDING")?.name ?? "-"}
            approvalLevel={approvalQuery.data?.history?.approvers?.length ? `Level ${approvalQuery.data.history.approvers.length}` : "-"}
          />
        </>
      ) : !recordId ? (
        <p className="text-sm text-darknavy/55">Save the document to view its approval and audit history.</p>
      ) : approvalQuery.isError || auditQuery.isError ? (
        <p role="status" className="text-sm text-red-700">
          Could not load this document’s history.
        </p>
      ) : (
        <ModuleApprovalAuditPanel
          approvalHistory={approvalHistory}
          auditTrail={auditTrail}
          auditTrailTotalCount={auditTrailTotalCount}
          auditTrailHref={auditTrailHref}
          currentApprover={
            approvalQuery.data?.history?.approvers?.find((item) => item.status.toUpperCase() === "PENDING")?.name ?? "No pending approver"
          }
          approvalLevel={
            approvalQuery.data?.history?.approvers?.length ? `Level ${approvalQuery.data.history.approvers.length}` : "Not submitted"
          }
          layout="three-column"
        />
      )}
      {!combinedAttachments &&
      recordId &&
      !approvalQuery.isLoading &&
      !auditQuery.isLoading &&
      !approvalQuery.data?.history?.approvers?.length &&
      status.toLowerCase() === "draft" ? (
        <p className="mt-2 text-xs text-darknavy/45">No approval routing has been submitted for this draft.</p>
      ) : null}
    </TransactionSection>
  );
}

function makeApprovalTimeline(history?: SalesApprovalHistoryResponseDto["history"]): ModuleApprovalTimelineItem[] {
  if (!history) return [];
  const items: ModuleApprovalTimelineItem[] = [];
  if (history.createdAt)
    items.push({
      label: "Document created",
      detail: `Current status: ${history.status ?? "Unknown"}`,
      completed: true,
      timestamp: history.createdAt,
    });
  if (history.submittedAt)
    items.push({ label: "Submitted for approval", detail: "Approval workflow started.", completed: true, timestamp: history.submittedAt });
  for (const approver of history.approvers ?? []) {
    const normalized = approver.status.toUpperCase();
    items.push({
      label: `Approval level ${approver.sequence}`,
      detail: [approver.name, approver.remarks].filter(Boolean).join(" · "),
      completed: normalized === "APPROVED",
      rejected: normalized === "DISAPPROVED" || normalized === "REJECTED",
      active: normalized === "PENDING",
      timestamp: approver.approvedAt,
    });
  }
  if (history.postedAt) items.push({ label: "Posted", detail: "Document was posted.", completed: true, timestamp: history.postedAt });
  if (history.disapprovedAt)
    items.push({ label: "Disapproved", detail: "Document was disapproved.", rejected: true, timestamp: history.disapprovedAt });
  return items;
}
