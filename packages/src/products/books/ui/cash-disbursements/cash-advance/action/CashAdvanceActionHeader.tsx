"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3 } from "lucide-react";
import {
  CashAdvanceLink,
  CashAdvanceStatuses,
  canEditCashAdvanceStatus,
  getCashAdvanceEditLink,
  CashAdvanceSubmitConfirmationDialogConfirmLabels,
  CashAdvanceSubmitConfirmationDialogTitles,
  getCashAdvanceStatusDialogCopy,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import type {
  CashAdvanceActionMode,
  CashAdvanceFormController,
  CashAdvanceRecord,
  CashAdvanceSubmitConfirmationAction,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import type { CashAdvanceStatus } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { CashAdvanceStatusActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceStatusActions";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { useCashAdvanceOverviewApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceOverviewApproval";
import { useApprovalSubmissionMessage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import { CashAdvanceLimitExceptionPanel } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceLimitExceptionPanel";

export function CashAdvanceActionHeader({
  approval,
  limitWarning,
  onAcknowledgeOverLimit,
  limitAcknowledgement,
  onConfirmLimitAcknowledgement,
  onDismissLimitAcknowledgement,
  mode,
  hasApprovalSetup,
  amount = 0,
  hasDiscardableChanges,
  isSubmitting,
  onBack,
  onDiscard,
  onPreview,
  onApprovalDecided,
  onSaveDraft,
  onSubmit,
  onUpdateStatus,
  onValidate,
  record,
}: {
  approval: ReturnType<typeof useCashAdvanceOverviewApproval>;
  /** Over-limit warning under the allow-with-warning policy; the submitter must confirm it. */
  limitWarning?: string | null;
  onAcknowledgeOverLimit?: () => void;
  /** Warning returned by the backend when it needs confirmation (e.g. balances changed). */
  limitAcknowledgement?: string | null;
  onConfirmLimitAcknowledgement?: () => Promise<void>;
  onDismissLimitAcknowledgement?: () => void;
  mode: CashAdvanceActionMode;
  hasApprovalSetup?: boolean;
  /** Amount the approval rule is matched against for the save confirmation. */
  amount?: number;
  hasDiscardableChanges: boolean;
  isSubmitting?: boolean;
  onBack?: () => void;
  onDiscard?: () => void;
  onPreview?: () => void;
  onApprovalDecided?: () => Promise<void>;
  onSaveDraft?: () => boolean | void;
  onSubmit: () => boolean | void;
  onUpdateStatus: CashAdvanceFormController["updateEntryStatus"];
  onValidate?: (status?: CashAdvanceStatus) => boolean;
  record: CashAdvanceRecord | null;
}) {
  const [submitConfirmation, setSubmitConfirmation] = useState<CashAdvanceSubmitConfirmationAction | null>(null);
  const [isLimitWarningOpen, setIsLimitWarningOpen] = useState(false);
  const [isLimitExceptionAcknowledged, setIsLimitExceptionAcknowledged] = useState(false);
  const [statusToConfirm, setStatusToConfirm] = useState<CashAdvanceStatus | null>(null);
  const [disapprovalReason, setDisapprovalReason] = useState("");
  const recordLabel = record?.transNo ?? "this cash advance";
  const statusDialogCopy = statusToConfirm ? getCashAdvanceStatusDialogCopy(statusToConfirm, recordLabel, record?.status) : null;
  const isSaveAction = mode === "add";
  // Approving a Cash Advance submitted above a limit requires the approver's acknowledgement.
  const requiresLimitExceptionAcknowledgement =
    statusToConfirm === CashAdvanceStatuses.Saved && record?.status === CashAdvanceStatuses.ForApproval && record.limitEvaluation?.flagged === true;
  const title =
    mode === "add" ? (
      "Add Cash Advance"
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {mode === "view" ? "View" : "Edit"} Cash Advance | {recordLabel}
        </span>
        {record?.status ? <ModuleStatusBadge status={record.displayStatus ?? record.status} /> : null}
      </span>
    );

  const approvalMessage = useApprovalSubmissionMessage({
    moduleCode: "CA", amount, enabled: submitConfirmation === "save", documentLabel: "cash advance", completedVerb: "post",
  });

  const handleSaveClick = () => {
    const targetStatus = hasApprovalSetup ? CashAdvanceStatuses.ForApproval : CashAdvanceStatuses.Saved;
    if (onValidate && !onValidate(targetStatus)) {
      return;
    }
    if (limitWarning) {
      setIsLimitWarningOpen(true);
      return;
    }
    setSubmitConfirmation("save");
  };

  return (
    <>
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={title}
        description="Record party-level cash advances with entries, accounting, approvals, and attachments."
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={CashAdvanceLink} className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {mode !== "view" && onDiscard ? (
              <ModuleDraftDiscardAction hasChanges={hasDiscardableChanges} href={CashAdvanceLink} mode={mode} onDiscard={onDiscard} />
            ) : null}
            {onPreview ? <ReportPreviewAction onPreview={onPreview} /> : null}
            {mode === "view" && record ? (
              <CashAdvanceStatusActions
                canDecideApproval={approval.canDecide}
                hasApprovalSetup={hasApprovalSetup}
                record={record}
                onRequestStatusConfirmation={setStatusToConfirm}
                onUpdateStatus={onUpdateStatus}
              />
            ) : null}
            {mode === "view" && record && canEditCashAdvanceStatus(record.status) ? (
              <Link href={getCashAdvanceEditLink(record.id)} className={moduleHeaderActionClassNames.primary}>
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Edit
              </Link>
            ) : null}
            {mode !== "view" ? (
              <ModuleActionButton
                disabled={isSubmitting}
                label={isSaveAction ? "Save" : "Update"}
                onAction={handleSaveClick}
                menuItems={
                  (mode === "add" || (mode === "edit" && record?.status === CashAdvanceStatuses.Draft)) && onSaveDraft
                    ? [
                        {
                          label: mode === "edit" ? "Update As Draft" : "Save As Draft",
                          onSelect: () => {
                            if (onValidate && !onValidate(CashAdvanceStatuses.Draft)) {
                              return;
                            }
                            setSubmitConfirmation("draft");
                          },
                        },
                      ]
                    : []
                }
              />
            ) : null}
          </>
        }
      />

      {submitConfirmation ? (
        <AppDialog
          isOpen
          title={
            submitConfirmation === "save" && mode === "edit"
              ? "Update Cash Advance?"
              : CashAdvanceSubmitConfirmationDialogTitles[submitConfirmation]
          }
          description={
            submitConfirmation === "save"
              ? approvalMessage ?? (mode === "add"
                ? hasApprovalSetup
                  ? "Are you sure you want to save this cash advance for approval?"
                  : "Are you sure you want to save this cash advance?"
                : "Are you sure you want to update this cash advance?")
              : "Are you sure you want to save this cash advance as draft?"
          }
          confirmLabel={
            submitConfirmation === "save" && mode === "edit"
              ? "Update"
              : submitConfirmation === "save" && !hasApprovalSetup
                ? "Save"
                : CashAdvanceSubmitConfirmationDialogConfirmLabels[submitConfirmation]
          }
          cancelLabel="Cancel"
          iconTone={submitConfirmation === "save" ? "save" : "question"}
          isPending={isSubmitting}
          tone="default"
          onConfirm={() => {
            const action = submitConfirmation;
            setSubmitConfirmation(null);
            if (action === "save") {
              onSubmit();
            } else if (onSaveDraft) {
              onSaveDraft();
            }
          }}
          onCancel={() => setSubmitConfirmation(null)}
        />
      ) : null}

      {isLimitWarningOpen ? (
        <AppDialog
          isOpen
          title="Cash Advance Limit Warning"
          description={`${limitWarning ?? ""} Do you want to submit it for approval?`}
          confirmLabel="Submit with Warning"
          cancelLabel="Cancel"
          tone="warning"
          onConfirm={() => {
            setIsLimitWarningOpen(false);
            onAcknowledgeOverLimit?.();
            setSubmitConfirmation("save");
          }}
          onCancel={() => setIsLimitWarningOpen(false)}
        />
      ) : null}

      {limitAcknowledgement ? (
        <AppDialog
          isOpen
          title="Cash Advance Limit Warning"
          description={`${limitAcknowledgement} Do you want to submit it for approval?`}
          confirmLabel="Submit with Warning"
          cancelLabel="Cancel"
          tone="warning"
          onConfirm={() => void onConfirmLimitAcknowledgement?.()}
          onCancel={() => onDismissLimitAcknowledgement?.()}
        />
      ) : null}

      {statusDialogCopy ? (
        <AppDialog
          isOpen={statusToConfirm !== null}
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          confirmLabel={statusDialogCopy.confirmLabel}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
          iconTone={statusDialogCopy.iconTone}
          pendingLabel={statusDialogCopy.pendingLabel}
          tone={statusDialogCopy.tone}
          isConfirmDisabled={
            (requiresLimitExceptionAcknowledgement && !isLimitExceptionAcknowledged) ||
            (statusToConfirm === CashAdvanceStatuses.Disapproved && !disapprovalReason.trim()) ||
            (statusToConfirm === CashAdvanceStatuses.Saved && Boolean(approval.error || approval.isLoading))
          }
          isPending={approval.isPending}
          content={
            <>
              {requiresLimitExceptionAcknowledgement && record?.limitEvaluation ? (
                <div className="mb-3 grid gap-2 text-left">
                  <CashAdvanceLimitExceptionPanel evaluation={record.limitEvaluation} showStatus />
                  <label className="flex items-start gap-2 text-sm text-darknavy">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-darknavy"
                      checked={isLimitExceptionAcknowledged}
                      onChange={(event) => setIsLimitExceptionAcknowledged(event.target.checked)}
                    />
                    <span>I reviewed the Cash Advance limit exception and approve it.</span>
                  </label>
                </div>
              ) : null}
              {statusToConfirm === CashAdvanceStatuses.Saved && approval.canSetApprovedAmount && approval.error ? (
                <p role="alert" className="mb-3 text-sm text-coralpink">{approval.error} Review the Approved Amounts in the List of Cash Advances.</p>
              ) : null}
              {statusToConfirm === CashAdvanceStatuses.Disapproved || (statusToConfirm === CashAdvanceStatuses.Saved && record?.status === CashAdvanceStatuses.ForApproval) ? (
                <label className="block text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-darknavy/70">
                    {statusToConfirm === CashAdvanceStatuses.Disapproved ? <>Reason for Disapproval <span className="text-rose-500">*</span></> : "Remarks"}
                  </span>
                  <textarea
                    value={disapprovalReason}
                    onChange={(e) => setDisapprovalReason(e.target.value)}
                    placeholder={statusToConfirm === CashAdvanceStatuses.Disapproved ? "Enter reason for disapproval..." : "Add remarks for this action (optional)"}
                    rows={3}
                    className="mt-1.5 w-full rounded-md border border-darknavy/15 p-2.5 text-sm text-darknavy outline-none focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                  />
                </label>
              ) : null}
            </>
          }
          onConfirm={async () => {
            if (!statusToConfirm) return;
            const targetStatus = statusToConfirm;
            const reason = disapprovalReason.trim();
            if (record?.status === CashAdvanceStatuses.ForApproval && (targetStatus === CashAdvanceStatuses.Saved || targetStatus === CashAdvanceStatuses.Disapproved)) {
              if (!(await approval.decide(targetStatus === CashAdvanceStatuses.Saved ? "approve" : "disapprove", reason, isLimitExceptionAcknowledged))) return;
              await onApprovalDecided?.();
            } else {
              await onUpdateStatus(targetStatus, reason);
            }
            setStatusToConfirm(null);
            setDisapprovalReason("");
            setIsLimitExceptionAcknowledged(false);
            approval.resetApprovedAmount();
          }}
          onCancel={() => {
            setStatusToConfirm(null);
            setDisapprovalReason("");
            setIsLimitExceptionAcknowledged(false);
          }}
        />
      ) : null}
    </>
  );
}
