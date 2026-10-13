"use client";

import type { ReactNode } from "react";
import type { SalesApprovalHistoryResponseDto } from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import { WorkspaceAuditLogsHref } from "@/app/src/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useSalesDocumentSupportQueries } from "@/app/src/hooks/modules/sales/shared/useSalesDocumentSupportQueries";
import {
  ModuleApprovalAuditPanel,
  type ModuleApprovalTimelineItem,
} from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

type SalesDocumentSupportSectionsProps = {
  number?: number;
  attachments?: ReactNode;
  apiPath: string;
  recordId?: string;
  status: string;
};

export function SalesDocumentSupportSections({ number = 5, attachments, apiPath, recordId, status }: SalesDocumentSupportSectionsProps) {
  const combinedAttachments = attachments !== undefined;
  const { approvalQuery, auditQuery } = useSalesDocumentSupportQueries(apiPath, recordId);
  const approvalHistory = makeApprovalTimeline(approvalQuery.data?.history);
  const auditTrailTotalCount = (auditQuery.data as { total?: number } | undefined)?.total;
  const auditTrail = (auditQuery.data?.events ?? []).map((event): ModuleApprovalTimelineItem => ({
    label: event.action
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b[a-z]/g, (letter) => letter.toUpperCase()),
    detail: [event.description, event.actorName].filter(Boolean).join(" · "),
    timestamp: event.timestamp,
  }));

  return (
    <ModuleSection
      number={number}
      title={combinedAttachments ? "Attachments, Approval & Audit" : "Approval & Audit"}
      collapsible
      flush={combinedAttachments}
    >
      {combinedAttachments ? (
        <>
          {recordId && (approvalQuery.isError || auditQuery.isError) ? (
            <p role="status" className="px-3 pt-3 text-sm text-red-700">
              Could not load this document’s history.
            </p>
          ) : null}
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            attachments={attachments}
            approvalHistory={approvalHistory}
            auditTrail={auditTrail}
            auditTrailTotalCount={auditTrailTotalCount}
            auditTrailHref={WorkspaceAuditLogsHref}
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
          auditTrailHref={WorkspaceAuditLogsHref}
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
    </ModuleSection>
  );
}

export function SalesDocumentFinancialSummary({
  number = 3,
  grossAmount,
  netAmount,
  taxAmount,
}: {
  number?: number;
  grossAmount: number | string;
  netAmount: number | string;
  taxAmount: number | string;
}) {
  const format = (amount: number | string) =>
    new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(amount) || 0);
  return (
    <ModuleSection number={number} title="Invoice Summary" collapsible>
      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          ["Net Amount", netAmount],
          ["Tax Amount", taxAmount],
          ["Gross Amount", grossAmount],
        ].map(([label, amount]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3">
            <dt className="text-xs font-medium text-darknavy/55">{label}</dt>
            <dd className="mt-1 text-base font-semibold tabular-nums text-darknavy">{format(amount)}</dd>
          </div>
        ))}
      </dl>
    </ModuleSection>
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
