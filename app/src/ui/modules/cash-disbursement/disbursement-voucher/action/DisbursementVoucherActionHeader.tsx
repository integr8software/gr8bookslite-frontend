"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3 } from "lucide-react";
import {
  DisbursementVoucherLink,
  DisbursementVoucherStatuses,
  canEditDisbursementVoucherStatus,
  getDisbursementVoucherEditLink,
  getDisbursementVoucherStatusDialogCopy,
  getDisbursementVoucherSubmitDialogCopy,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import type {
  DisbursementVoucherActionHeaderProps,
  DisbursementVoucherStatus,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionButton } from "@/app/src/ui/shared/module/actions/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@/app/src/ui/shared/module/actions/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/feedback/ModuleStatusBadge";
import { VoucherReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";
import { AppCopyFromDropdown } from "@/app/src/ui/shared/transaction-setup/AppCopyFromDropdown";
import { DisbursementVoucherStatusActions } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherStatusActions";

export function DisbursementVoucherActionHeader({
  mode,
  hasApprovalSetup,
  hasDiscardableChanges,
  isSubmitting,
  pendingSubmitStatus,
  transaction,
  voucher,
  onBack,
  onDiscard,
  onUpdateStatus,
  onPreview,
  onSubmit,
  onSaveDraft,
  copyFromRecords = [],
  copyFromSources = [],
  partyName = "",
  onCopyFrom,
  onCancelSubmit,
  onConfirmSubmit,
  returnLink = DisbursementVoucherLink,
}: DisbursementVoucherActionHeaderProps) {
  const [statusToConfirm, setStatusToConfirm] = useState<DisbursementVoucherStatus | null>(null);
  const [reason, setReason] = useState("");
  const transactionLabel = transaction?.transactionNo ?? "Disbursement voucher";
  const recordLabel = voucher?.voucherNo ?? transaction?.transactionNo ?? "this disbursement voucher";
  const isDraftEdit =
    mode === "edit" && (voucher?.status ?? transaction?.status) === DisbursementVoucherStatuses.Draft;
  const isSaveAction = mode === "add" || isDraftEdit;
  const title =
    mode === "add" ? (
      "Add Disbursement Voucher"
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {mode === "view" ? "View" : "Edit"} Disbursement Voucher | {recordLabel}
        </span>
        {voucher?.status ? <ModuleStatusBadge status={voucher.status} /> : null}
      </span>
    );
  const helperText =
    mode === "view"
      ? "Review the transaction source and choose whether to create or update a voucher."
      : "Complete the voucher header and accounting entries on one page before saving.";
  const submitDialogCopy = pendingSubmitStatus
    ? getDisbursementVoucherSubmitDialogCopy(isDraftEdit ? "add" : mode, pendingSubmitStatus, recordLabel)
    : null;
  const statusDialogCopy = statusToConfirm
    ? getDisbursementVoucherStatusDialogCopy(statusToConfirm, recordLabel, voucher?.status ?? transaction?.status)
    : null;

  return (
    <>
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        eyebrow={transactionLabel}
        title={title}
        description={helperText}
        actionsClassName="items-center justify-end gap-2"
        actions={
          <>
            <Link href={returnLink} className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {mode !== "view" && onDiscard ? (
              <ModuleDraftDiscardAction
                hasChanges={hasDiscardableChanges}
                href={returnLink}
                mode={mode}
                onDiscard={onDiscard}
              />
            ) : null}
            {mode === "view" ? (
              <>
                <DisbursementVoucherStatusActions
                  hasApprovalSetup={hasApprovalSetup}
                  transaction={transaction}
                  voucher={voucher}
                  onRequestStatusConfirmation={setStatusToConfirm}
                  onUpdateStatus={onUpdateStatus}
                  onPreview={onPreview}
                />
                {transaction && voucher && canEditDisbursementVoucherStatus(voucher.status) ? (
                  <Link href={getDisbursementVoucherEditLink(transaction.id)} className={moduleHeaderActionClassNames.primary}>
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Link>
                ) : null}
              </>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-2">
                {onPreview ? <VoucherReportPreviewAction onPreview={onPreview} /> : null}
                {mode === "add" && onCopyFrom ? (
                  <AppCopyFromDropdown
                    enableSourceSearch
                    lockedPartyName={partyName}
                    records={copyFromRecords}
                    restrictToSameParty
                    sources={copyFromSources}
                    onApply={onCopyFrom}
                  />
                ) : null}
                <ModuleActionButton
                  disabled={isSubmitting}
                  label={isSaveAction ? "Save" : "Update"}
                  onAction={onSubmit}
                  menuItems={
                    isSaveAction && onSaveDraft
                      ? [
                          {
                            label: "Save As Draft",
                            onSelect: onSaveDraft,
                          },
                        ]
                      : []
                  }
                />
              </span>
            )}
          </>
        }
      />
      {submitDialogCopy ? (
        <AppDialog
          isOpen
          title={submitDialogCopy.title}
          description={submitDialogCopy.description}
          confirmLabel={submitDialogCopy.confirmLabel}
          cancelLabel="Cancel"
          iconTone={submitDialogCopy.iconTone}
          isPending={isSubmitting}
          pendingLabel={submitDialogCopy.pendingLabel}
          tone="default"
          onCancel={onCancelSubmit}
          onConfirm={onConfirmSubmit}
        />
      ) : null}
      {statusDialogCopy ? (
        <AppDialog
          isOpen
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
          confirmLabel={statusDialogCopy.confirmLabel}
          iconTone={statusDialogCopy.iconTone}
          pendingLabel={statusDialogCopy.pendingLabel}
          tone={statusDialogCopy.tone}
          isConfirmDisabled={statusToConfirm === DisbursementVoucherStatuses.Disapproved && !reason.trim()}
          content={
            statusToConfirm === DisbursementVoucherStatuses.Disapproved ? (
              <label className="block text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-darknavy/70">
                  Reason for Disapproval <span className="text-rose-500">*</span>
                </span>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason for disapproval..."
                  rows={3}
                  className="mt-1.5 w-full rounded-md border border-darknavy/15 p-2.5 text-sm text-darknavy outline-none focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                />
              </label>
            ) : undefined
          }
          onCancel={() => {
            setStatusToConfirm(null);
            setReason("");
          }}
          onConfirm={() => {
            if (statusToConfirm) {
              onUpdateStatus?.(statusToConfirm, reason.trim() || undefined);
            }
            setStatusToConfirm(null);
            setReason("");
          }}
        />
      ) : null}
    </>
  );
}
