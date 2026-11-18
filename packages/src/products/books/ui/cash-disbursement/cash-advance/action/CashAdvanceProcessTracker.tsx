"use client";

import { useId } from "react";
import type { CashAdvanceProcessState } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceVoucherSummaryTypes";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import { getCashAdvanceProcessStage } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceProcessData";
import { useCashAdvanceProcessTracker } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessTracker";
import type { CashAdvanceProcessTrackerProps } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function CashAdvanceProcessTracker(props: CashAdvanceProcessTrackerProps & { tracker?: CashAdvanceProcessState }) {
  return props.tracker ? <CashAdvanceProcessTrackerView {...props} tracker={props.tracker} /> : <CashAdvanceProcessTrackerWithQueries {...props} />;
}

function CashAdvanceProcessTrackerWithQueries(props: CashAdvanceProcessTrackerProps) {
  const tracker = useCashAdvanceProcessTracker(props);
  return <CashAdvanceProcessTrackerView {...props} tracker={tracker} />;
}

function CashAdvanceProcessTrackerView({ tracker, ...props }: CashAdvanceProcessTrackerProps & { tracker: CashAdvanceProcessState }) {
  const selectorId = useId();
  if (tracker.isLoadingSources) return <p role="status" className="text-sm">Loading transaction workflow…</p>;
  if (props.copiedSources === undefined && tracker.sourceQuery.isError && !tracker.sourceQuery.data) return <p role="alert" className="text-sm">Could not load transaction workflow. <button type="button" className="underline" onClick={() => void tracker.sourceQuery.refetch()}>Retry</button></p>;
  if (!tracker.source) return props.fallback ?? null;
  const selector = tracker.sources.length > 1 ? <label htmlFor={selectorId} className="flex flex-wrap items-center gap-3 text-sm font-semibold text-darknavy">Cash Advance
    <select id={selectorId} className="rounded-md border border-slate-200 bg-white px-3 py-2" value={tracker.source.id} onChange={(event) => tracker.selectSource(event.target.value)}>
      {tracker.sources.map((source) => <option key={source.id} value={source.id}>{source.no || `Cash Advance #${source.id}`}</option>)}
    </select>
  </label> : null;
  if (!tracker.summary.data) return <div className="grid gap-2">{selector}{tracker.summary.isError ? <p role="alert" className="text-sm">Could not load Cash Advance workflow. <button type="button" className="underline" onClick={() => void tracker.summary.refetch()}>Retry</button></p> : <p role="status" className="text-sm">Loading Cash Advance workflow…</p>}</div>;
  const summary = tracker.summary.data;
  const currentStage = getCashAdvanceProcessStage(tracker.source.role);
  const isNew = !props.documentId || props.copiedSources !== undefined && !(props.documentType === "JV"
    ? summary.journalVouchers.some((journal) => journal.id === props.documentId)
    : [...summary.documents, ...summary.pendingReleaseDocuments].some((document) => document.type === props.documentType && document.documentId === props.documentId));
  return <div className="grid gap-2">{selector}<ModuleTransactionTracker
    label="Cash advance workflow"
    currentStep={currentStage}
    steps={[
      { code: "CA", label: "Cash Advance", documentNo: summary.transactionNo || tracker.source.no, href: getCashAdvanceViewLink(tracker.source.id) },
      ...createCashAdvanceWorkflowStages(summary, props.pendingOutcome).map((stage) => isNew && stage.code === currentStage
        ? { ...stage, documentNo: `New ${props.documentType}`, label: `${props.documentNo || "Unsaved"} · ${tracker.source.role === "REIMBURSEMENT" ? "Reimbursement" : tracker.source.role === "REFUND" ? "Refund" : tracker.source.role === "LIQUIDATION" ? "Liquidation" : "Release"}`, href: undefined, references: [...stage.references, { label: `New ${props.documentType} (Unsaved)`, href: undefined }] }
        : stage),
    ]}
  /></div>;
}
