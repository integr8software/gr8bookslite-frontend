import { Ban, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  DisbursementVoucherStatuses,
  canApproveDisbursementVoucherStatus,
  canCancelDisbursementVoucherStatus,
  canDisapproveDisbursementVoucherStatus,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import type {
  DisbursementTransactionRecord,
  DisbursementVoucherRecord,
  DisbursementVoucherStatus,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { VoucherReportPreviewFormat } from "@/app/src/types/shared/reports/ReportTypes";
import { DisbursementVoucherActionHistory } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherActionHistory";
import { ModuleUi2Menu } from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2Menu";

export function DisbursementVoucherStatusActions({
  onRequestStatusConfirmation,
  onUpdateStatus,
  onPreview,
  transaction,
  voucher,
}: {
  onRequestStatusConfirmation: (status: DisbursementVoucherStatus) => void;
  onUpdateStatus?: (status: DisbursementVoucherStatus) => void;
  onPreview?: (format: VoucherReportPreviewFormat) => void;
  transaction?: DisbursementTransactionRecord;
  voucher?: DisbursementVoucherRecord;
}) {
  const actions = createDisbursementVoucherStatusActionItems({
    onRequestStatusConfirmation,
    onUpdateStatus,
    transaction,
    voucher,
  });
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {onPreview ? (
          <button
            type="button"
            onClick={() => onPreview("standard")}
            className="inline-flex h-9 items-center border border-[#9da9b9] bg-white px-3 text-sm font-semibold text-black hover:bg-[#f2f4f7]"
          >
            Preview
          </button>
        ) : null}
        <DisbursementVoucherActionHistory transaction={transaction} voucher={voucher} />
        <ModuleUi2Menu label="Disbursement voucher actions" buttonClassName="!text-black">
          {actions.map((action) => (
            <MenuAction key={action.label} action={action} />
          ))}
        </ModuleUi2Menu>
      </div>
    </>
  );
}

function createDisbursementVoucherStatusActionItems({
  onRequestStatusConfirmation,
  onUpdateStatus,
  transaction,
  voucher,
}: {
  onRequestStatusConfirmation: (status: DisbursementVoucherStatus) => void;
  onUpdateStatus?: (status: DisbursementVoucherStatus) => void;
  transaction?: DisbursementTransactionRecord;
  voucher?: DisbursementVoucherRecord;
}) {
  const status = voucher?.status ?? transaction?.status ?? DisbursementVoucherStatuses.Open;
  const isPosted = status === DisbursementVoucherStatuses.Posted;
  const isDisapproved = status === DisbursementVoucherStatuses.Disapproved;
  const isCancelled = status === DisbursementVoucherStatuses.Cancelled;
  const approvalUndoStatus: DisbursementVoucherStatus = DisbursementVoucherStatuses.ForApproval;
  const cancelStatus: DisbursementVoucherStatus = isCancelled
    ? voucher
      ? DisbursementVoucherStatuses.Draft
      : DisbursementVoucherStatuses.ForApproval
    : DisbursementVoucherStatuses.Cancelled;
  const actions: StatusAction[] = [
    {
      disabled: !onUpdateStatus || !canApproveDisbursementVoucherStatus(status),
      icon: isPosted ? Undo2 : ThumbsUp,
      label: isPosted ? "Undo Approved" : "Approve",
      onSelect: () => onRequestStatusConfirmation(isPosted ? approvalUndoStatus : DisbursementVoucherStatuses.Posted),
    },
    {
      disabled: !onUpdateStatus || !canDisapproveDisbursementVoucherStatus(status),
      icon: isDisapproved ? Undo2 : ThumbsDown,
      label: isDisapproved ? "Undo Disapproved" : "Disapprove",
      onSelect: () => onRequestStatusConfirmation(isDisapproved ? approvalUndoStatus : DisbursementVoucherStatuses.Disapproved),
      tone: isDisapproved ? "default" : "danger",
    },
    {
      disabled: !onUpdateStatus || !canCancelDisbursementVoucherStatus(status),
      icon: isCancelled ? Undo2 : Ban,
      label: isCancelled ? "Undo Cancelled" : "Cancel",
      onSelect: () => onRequestStatusConfirmation(cancelStatus),
      tone: isCancelled ? "default" : "warning",
    },
  ];

  return actions;
}

type StatusAction = { disabled?: boolean; icon: LucideIcon; label: string; onSelect: () => void; tone?: string };

function MenuAction({ action }: { action: StatusAction }) {
  const Icon = action.icon;

  return (
    <button
      type="button"
      disabled={action.disabled}
      onClick={action.onSelect}
      className={`flex h-9 w-full items-center gap-2 px-3 text-left text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${action.tone === "danger" ? "text-[#a32432] hover:bg-[#fff0f1]" : "text-black hover:bg-[#edf3fb]"}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {action.label}
    </button>
  );
}
