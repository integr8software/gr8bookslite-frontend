"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  DisbursementVoucherLink,
  DisbursementVoucherStatuses,
  canEditDisbursementVoucherStatus,
  getDisbursementVoucherEditLink,
  getDisbursementVoucherSubmitDialogCopy,
} from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import type {
  DisbursementVoucherActionHeaderProps,
} from "@/app/src/products/accounting/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { AppDialog } from "@/app/src/shared/ui/dialogs/AppDialog";
import { ModuleActionButton } from "@/app/src/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@/app/src/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/shared/ui/modules/screen-elements/ModuleHeader";
import { VoucherReportPreviewAction } from "@/app/src/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@/app/src/products/accounting/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { ModuleTransactionViewActions } from "@/app/src/products/accounting/ui/transaction-screen/ModuleTransactionViewActions";

export function DisbursementVoucherActionHeader({
  mode,
  hasDiscardableChanges,
  isSubmitting,
  pendingSubmitStatus,
  transaction,
  voucher,
  onBack,
  onDiscard,
  onPreview,
  onSubmit,
  onSaveDraft,
  copyFromRecords = [],
  copyFromSources = [],
  isCopyFromLoading = false,
  partyName = "",
  onCopyFrom,
  onCopyFromOpen,
  onCopyFromRefresh,
  onCancelSubmit,
  onConfirmSubmit,
  returnLink = DisbursementVoucherLink,
}: DisbursementVoucherActionHeaderProps) {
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
      </span>
    );
  const helperText =
    mode === "view"
      ? "Review the transaction source and choose whether to create or update a voucher."
      : "Complete the voucher header and accounting entries on one page before saving.";
  const submitDialogCopy = pendingSubmitStatus
    ? getDisbursementVoucherSubmitDialogCopy(isDraftEdit ? "add" : mode, pendingSubmitStatus, recordLabel)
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
            {mode !== "view" ? (
              <Link href={returnLink} className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
            ) : null}
            {mode !== "view" && onDiscard ? (
              <ModuleDraftDiscardAction
                hasChanges={hasDiscardableChanges}
                href={returnLink}
                mode={mode}
                onDiscard={onDiscard}
              />
            ) : null}
            {mode === "view" ? (
              <ModuleTransactionViewActions
                backHref={returnLink}
                onPreview={() => onPreview?.("standard")}
                editHref={transaction && voucher && canEditDisbursementVoucherStatus(voucher.status)
                  ? getDisbursementVoucherEditLink(transaction.id)
                  : undefined}
              />
            ) : (
              <span className="inline-flex shrink-0 items-center gap-2">
                {onPreview ? <VoucherReportPreviewAction onPreview={onPreview} /> : null}
                {mode === "add" && onCopyFrom ? (
                  <TransactionCopyFromDropdown
                    density="compact"
                    onOpen={onCopyFromOpen}
                    isLoading={isCopyFromLoading}
                    enableSourceSearch
                    lockedPartyName={partyName}
                    records={copyFromRecords}
                    restrictToSameParty
                    sources={copyFromSources}
                    onApply={onCopyFrom}
                    onRefresh={onCopyFromRefresh}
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
    </>
  );
}
