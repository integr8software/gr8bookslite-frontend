"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import type { CashAdvanceProcessState } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceVoucherSummaryTypes";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceReferenceData";
import { createCashAdvanceAdditionalReleaseReferences, createCashAdvanceLoadingSteps, getCashAdvanceProcessStage, getCashAdvanceRemainingReleaseAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceProcessData";
import { useCashAdvanceProcessTracker } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceProcessTracker";
import type { CashAdvanceProcessSource, CashAdvanceProcessTrackerProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceProcessTypes";
import { ModuleTransactionTracker, type ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export type CashAdvanceSettlementOption = { code: "DV" | "CV" | "AR" | "CR" | "OR"; label: string; onSelect: () => void };

type CashAdvanceProcessTrackerViewProps = CashAdvanceProcessTrackerProps & {
  // Opens the liquidation JV from the release voucher's tracker step.
  onCreateJournal?: () => void;
  // Replaces an empty Settlement step with clickable alternatives (DV or CV, or AR/CR/OR).
  settlementOptions?: CashAdvanceSettlementOption[];
};

export function CashAdvanceProcessTracker(props: CashAdvanceProcessTrackerViewProps & { tracker?: CashAdvanceProcessState }) {
  return props.tracker ? <CashAdvanceProcessTrackerView {...props} tracker={props.tracker} /> : <CashAdvanceProcessTrackerWithQueries {...props} />;
}

function CashAdvanceProcessTrackerWithQueries(props: CashAdvanceProcessTrackerViewProps) {
  const tracker = useCashAdvanceProcessTracker(props);
  return <CashAdvanceProcessTrackerView {...props} tracker={tracker} />;
}

function CashAdvanceProcessTrackerView({ tracker, ...props }: CashAdvanceProcessTrackerViewProps & { tracker: CashAdvanceProcessState }) {
  const selectorId = useId();
  const router = useRouter();
  // Only a known Cash Advance flow (copied CA sources) shows the CA step frame; otherwise keep the page's own fallback.
  if (tracker.isLoadingSources) return props.copiedSources?.length ? <CashAdvanceLoadingTracker documentType={props.documentType} documentNo={props.documentNo} /> : (props.fallback ?? null);
  if (props.copiedSources === undefined && tracker.sourceQuery.isError && !tracker.sourceQuery.data) return <p role="alert" className="text-sm">Could not load transaction workflow. <button type="button" className="underline" onClick={() => void tracker.sourceQuery.refetch()}>Retry</button></p>;
  if (!tracker.source) return props.fallback ?? null;
  const selector = tracker.sources.length > 1 ? <label htmlFor={selectorId} className="flex flex-wrap items-center gap-3 text-sm font-semibold text-darknavy">Cash Advance
    <select id={selectorId} className="rounded-md border border-slate-200 bg-white px-3 py-2" value={tracker.source.id} onChange={(event) => tracker.selectSource(event.target.value)}>
      {tracker.sources.map((source) => <option key={source.id} value={source.id}>{source.no || `Cash Advance #${source.id}`}</option>)}
    </select>
  </label> : null;
  if (!tracker.summary.data) return <div className="grid gap-2">{selector}{tracker.summary.isError ? <p role="alert" className="text-sm">Could not load Cash Advance workflow. <button type="button" className="underline" onClick={() => void tracker.summary.refetch()}>Retry</button></p> : <CashAdvanceLoadingTracker documentType={props.documentType} documentNo={props.documentNo} role={tracker.source.role} />}</div>;
  const summary = tracker.summary.data;
  const currentStage = getCashAdvanceProcessStage(tracker.source.role);
  const isNew = !props.documentId || props.copiedSources !== undefined && !(props.documentType === "JV"
    ? summary.journalVouchers.some((journal) => journal.id === props.documentId)
    : [...summary.documents, ...summary.pendingReleaseDocuments, ...(summary.awaitingCheckReleaseDocuments ?? [])].some((document) => document.type === props.documentType && document.documentId === props.documentId));
  const outcome = props.pendingOutcome ?? summary.outcome;
  const { onCreateJournal, settlementOptions } = props;
  // A saved release voucher offers the next release until the Cash Advance is fully released.
  const additionalReleases = currentStage === "RELEASE" && !isNew
    ? createCashAdvanceAdditionalReleaseReferences({
        amount: getCashAdvanceRemainingReleaseAmount(summary),
        sourceCaNo: summary.transactionNo || tracker.source.no,
        currency: summary.currencyCode,
        canCreateCv: summary.permissions.canCreateCv,
        canCreateDv: summary.permissions.canCreateDv,
      })
    : [];
  const steps: ModuleTransactionTrackerStep[] = [
    { code: "CA", label: "Cash Advance", documentNo: summary.transactionNo || tracker.source.no, href: getCashAdvanceViewLink(tracker.source.id) },
    ...createCashAdvanceWorkflowStages(summary, props.pendingOutcome)
      // Settlement is unknown until liquidation decides a refund or reimbursement.
      .filter((stage) => stage.code !== "SETTLEMENT" || stage.code === currentStage || stage.references.length > 0 || outcome === "For Refund" || outcome === "For Reimbursement")
      .flatMap((stage): ModuleTransactionTrackerStep[] => {
        if (isNew && stage.code === currentStage) {
          return [{ ...stage, documentNo: props.documentNo || props.documentType, label: processDocumentLabels[props.documentType], href: undefined, references: [...stage.references, { label: `${processDocumentLabels[props.documentType]} ${props.documentNo || ""} (Unsaved)`.replace(/\s+/g, " "), href: undefined }] }];
        }
        if (stage.code === "LIQUIDATION" && stage.code !== currentStage && stage.references.length === 0) return [{ code: "JV", label: "Journal Voucher" }];
        if (stage.code === "SETTLEMENT" && stage.code !== currentStage && stage.references.length === 0 && settlementOptions?.length) {
          return settlementOptions.map((option, index) => ({ code: option.code, documentNo: option.code, label: option.label, alternativeToPrevious: index > 0 }));
        }
        if (stage.code === "RELEASE" && additionalReleases.length) {
          return [{ ...stage, references: [...stage.references, ...additionalReleases], referenceMenuLabel: "View releases or create another release" }];
        }
        return [stage];
      }),
  ];
  return <div className="grid gap-2">{selector}<ModuleTransactionTracker
    showAllSteps
    label="Cash advance workflow"
    currentStep={currentStage}
    steps={steps}
    onStepClick={onCreateJournal || settlementOptions?.length ? (step) => {
      if (step.code === "JV" && !step.href && onCreateJournal) {
        onCreateJournal();
        return;
      }
      const settlementOption = step.href ? undefined : settlementOptions?.find((option) => option.code === step.code);
      if (settlementOption) {
        settlementOption.onSelect();
        return;
      }
      if (step.href) router.push(step.href);
    } : undefined}
  /></div>;
}

/** Same frame as the loaded tracker, without document links, while the workflow loads. */
function CashAdvanceLoadingTracker({ documentType, documentNo, role }: { documentType: CashAdvanceProcessTrackerProps["documentType"]; documentNo?: string; role?: CashAdvanceProcessSource["role"] }) {
  const loading = createCashAdvanceLoadingSteps(documentType, documentNo, role);
  return (
    <div role="status" aria-label="Loading Cash Advance workflow" aria-busy="true">
      <ModuleTransactionTracker showAllSteps label="Cash advance workflow" currentStep={loading.currentStep} steps={loading.steps} />
    </div>
  );
}

const processDocumentLabels: Record<CashAdvanceProcessTrackerProps["documentType"], string> = {
  CV: "Cash Voucher",
  DV: "Disbursement Voucher",
  JV: "Journal Voucher",
  AR: "Acknowledgement Receipt",
  CR: "Collection Receipt",
  OR: "Official Receipt",
};
