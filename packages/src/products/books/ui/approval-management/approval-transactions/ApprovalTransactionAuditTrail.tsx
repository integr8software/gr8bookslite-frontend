"use client";

import { AlertCircle, Activity, LoaderCircle, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  GetApprovalTransactionAuditTrail,
  type ApprovalTransactionAuditEvent,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";

export function ApprovalTransactionAuditTrail({ moduleId, referenceId }: { moduleId?: string; referenceId?: string }) {
  const auditTrailQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionAuditTrail(moduleId, referenceId),
    queryFn: () => GetApprovalTransactionAuditTrail({ moduleId: moduleId!, referenceId: referenceId! }),
    enabled: Boolean(moduleId && referenceId),
    retry: false,
  });

  if (auditTrailQuery.isLoading) {
    return (
      <div className="grid min-h-56 content-center justify-items-center text-center" role="status">
        <LoaderCircle className="h-8 w-8 animate-spin text-skyblue" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-darknavy">Loading audit trail…</p>
      </div>
    );
  }

  if (auditTrailQuery.isError) {
    return (
      <div className="grid min-h-56 content-center justify-items-center text-center" role="alert">
        <AlertCircle className="h-8 w-8 text-rose-500" aria-hidden="true" />
        <h3 className="mt-3 text-sm font-bold text-darknavy">Could not load audit activity</h3>
        <p className="mt-1 max-w-sm text-xs text-darknavy/55">Check your connection and try again.</p>
        <button
          type="button"
          onClick={() => void auditTrailQuery.refetch()}
          className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-semibold text-darknavy hover:bg-offwhite"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
        </button>
      </div>
    );
  }

  const events = auditTrailQuery.data?.events ?? [];
  if (!events.length) {
    return (
      <div className="grid min-h-56 content-center justify-items-center text-center">
        <Activity className="h-8 w-8 text-darknavy/30" aria-hidden="true" />
        <h3 className="mt-3 text-sm font-bold text-darknavy">No audit activity yet</h3>
        <p className="mt-1 max-w-sm text-xs text-darknavy/55">Changes and approval actions for this transaction will appear here.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between border-b border-darknavy/10 pb-2">
        <h3 className="text-sm font-bold text-darknavy">Transaction Activity</h3>
        <span className="rounded-full bg-skyblue/10 px-2 py-0.5 text-[10px] font-bold text-skyblue">
          {auditTrailQuery.data?.total ?? events.length} events
        </span>
      </div>
      <ol className="ms-2 border-s border-darknavy/15">
        {events.map((event, index) => (
          <AuditEventItem key={event.id} event={event} isLast={index === events.length - 1} />
        ))}
      </ol>
      {(auditTrailQuery.data?.total ?? events.length) > events.length ? (
        <p className="text-center text-[10px] text-darknavy/45">Showing the latest {events.length} of {auditTrailQuery.data?.total} events.</p>
      ) : null}
    </div>
  );
}

function AuditEventItem({ event, isLast }: { event: ApprovalTransactionAuditEvent; isLast: boolean }) {
  return (
    <li className={`relative ms-5 ${isLast ? "pb-0" : "pb-5"}`}>
      <span className="absolute -start-[1.58rem] top-1 h-3 w-3 rounded-full border-2 border-white bg-skyblue ring-1 ring-skyblue/25" aria-hidden="true" />
      <p className="text-xs font-bold text-darknavy">{event.label}</p>
      <p className="mt-0.5 break-words text-xs leading-relaxed text-darknavy/65">{event.description}</p>
      <p className="mt-1 text-[10px] text-darknavy/45">{event.actorName} · {formatAuditTimestamp(event.createdAt)}</p>
    </li>
  );
}

function formatAuditTimestamp(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Time unavailable" : date.toLocaleString();
}
