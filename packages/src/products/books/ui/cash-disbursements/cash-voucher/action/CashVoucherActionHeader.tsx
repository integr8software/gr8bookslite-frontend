"use client";

import { useState } from "react";
import { useApprovalSubmissionPreview } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  CashVoucherLink,
  CashVoucherFormPageCopy,
  CashVoucherStatuses,
  getCashVoucherEditLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { canEditCashVoucherStatus, getCashVoucherStatusDialogCopy, getCashVoucherSubmitDialogCopy } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherActionData";
import type {
  CashVoucherActionHeaderProps,
  CashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { VoucherReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { FundPaymentCopySourceDisplay } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/FundPaymentCopyFromData";
import { useCashVoucherOverviewApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherOverviewApproval";
import { CashVoucherStatusActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherStatusActions";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";

export function CashVoucherActionHeader({
  mode,
  hasApprovalSetup,
  approvalAmount = 0,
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
  isCopyFromLoading = false,
  partyName = "",
  onCopyFrom,
  onCopyFromOpen,
  onCopyFromRefresh,
  onCancelSubmit,
  onConfirmSubmit,
  returnLink = CashVoucherLink,
  viewActions,
}: CashVoucherActionHeaderProps) {
  const [statusToConfirm, setStatusToConfirm] = useState<CashVoucherStatus | null>(null);
  const [reason, setReason] = useState("");
  const transactionLabel = transaction?.transactionNo ?? "Cash Voucher";
  const recordLabel = voucher?.voucherNo ?? transaction?.transactionNo ?? "this cash voucher";
  const editableRecordId = voucher?.id ?? transaction?.id;
  const currentStatus = voucher?.status ?? transaction?.status;
  const approval = useCashVoucherOverviewApproval({
    enabled: Boolean(hasApprovalSetup) && currentStatus === CashVoucherStatuses.ForApproval,
    referenceId: editableRecordId,
    referenceNo: recordLabel,
  });
  const isDraftEdit = mode === "edit" && (voucher?.status ?? transaction?.status) === CashVoucherStatuses.Draft;
  const isSaveAction = mode === "add" || isDraftEdit;
  const title =
    mode === "add" ? (
      CashVoucherFormPageCopy.add.title
    ) : (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span>
          {CashVoucherFormPageCopy[mode].title} | {recordLabel}
        </span>
        {voucher?.status ? <ModuleStatusBadge status={voucher.status} /> : null}
      </span>
    );
  const helperText = CashVoucherFormPageCopy[mode].description;
  const submitDialogCopy = pendingSubmitStatus
    ? getCashVoucherSubmitDialogCopy(isDraftEdit ? "add" : mode, pendingSubmitStatus, recordLabel)
    : null;
  const { message: approvalMessage, completesOnSave } = useApprovalSubmissionPreview({
    moduleCode: "CV",
    amount: approvalAmount,
    enabled: Boolean(pendingSubmitStatus) && pendingSubmitStatus !== CashVoucherStatuses.Draft,
    documentLabel: "cash voucher",
    completedVerb: "post",
  });
  const statusDialogCopy = statusToConfirm
    ? getCashVoucherStatusDialogCopy(statusToConfirm, recordLabel, voucher?.status ?? transaction?.status)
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
            {mode === "view" ? (
              <ModuleTransactionViewActions
                backHref={returnLink}
                onBack={onBack}
                editHref={voucher && editableRecordId && canEditCashVoucherStatus(voucher.status)
                  ? getCashVoucherEditLink(editableRecordId)
                  : undefined}
              >
                <CashVoucherStatusActions
                  hasApprovalSetup={hasApprovalSetup}
                  transaction={transaction}
                  voucher={voucher}
                  onRequestStatusConfirmation={setStatusToConfirm}
                  onUpdateStatus={onUpdateStatus}
                  onPreview={onPreview}
                />
                {viewActions}
              </ModuleTransactionViewActions>
            ) : (
              <>
                <Link href={returnLink} className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Link>
                {onDiscard ? (
                  <ModuleDraftDiscardAction
                    hasChanges={hasDiscardableChanges}
                    href={returnLink}
                    mode={mode}
                    onDiscard={onDiscard}
                  />
                ) : null}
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
                      sourceDisplay={FundPaymentCopySourceDisplay}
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
                              label: mode === "edit" ? "Update As Draft" : "Save As Draft",
                              onSelect: onSaveDraft,
                            },
                          ]
                        : []
                    }
                  />
                </span>
              </>
            )}
          </>
        }
      />
      {submitDialogCopy ? (
        <AppDialog
          isOpen
          title={submitDialogCopy.title}
          description={pendingSubmitStatus !== CashVoucherStatuses.Draft ? (approvalMessage ?? submitDialogCopy.description) : submitDialogCopy.description}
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
          isConfirmDisabled={statusToConfirm === CashVoucherStatuses.Disapproved && !reason.trim()}
          isPending={approval.isPending}
          content={
            statusToConfirm === CashVoucherStatuses.Disapproved ? (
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
          onConfirm={async () => {
            // Approve and Disapprove must go through the approval transaction so only the current approver can decide.
            if (statusToConfirm === CashVoucherStatuses.Posted || statusToConfirm === CashVoucherStatuses.Disapproved) {
              if (!(await approval.decide(statusToConfirm === CashVoucherStatuses.Posted ? "approve" : "disapprove", reason))) return;
            } else if (statusToConfirm) {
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
