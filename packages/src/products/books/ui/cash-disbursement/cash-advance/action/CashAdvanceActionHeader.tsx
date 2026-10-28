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
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import type {
  CashAdvanceActionMode,
  CashAdvanceFormController,
  CashAdvanceRecord,
  CashAdvanceSubmitConfirmationAction,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { CashAdvanceStatus } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { CashAdvanceStatusActions } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceStatusActions";
import { CashAdvanceActionHistory } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceActionHistory";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { useCashAdvanceOverviewApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceOverviewApproval";

export function CashAdvanceActionHeader({
  availabilityWarning,
  mode,
  hasApprovalSetup,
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
  availabilityWarning?: string | null;
  mode: CashAdvanceActionMode;
  hasApprovalSetup?: boolean;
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
  const [isAvailabilityWarningOpen, setIsAvailabilityWarningOpen] = useState(false);
  const [statusToConfirm, setStatusToConfirm] = useState<CashAdvanceStatus | null>(null);
  const [disapprovalReason, setDisapprovalReason] = useState("");
  const approval = useCashAdvanceOverviewApproval({ enabled: hasApprovalSetup, referenceId: record?.id ?? "", referenceNo: record?.transNo ?? "" });
  const recordLabel = record?.transNo ?? "this cash advance";
  const statusDialogCopy = statusToConfirm ? getCashAdvanceStatusDialogCopy(statusToConfirm, recordLabel, record?.status) : null;
  const isSaveAction = mode === "add";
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

  const handleSaveClick = () => {
    const targetStatus = hasApprovalSetup ? CashAdvanceStatuses.ForApproval : CashAdvanceStatuses.Saved;
    if (onValidate && !onValidate(targetStatus)) {
      return;
    }
    if (availabilityWarning) {
      setIsAvailabilityWarningOpen(true);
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
            {mode === "view" && record && canEditCashAdvanceStatus(record.status) ? (
              <Link href={getCashAdvanceEditLink(record.id)} className={moduleHeaderActionClassNames.secondary}>
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Edit
              </Link>
            ) : null}
            {record ? <CashAdvanceActionHistory record={record} /> : null}
            {onPreview ? <ReportPreviewAction onPreview={onPreview} /> : null}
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
            {mode === "view" && record ? (
              <CashAdvanceStatusActions
                canDecideApproval={approval.canDecide}
                hasApprovalSetup={hasApprovalSetup}
                record={record}
                onRequestStatusConfirmation={setStatusToConfirm}
                onUpdateStatus={onUpdateStatus}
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
              ? mode === "add"
                ? hasApprovalSetup
                  ? "Are you sure you want to save this cash advance for approval?"
                  : "Are you sure you want to save this cash advance?"
                : "Are you sure you want to update this cash advance?"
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

      {isAvailabilityWarningOpen ? (
        <AppDialog
          isOpen
          title="Available Cash Advance Warning"
          description={`${availabilityWarning ?? ""} Do you still want to proceed with saving?`}
          confirmLabel="Proceed"
          cancelLabel="Cancel"
          tone="warning"
          onConfirm={() => {
            setIsAvailabilityWarningOpen(false);
            setSubmitConfirmation("save");
          }}
          onCancel={() => setIsAvailabilityWarningOpen(false)}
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
          isConfirmDisabled={statusToConfirm === CashAdvanceStatuses.Disapproved && !disapprovalReason.trim()}
          isPending={approval.isPending}
          content={
            statusToConfirm === CashAdvanceStatuses.Disapproved || (statusToConfirm === CashAdvanceStatuses.Saved && record?.status === CashAdvanceStatuses.ForApproval) ? (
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
            ) : undefined
          }
          onConfirm={async () => {
            if (!statusToConfirm) return;
            const targetStatus = statusToConfirm;
            const reason = disapprovalReason.trim();
            if (record?.status === CashAdvanceStatuses.ForApproval && (targetStatus === CashAdvanceStatuses.Saved || targetStatus === CashAdvanceStatuses.Disapproved)) {
              if (!(await approval.decide(targetStatus === CashAdvanceStatuses.Saved ? "approve" : "disapprove", reason))) return;
              await onApprovalDecided?.();
            } else {
              await onUpdateStatus(targetStatus, reason);
            }
            setStatusToConfirm(null);
            setDisapprovalReason("");
          }}
          onCancel={() => {
            setStatusToConfirm(null);
            setDisapprovalReason("");
          }}
        />
      ) : null}
    </>
  );
}
