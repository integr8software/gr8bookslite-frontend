"use client";

import { ArrowLeft, FileText, ThumbsDown, ThumbsUp } from "lucide-react";
import {
  RevolvingFundReplenishmentConfirmationDialogConfirmLabels,
  RevolvingFundReplenishmentConfirmationDialogTitles,
  RevolvingFundReplenishmentLink,
  RevolvingFundReplenishmentStatuses,
  canApproveRevolvingFundReplenishment,
  canDisapproveRevolvingFundReplenishment,
  canEditRevolvingFundReplenishment,
  getRevolvingFundReplenishmentEditLink,
  getRevolvingFundReplenishmentStatusDialogCopy,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentActionPageState,
  RevolvingFundReplenishmentConfirmationAction,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { RevolvingFundReplenishmentStatusActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/action/RevolvingFundReplenishmentStatusActions";
import { useApprovalSubmissionMessage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";

export function RevolvingFundReplenishmentActionHeader({
  canDecideApproval = false,
  confirmation,
  hasApprovalSetup,
  isApprovalActionPending = false,
  onConfirm,
  onConfirmationChange,
  onPreview,
  onBack,
  page,
  approvalRemarks = "",
  onApprovalRemarksChange,
}: {
  canDecideApproval?: boolean;
  confirmation: RevolvingFundReplenishmentConfirmationAction | null;
  hasApprovalSetup: boolean;
  isApprovalActionPending?: boolean;
  onConfirm: () => Promise<void>;
  onConfirmationChange: (action: RevolvingFundReplenishmentConfirmationAction | null) => void;
  onPreview: () => void;
  onBack: () => void;
  page: RevolvingFundReplenishmentActionPageState;
  approvalRemarks?: string;
  onApprovalRemarksChange?: (remarks: string) => void;
}) {
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isSaveAction = page.mode === "add";
  const approvalMessage = useApprovalSubmissionMessage({
    moduleCode: "RFR", amount: page.totals.totalAmount, enabled: confirmation === "save", documentLabel: "revolving fund replenishment", completedVerb: "approve",
  });
  const statusDialogCopy =
    confirmation && confirmation !== "save" && confirmation !== "draft"
      ? getRevolvingFundReplenishmentStatusDialogCopy(
          confirmation,
          transactionNo,
          page.record?.status,
        )
      : null;
  const title =
    page.mode === "add" ? (
      "Add Revolving Fund Replenishment"
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {page.mode === "view" ? "View" : "Edit"} Revolving Fund Replenishment | {transactionNo}
        </span>
        <ModuleStatusBadge status={page.values.status} />
      </span>
    );

  return (
    <>
      <ModuleHeader
        variant="panel"
        title={title}
        titleAs="h1"
        description={
          page.mode === "view"
            ? "Review replenishment details, entries, and supporting files."
            : "Prepare revolving fund voucher entries for replenishment."
        }
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement document
          </>
        }
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            {page.mode === "view" ? (
              <ModuleTransactionViewActions
                backHref={RevolvingFundReplenishmentLink}
                backAction={onBack}
                backDisabled={page.isSubmitting}
                onPreview={onPreview}
                editHref={page.record && canEditRevolvingFundReplenishment(page.record.status)
                  ? getRevolvingFundReplenishmentEditLink(page.record.id)
                  : undefined}
              >
                {page.record && hasApprovalSetup && canDecideApproval && canApproveRevolvingFundReplenishment(page.record.status) ? (
                  <ModuleActionButton variant="secondary" icon={ThumbsUp} label="Approve" disabled={page.isSubmitting || isApprovalActionPending} onAction={() => onConfirmationChange("approve")} />
                ) : null}
                {page.record && hasApprovalSetup && canDecideApproval && canDisapproveRevolvingFundReplenishment(page.record.status) ? (
                  <ModuleActionButton variant="secondary" icon={ThumbsDown} label="Disapprove" disabled={page.isSubmitting || isApprovalActionPending} onAction={() => onConfirmationChange("disapprove")} />
                ) : null}
              </ModuleTransactionViewActions>
            ) : (
              <>
                <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onBack} disabled={page.isSubmitting}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </button>
                <ModuleDraftDiscardAction
                  hasChanges={page.hasDiscardableChanges}
                  href={RevolvingFundReplenishmentLink}
                  mode={page.mode}
                  onDiscard={page.discardDraft}
                />
                <ReportPreviewAction onPreview={onPreview} />
              </>
            )}
            {page.mode === "add" ? (
              <TransactionCopyFromDropdown
                density="compact"
                onOpen={page.refreshCopyFromRecords}
                isLoading={page.isCopyFromLoading}
                enableSourceSearch
                displayMode="petty-cash-voucher"
                lockedPartyName={page.values.partyName}
                records={page.revolvingFundCopyFromRecords}
                restrictToSameParty={false}
                selectionMode="multiple"
                showClearSelection
                sources={["Revolving Fund"]}
                onApply={page.copyFromRevolvingFund}
                onRefresh={page.refreshCopyFromRecords}
              />
            ) : null}
            {page.mode === "view" && page.record ? (
              <RevolvingFundReplenishmentStatusActions
                hasApprovalSetup={hasApprovalSetup}
                record={page.record}
                onRequestConfirmation={onConfirmationChange}
              />
            ) : null}
            {page.mode !== "view" ? (
              <ModuleActionButton
                disabled={page.isSubmitting || (page.mode === "edit" && page.isLoading)}
                label={isSaveAction ? "Save" : "Update"}
                onAction={() => {
                  const targetStatus = hasApprovalSetup
                    ? RevolvingFundReplenishmentStatuses.ForApproval
                    : RevolvingFundReplenishmentStatuses.Approved;
                  if (page.validate(targetStatus)) onConfirmationChange("save");
                }}
                menuItems={
                  page.mode === "add" || (page.mode === "edit" && page.values.status === RevolvingFundReplenishmentStatuses.Draft)
                    ? [
                        {
                          label: page.mode === "edit" ? "Update As Draft" : "Save As Draft",
                          onSelect: () => {
                            if (page.validate(RevolvingFundReplenishmentStatuses.Draft)) onConfirmationChange("draft");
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
      {confirmation ? (
        <AppDialog
          isOpen
          title={confirmation === "approve" ? transactionNo :
            statusDialogCopy?.title ??
            (confirmation === "save"
              ? !isSaveAction
                ? "Update Revolving Fund Replenishment?"
                : hasApprovalSetup
                  ? "Save and Submit Revolving Fund Replenishment?"
                  : "Save Revolving Fund Replenishment?"
              : confirmation
                ? RevolvingFundReplenishmentConfirmationDialogTitles[confirmation]
                : "")
          }
          description={confirmation === "approve" ? "Are you sure you want to approve this transaction?" :
            statusDialogCopy?.description ??
            (confirmation === "save"
              ? approvalMessage ?? (!isSaveAction
                ? `This will update ${transactionNo}.`
                : hasApprovalSetup
                  ? `This will save and submit ${transactionNo}.`
                  : `This will save ${transactionNo}.`)
              : `This will save ${transactionNo} as draft.`)
          }
          confirmLabel={
            statusDialogCopy?.confirmLabel ??
            (confirmation === "save"
              ? !isSaveAction
                ? "Update"
                : hasApprovalSetup
                  ? "Save and Submit"
                  : "Save"
              : confirmation
                ? RevolvingFundReplenishmentConfirmationDialogConfirmLabels[confirmation]
                : "Confirm")
          }
          cancelLabel={statusDialogCopy?.cancelLabel ?? "Cancel"}
          iconTone={confirmation === "approve" ? "approve" : statusDialogCopy?.iconTone ?? (confirmation === "save" ? (isSaveAction ? "save" : "update") : "save")}
          isPending={page.isSubmitting || isApprovalActionPending}
          pendingLabel={statusDialogCopy?.pendingLabel ?? (isApprovalActionPending ? "Processing..." : confirmation === "save" && !isSaveAction ? "Updating..." : "Saving...")}
          tone={statusDialogCopy?.tone ?? "default"}
          isConfirmDisabled={confirmation === "disapprove" && !approvalRemarks.trim()}
          content={
            confirmation === "disapprove" ? (
              <label className="block text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-darknavy/70">
                  Reason for Disapproval <span className="text-rose-500">*</span>
                </span>
                <textarea
                  value={approvalRemarks}
                  onChange={(e) => onApprovalRemarksChange?.(e.target.value)}
                  placeholder="Enter reason for disapproval..."
                  rows={3}
                  className="mt-1.5 w-full rounded-md border border-darknavy/15 p-2.5 text-sm text-darknavy outline-none focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                />
              </label>
            ) : confirmation === "approve" ? (
              <label className="block text-left">
                <span className="text-sm font-semibold text-darknavy">Remarks</span>
                <textarea value={approvalRemarks} onChange={(event) => onApprovalRemarksChange?.(event.target.value)} placeholder="Add remarks for this action" rows={3} className="mt-2 min-h-24 w-full rounded-md border border-darknavy/15 p-3 text-sm text-darknavy outline-none shadow-sm placeholder:text-darknavy/35 focus:border-skyblue focus:ring-2 focus:ring-skyblue/15" />
              </label>
            ) : undefined
          }
          onCancel={() => {
            onConfirmationChange(null);
            onApprovalRemarksChange?.("");
          }}
          onConfirm={onConfirm}
        />
      ) : null}
    </>
  );
}
