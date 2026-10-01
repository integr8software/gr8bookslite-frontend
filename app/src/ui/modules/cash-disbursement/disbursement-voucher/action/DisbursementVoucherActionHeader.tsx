"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3, FileText, Save, Send, X } from "lucide-react";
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
import { AppCopyFromDropdown } from "@/app/src/ui/shared/transaction-setup/AppCopyFromDropdown";
import { DisbursementVoucherStatusActions } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherStatusActions";
import { ModuleUi2Button } from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2";
import { ModuleUi2DiscardAction } from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2DiscardAction";
import { ModuleUi2Menu } from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2Menu";
import { moduleAccentClassNames } from "@/app/src/ui/shared/module/module-table/utils";
import { ModuleHeader } from "@/app/src/ui/shared/module/layout/ModuleHeader";

export function DisbursementVoucherActionHeader({
  mode,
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
  const recordLabel = voucher?.voucherNo ?? transaction?.transactionNo ?? "this disbursement voucher";
  const isDraftEdit = mode === "edit" && (voucher?.status ?? transaction?.status) === DisbursementVoucherStatuses.Draft;
  const description =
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
        title={getTitle(mode, recordLabel, voucher?.status)}
        description={description}
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement document
          </>
        }
        actionsClassName="sm:self-end sm:justify-end"
        actions={
          <>
            <Link
              href={returnLink}
              onClick={onBack}
              className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap border border-[#9da9b9] bg-white px-4 text-sm font-semibold leading-none text-black hover:bg-[#f2f4f7]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              Back
            </Link>
            {mode === "view" ? (
              <>
                <DisbursementVoucherStatusActions
                  transaction={transaction}
                  voucher={voucher}
                  onRequestStatusConfirmation={setStatusToConfirm}
                  onUpdateStatus={onUpdateStatus}
                  onPreview={onPreview}
                />
                {transaction && voucher && canEditDisbursementVoucherStatus(voucher.status) ? (
                  <Link
                    href={getDisbursementVoucherEditLink(transaction.id)}
                    className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap bg-[#123d7a] px-3 text-sm font-bold text-white hover:bg-[#0d3266]"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Link>
                ) : null}
              </>
            ) : (
              <>
                {onSaveDraft ? (
                  <ModuleUi2Button
                    type="button"
                    className="!h-9 !w-auto !justify-center !leading-none !whitespace-nowrap !border-[#9da9b9] !px-4 !text-black hover:!bg-[#f2f4f7]"
                    disabled={isSubmitting}
                    onClick={onSaveDraft}
                  >
                    <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Save as Draft
                  </ModuleUi2Button>
                ) : null}
                {onDiscard ? (
                  <ModuleUi2DiscardAction
                    hasChanges={hasDiscardableChanges}
                    href={returnLink}
                    mode={mode}
                    className="!h-9 !w-auto !justify-center !leading-none !whitespace-nowrap !px-4"
                    onDiscard={onDiscard}
                  />
                ) : (
                  <Link
                    href={returnLink}
                    className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap border border-[#9da9b9] bg-white px-4 text-sm font-semibold leading-none text-black hover:bg-[#f2f4f7]"
                  >
                    <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Cancel
                  </Link>
                )}
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onSubmit}
                  className={`inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap px-4 text-[13px] font-bold leading-none disabled:opacity-50 ${moduleAccentClassNames.button}`}
                >
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Submit for Approval
                </button>
                {onPreview || (mode === "add" && onCopyFrom) ? (
                  <ModuleUi2Menu buttonClassName="!h-9 !w-9 !text-black">
                    {onPreview ? (
                      <button
                        type="button"
                        onClick={() => onPreview("standard")}
                        className="flex h-9 items-center px-3 text-left text-sm font-semibold text-black hover:bg-[#edf3fb]"
                      >
                        Preview
                      </button>
                    ) : null}
                    {mode === "add" && onCopyFrom ? (
                      <AppCopyFromDropdown
                        enableSourceSearch
                        lockedPartyName={partyName}
                        records={copyFromRecords}
                        restrictToSameParty
                        sources={copyFromSources}
                        showTriggerIcon={false}
                        showTriggerChevron={false}
                        triggerClassName="!h-9 !w-full !justify-start !rounded-none !border-0 !bg-transparent !px-3 !shadow-none hover:!bg-[#edf3fb]"
                        onApply={onCopyFrom}
                      />
                    ) : null}
                  </ModuleUi2Menu>
                ) : null}
              </>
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
          cancelLabel="Keep Current Status"
          confirmLabel={statusDialogCopy.confirmLabel}
          iconTone={statusDialogCopy.iconTone}
          pendingLabel={statusDialogCopy.pendingLabel}
          tone={statusDialogCopy.tone}
          onCancel={() => setStatusToConfirm(null)}
          onConfirm={() => {
            if (statusToConfirm) onUpdateStatus?.(statusToConfirm);
            setStatusToConfirm(null);
          }}
        />
      ) : null}
    </>
  );
}

function getTitle(mode: DisbursementVoucherActionHeaderProps["mode"], recordLabel: string, status?: string) {
  const title = mode === "add" ? "Disbursement Voucher" : `${mode === "view" ? "View" : "Edit"} Disbursement Voucher | ${recordLabel}`;

  return status ? (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span>{title}</span>
      <span className="rounded border border-[#aeb5bf] bg-[#f0f1f3] px-2 py-0.5 text-xs font-semibold text-black">{status}</span>
    </span>
  ) : (
    title
  );
}
