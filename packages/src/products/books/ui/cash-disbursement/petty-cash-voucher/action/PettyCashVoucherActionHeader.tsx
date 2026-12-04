"use client";

import { FundVoucherReleaseButtons } from "@gr8books/frontend/products/books/ui/financial-maintenance/fund-maintenance/FundVoucherReleaseButtons";
import Link from "next/link";
import { ArrowLeft, Ban, FileText, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  getPettyCashVoucherEditLink,
  PettyCashVoucherConfirmationDialogCopy,
  PettyCashVoucherFormPageCopy,
  PettyCashVoucherLink,
  PettyCashVoucherStatuses,
  canApprovePettyCashVoucher,
  canCancelPettyCashVoucher,
  canDisapprovePettyCashVoucher,
  canReturnToDraftPettyCashVoucher,
  canUncancelPettyCashVoucher,
  canUndoApprovalPettyCashVoucher,
  canUndoDisapprovalPettyCashVoucher,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import {
  canEditPettyCashVoucher,
  getPettyCashVoucherStatusDialogCopy,
} from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import type { PettyCashVoucherActionHeaderProps } from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { useApprovalSubmissionMessage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { PettyCashVoucherCopySources } from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherCopyFromData";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";

export function PettyCashVoucherActionHeader({
  canDecideApproval = false,
  replenishmentNo = null,
  copyFromRecords = [],
  isCopyFromApplying = false,
  isCopyFromLoading = false,
  onCopyFrom,
  onCopyFromOpen,
  onCopyFromRefresh,
  confirmation,
  hasApprovalSetup,
  isApprovalActionPending = false,
  onConfirm,
  onConfirmationChange,
  onPreview,
  page,
  approvalRemarks = "",
  onApprovalRemarksChange,
}: PettyCashVoucherActionHeaderProps) {
  const transactionNo = page.record?.transactionNo ?? page.values.transactionNo;
  const isSaveAction = page.mode === "add";
  const approvalMessage = useApprovalSubmissionMessage({
    moduleCode: "PCV", amount: page.totals.disburseAmount, enabled: confirmation === "save", documentLabel: "petty cash voucher", completedVerb: "approve",
  });
  const statusDialogCopy =
    confirmation && confirmation !== "save" && confirmation !== "draft" && confirmation !== "saveRelease"
      ? getPettyCashVoucherStatusDialogCopy(
          confirmation,
          transactionNo,
          page.record?.status,
        )
      : null;
  const title =
    page.mode === "add" ? (
      PettyCashVoucherFormPageCopy.add.title
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {PettyCashVoucherFormPageCopy[page.mode].title} | {transactionNo}
        </span>
        <ModuleStatusBadge status={page.values.status} />
      </span>
    );

  const dialogTitle =
    statusDialogCopy?.title ??
    (confirmation === "save" && !isSaveAction
      ? "Update Petty Cash Voucher?"
      : confirmation
        ? PettyCashVoucherConfirmationDialogCopy[confirmation].title
        : "");
  const dialogDescription =
    statusDialogCopy?.description ??
    (confirmation === "save"
      ? approvalMessage ?? (isSaveAction
        ? hasApprovalSetup
          ? `This will save and submit ${transactionNo}.`
          : `This will save ${transactionNo}.`
        : `This will update ${transactionNo}.`)
      : confirmation === "saveRelease"
        ? `This will save ${transactionNo} and record that its cash was handed out now. The fund's cash on hand decreases. If the voucher needs approval, release the cash once it is approved.`
        : `This will save ${transactionNo} as draft.`);
  const dialogConfirmLabel =
    statusDialogCopy?.confirmLabel ??
    (confirmation === "save"
      ? isSaveAction
        ? hasApprovalSetup
          ? "Save and Submit"
          : "Save"
        : "Update"
      : confirmation
        ? PettyCashVoucherConfirmationDialogCopy[confirmation].confirmLabel
        : "Confirm");

  return (
    <>
      <ModuleHeader
        variant="panel"
        title={title}
        titleAs="h1"
        description={PettyCashVoucherFormPageCopy[page.mode].description}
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
                backHref={PettyCashVoucherLink}
                onBack={page.saveDraft}
                onPreview={onPreview}
                editHref={page.record && canEditPettyCashVoucher(page.record.status)
                  ? getPettyCashVoucherEditLink(page.record.id)
                  : undefined}
              />
            ) : (
              <>
                <Link href={PettyCashVoucherLink} className={moduleHeaderActionClassNames.secondary} onClick={page.saveDraft}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Link>
                <ModuleDraftDiscardAction
                  hasChanges={page.hasDiscardableChanges}
                  href={PettyCashVoucherLink}
                  mode={page.mode}
                  onDiscard={page.discardDraft}
                />
                <ReportPreviewAction onPreview={onPreview} />
              </>
            )}
            {page.mode === "view" && page.record && hasApprovalSetup && canDecideApproval && canApprovePettyCashVoucher(page.record.status) ? (
              <ModuleActionButton variant="secondary" icon={ThumbsUp} label="Approve" disabled={page.isSubmitting || isApprovalActionPending} onAction={() => onConfirmationChange("approve")} />
            ) : null}
            {page.mode === "view" && page.record && hasApprovalSetup && canDecideApproval && canDisapprovePettyCashVoucher(page.record.status) ? (
              <ModuleActionButton variant="secondary" icon={ThumbsDown} label="Disapprove" disabled={page.isSubmitting || isApprovalActionPending} onAction={() => onConfirmationChange("disapprove")} />
            ) : null}
            {page.mode === "add" && onCopyFrom ? (
              <TransactionCopyFromDropdown
                density="compact"
                onOpen={onCopyFromOpen}
                disabled={isCopyFromApplying}
                isApplying={isCopyFromApplying}
                isLoading={isCopyFromLoading}
                enableSourceSearch
                lockedPartyName={page.values.partyName}
                records={copyFromRecords}
                restrictToSameParty
                sources={[...PettyCashVoucherCopySources]}
                onApply={onCopyFrom}
                onRefresh={onCopyFromRefresh}
              />
            ) : null}
            {page.mode === "view" && page.record ? (
              <FundVoucherReleaseButtons
                voucherNo={page.record.transactionNo}
                isApproved={page.record.status === PettyCashVoucherStatuses.Approved}
                releasedAt={page.record.releasedAt}
                openingSource={page.record.openingSource}
                replenishmentNo={replenishmentNo}
                disabled={page.isSubmitting || page.isCashReleasePending}
                onAction={page.cashRelease}
              />
            ) : null}
            {page.mode === "view" && page.record && canCancelPettyCashVoucher(page.record.status) && !page.record.releasedAt ? (
              <ModuleActionButton
                variant="secondary"
                icon={Ban}
                label="Cancel"
                disabled={page.isSubmitting}
                onAction={() => onConfirmationChange("cancel")}
              />
            ) : null}
            {page.mode === "view" && page.record && canReturnToDraftPettyCashVoucher(page.record.status, hasApprovalSetup) ? (
              <ModuleActionButton
                variant="secondary"
                icon={Undo2}
                label="Return to Draft"
                disabled={page.isSubmitting}
                onAction={() => onConfirmationChange("returnDraft")}
              />
            ) : null}
            {page.mode === "view" && page.record && canUncancelPettyCashVoucher(page.record.status, hasApprovalSetup) ? (
              <ModuleActionButton variant="secondary" icon={Undo2} label="Uncancel" disabled={page.isSubmitting} onAction={() => onConfirmationChange("uncancel")} />
            ) : null}
            {page.mode === "view" && page.record && canUndoApprovalPettyCashVoucher(page.record.status) && hasApprovalSetup ? (
              <ModuleActionButton
                variant="secondary"
                icon={Undo2}
                label="Undo Approval"
                disabled={page.isSubmitting}
                onAction={() => onConfirmationChange("undoApproval")}
              />
            ) : null}
            {page.mode === "view" && page.record && canUndoDisapprovalPettyCashVoucher(page.record.status) && hasApprovalSetup ? (
              <ModuleActionButton
                variant="secondary"
                icon={Undo2}
                label="Undo Disapproval"
                disabled={page.isSubmitting}
                onAction={() => onConfirmationChange("undoDisapproval")}
              />
            ) : null}
            {page.mode !== "view" ? (
              <ModuleActionButton
                disabled={page.isSubmitting}
                label={isSaveAction ? "Save" : "Update"}
                onAction={() => {
                  const targetStatus = hasApprovalSetup
                    ? PettyCashVoucherStatuses.ForApproval
                    : PettyCashVoucherStatuses.Approved;
                  if (page.validate(targetStatus)) onConfirmationChange("save");
                }}
                menuItems={
                  page.mode === "add" || (page.mode === "edit" && page.values.status === PettyCashVoucherStatuses.Draft)
                    ? [
                        {
                          label: page.mode === "edit" ? "Update As Draft" : "Save As Draft",
                          disabled: isCopyFromApplying,
                          onSelect: () => {
                            if (page.validate(PettyCashVoucherStatuses.Draft)) onConfirmationChange("draft");
                          },
                        },
                        // Release Cash right after saving, for users who may release (PCV update access).
                        ...(page.canReleaseCash
                          ? [
                              {
                                label: page.mode === "edit" ? "Update and Release Cash" : "Save and Release Cash",
                                disabled: isCopyFromApplying || page.isCashReleasePending,
                                onSelect: () => {
                                  if (page.validate(PettyCashVoucherStatuses.ForApproval)) onConfirmationChange("saveRelease");
                                },
                              },
                            ]
                          : []),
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
          title={confirmation === "approve" ? transactionNo : dialogTitle}
          description={confirmation === "approve" ? "Are you sure you want to approve this transaction?" : dialogDescription}
          confirmLabel={dialogConfirmLabel}
          cancelLabel={statusDialogCopy?.cancelLabel ?? "Cancel"}
          iconTone={confirmation === "approve" ? "approve" : statusDialogCopy?.iconTone ?? (confirmation === "save" ? (isSaveAction ? "save" : "update") : "save")}
          isPending={page.isSubmitting || isApprovalActionPending}
          pendingLabel={
            statusDialogCopy?.pendingLabel ??
            (isApprovalActionPending ? "Processing..." : confirmation === "save" && !isSaveAction ? "Updating..." : "Saving...")
          }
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
