"use client";

import Link from "next/link";
import { useApprovalSubmissionPreview } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import { ArrowLeft } from "lucide-react";
import {
  DisbursementVoucherLink,
  DisbursementVoucherStatuses,
  canEditDisbursementVoucherStatus,
  getDisbursementVoucherEditLink,
  getDisbursementVoucherSubmitDialogCopy,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import type {
  DisbursementVoucherActionHeaderProps,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { VoucherReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { FundPaymentCopySourceDisplay } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/FundPaymentCopyFromData";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";

export function DisbursementVoucherActionHeader({
  mode,
  hasDiscardableChanges,
  isSubmitting,
  pendingSubmitStatus,
  transaction,
  voucher,
  approvalAmount = 0,
  onBack,
  onDiscard,
  onPreview,
  onSubmit,
  onSubmitForApproval,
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
  viewActions,
}:DisbursementVoucherActionHeaderProps) {
  const transactionLabel = transaction?.transactionNo ?? "Disbursement voucher";
  const recordLabel = voucher?.voucherNo ?? transaction?.transactionNo ?? "this disbursement voucher";
  const isDraftEdit =
    mode === "edit" && (voucher?.status ?? transaction?.status) === DisbursementVoucherStatuses.Draft;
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
  const { message: approvalMessage, completesOnSave } = useApprovalSubmissionPreview({
    moduleCode: "DV",
    amount: approvalAmount,
    enabled: Boolean(pendingSubmitStatus) && pendingSubmitStatus !== DisbursementVoucherStatuses.Draft,
    documentLabel: "disbursement voucher",
    completedVerb: "post",
  });
  const submitDialogCopy = pendingSubmitStatus
    ? getDisbursementVoucherSubmitDialogCopy(mode, pendingSubmitStatus, recordLabel)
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
                previewAction={onPreview ? <VoucherReportPreviewAction onPreview={onPreview} /> : null}
                editHref={transaction && voucher && canEditDisbursementVoucherStatus(voucher.status)
                  ? getDisbursementVoucherEditLink(transaction.id)
                  : undefined}
              >
                {viewActions}
              </ModuleTransactionViewActions>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-2">
                {onPreview ? <VoucherReportPreviewAction onPreview={onPreview} /> : null}
                {onCopyFrom ? (
                  <TransactionCopyFromDropdown
                    density="compact"
                    onOpen={onCopyFromOpen}
                    isLoading={isCopyFromLoading}
                    enableSourceSearch
                    lockedPartyName={partyName}
                    records={copyFromRecords}
                    restrictToSameParty
                    sources={copyFromSources}
                    sourceDisplay={FundPaymentCopySourceDisplay}
                    onApply={onCopyFrom}
                    onRefresh={onCopyFromRefresh}
                  />
                ) : null}
                <ModuleActionButton
                  disabled={isSubmitting}
                  label="Save"
                  onAction={onSubmit}
                  menuItems={
                    mode === "add" && onSaveDraft
                      ? [
                          {
                            label: "Save As Draft",
                            onSelect: onSaveDraft,
                          },
                        ]
                      : isDraftEdit && onSubmitForApproval
                        ? [{ label: "Submit for Approval", onSelect: onSubmitForApproval }]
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
          description={pendingSubmitStatus !== DisbursementVoucherStatuses.Draft ? (approvalMessage ?? submitDialogCopy.description) : submitDialogCopy.description}
          confirmLabel={submitDialogCopy.confirmLabel}
          cancelLabel="Cancel"
          iconTone={submitDialogCopy.iconTone}
          isPending={isSubmitting}
          pendingLabel={submitDialogCopy.pendingLabel}
          tone="default"
          onCancel={onCancelSubmit}
          onConfirm={() => onConfirmSubmit()}
          secondaryAction={completesOnSave ? { label: "Save and Approve", onClick: () => onConfirmSubmit(true) } : undefined}
        />
      ) : null}
    </>
  );
}
