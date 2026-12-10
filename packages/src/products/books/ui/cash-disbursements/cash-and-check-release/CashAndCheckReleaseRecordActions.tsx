"use client";

import { getCashVoucherCashActions } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCashReleaseData";
import {
  DisbursementVoucherCheckActionLabels,
  getDisbursementVoucherCheckActionAriaLabel,
  getDisbursementVoucherCheckActions,
  type DisbursementVoucherCheckAction,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import type { CashAndCheckReleaseRecordDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

const actionButton =
  "inline-flex items-center rounded-md border border-skyblue/30 bg-white px-2 py-1 text-xs font-semibold text-skyblue hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/30";

export function CashAndCheckReleaseRecordActions({
  record,
  canUpdate,
  onAction,
}: {
  record: CashAndCheckReleaseRecordDto;
  canUpdate: boolean;
  onAction: (record: CashAndCheckReleaseRecordDto, action: DisbursementVoucherCheckAction) => void;
}) {
  const isCash = record.voucherType === "CV";
  const actions: DisbursementVoucherCheckAction[] = !canUpdate
    ? []
    : isCash
      ? getCashVoucherCashActions(record.releaseStatus, record.allowedStatuses)
      : getDisbursementVoucherCheckActions(record.releaseStatus, record.allowedStatuses);
  const subject = isCash ? `cash of ${record.voucherNo}` : `check ${record.checkNo}`;
  if (!actions.length) return <span className="text-xs text-darknavy/50">—</span>;
  return (
    <div className="flex flex-wrap justify-center gap-1">
      {actions.map((action) => (
        <button
          key={action}
          type="button"
          className={actionButton}
          onClick={() => onAction(record, action)}
          aria-label={getDisbursementVoucherCheckActionAriaLabel(action, subject)}
        >
          {DisbursementVoucherCheckActionLabels[action]}
        </button>
      ))}
    </div>
  );
}
