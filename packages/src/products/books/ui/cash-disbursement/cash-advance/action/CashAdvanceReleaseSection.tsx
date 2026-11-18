import Link from "next/link";
import { Fragment } from "react";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { formatCashAdvanceAmount, formatCashAdvanceDueAt } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

type Props = {
  number?: number;
  compact?: boolean;
  currency: string;
  isError: boolean;
  isLoading: boolean;
  onRetry: () => void;
  onClose?: () => void;
  isClosing?: boolean;
  requestedAmount: string;
  summary?: SettlementSummary;
  transactionNo?: string;
  canCreateCv?: boolean;
  canCreateDv?: boolean;
  onCreateRelease?: (kind: "CV" | "DV") => void;
};

export function CashAdvanceReleaseSection({ number = 5, compact = false, currency, isError, isLoading, onRetry, onClose, isClosing, requestedAmount, summary, transactionNo, canCreateCv, canCreateDv, onCreateRelease }: Props) {
  const displayCurrency = (summary?.currencyCode || currency).trim() || "PHP";
  const requested = Number(summary?.amounts.requested ?? requestedAmount);
  const approved = Number(summary?.amounts.approved ?? 0);
  const cancelled = Number(summary?.amounts.releaseCancelled ?? 0);
  const released = Number(summary?.amounts.released ?? 0);
  const availableToRelease = Math.max(0, approved - cancelled - released);
  const pendingReleaseAmount = summary?.pendingReleaseDocuments.reduce((sum, document) => sum + Number(document.amount), 0) ?? 0;
  const availableForNewRelease = Math.max(0, availableToRelease - pendingReleaseAmount);
  const liquidated = Number(summary?.amounts.liquidated ?? 0);
  const employeePayable = Number(summary?.amounts.employeePayable ?? Math.max(0, liquidated - released));
  const grossLiquidated = Number(summary?.amounts.grossLiquidated ?? liquidated);
  const withholding = Number(summary?.amounts.liquidationWithholding ?? 0);
  const refunded = Number(summary?.amounts.refunded ?? 0);
  const reimbursed = Number(summary?.amounts.reimbursed ?? 0);
  const settlementBalance = Number(summary?.amounts.advanceOutstanding ?? 0) + Number(summary?.amounts.reimbursementOutstanding ?? 0);
  const format = (amount: number) => formatAmount(amount);
  const groups = [
    {
      title: "Request & Release",
      rows: [
        { label: "Requested Amount", amount: requested },
        ...(summary?.approvalAmountEnabled ? [{ label: "Approved Amount", amount: approved }] : []),
        ...(cancelled > 0 ? [{ label: "Cancelled Release", amount: cancelled }] : []),
        { label: "Released Amount", amount: released },
      ],
      totalLabel: "Remaining to Release",
      totalAmount: availableToRelease,
    },
    {
      title: "Liquidation",
      rows: [
        { label: "Gross Expenses (VAT Included)", amount: grossLiquidated },
        { label: "Less Withholding Tax", amount: withholding },
        { label: "Liquidated Amount (Net Paid)", amount: liquidated },
        { label: "Unliquidated Amount", amount: Math.max(0, released - (liquidated - employeePayable)) },
      ],
      totalLabel: null,
      totalAmount: 0,
    },
    {
      title: "Settlement",
      rows: [
        { label: "Refund Outstanding", amount: summary?.outcome === "For Refund" ? Number(summary.amounts.advanceOutstanding) : 0 },
        { label: "Additional Reimbursement", amount: summary?.outcome === "For Reimbursement" ? Math.max(0, Number(summary.amounts.reimbursementOutstanding) + reimbursed) : 0 },
        { label: "Settled Amount", amount: refunded + reimbursed },
      ],
      totalLabel: "Settlement Balance",
      totalAmount: settlementBalance,
    },
  ];

  if (transactionNo && (isLoading || isError || !summary)) {
    return <TransactionSection number={number} title="Release and Settlement Summary" collapsible>
      {isLoading ? <p role="status" className="text-sm">Loading release information…</p>
        : <p role="alert" className="text-sm">Could not load release information. <button type="button" className="underline" onClick={onRetry}>Retry</button></p>}
    </TransactionSection>;
  }

  return (
    <TransactionSection
      number={number}
      title="Release and Settlement Summary"
      className="[&_h2]:text-black"
      flush
      collapsible
    >
      <div className="bg-offwhite/45 px-4 py-4">
        <div className={compact ? "grid grid-cols-1 gap-4" : "grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6"}>
          {groups.map((group) => (
            <div key={group.title} className={`min-w-0 border-b border-darknavy/15 pb-4 last:border-0 last:pb-0 ${compact ? "" : "lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6 lg:last:pr-0"}`}>
              <h3 className="mb-3 text-sm font-bold text-darknavy">{group.title}</h3>
              <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 text-sm tabular-nums text-black">
                {group.rows.map((row) => (
                  <Fragment key={row.label}>
                    <dt>{row.label}</dt>
                    <dd className="text-right">{format(row.amount)}</dd>
                  </Fragment>
                ))}
                {group.totalLabel ? <>
                  <dt className="border-t border-darknavy/15 pt-2 font-bold">{group.totalLabel}</dt>
                  <dd className="border-t border-darknavy/15 pt-2 text-right font-bold">{format(group.totalAmount)}</dd>
                </> : null}
              </dl>
            </div>
          ))}
        </div>
        {availableForNewRelease > 0 && onCreateRelease && (canCreateCv || canCreateDv) ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-darknavy/15 pt-3 text-sm text-darknavy">
            <p>Available for another release: <strong>{format(availableForNewRelease)}</strong></p>
            <div className="flex flex-wrap gap-2">
              {canCreateCv ? <button type="button" className="rounded-md border border-skyblue/40 px-3 py-2 font-semibold text-skyblue hover:bg-skyblue/10" onClick={() => onCreateRelease("CV")}>Create Cash Voucher release</button> : null}
              {canCreateDv ? <button type="button" className="rounded-md border border-skyblue/40 px-3 py-2 font-semibold text-skyblue hover:bg-skyblue/10" onClick={() => onCreateRelease("DV")}>Create Disbursement Voucher release</button> : null}
            </div>
          </div>
        ) : null}
        {summary?.releaseConfirmations?.length ? (
          <div className="mt-4 border-t border-darknavy/15 pt-3 text-sm text-darknavy">
            <h3 className="mb-2 font-bold">Confirmed Installment Releases</h3>
            <ul className="grid gap-1">
              {summary.releaseConfirmations.map((confirmation) => (
                <li key={`${confirmation.documentType}-${confirmation.documentId}`}>
                  <strong>{confirmation.documentType}</strong> — {confirmation.reason}
                  <span className="text-darknavy/60">
                    {" "}({confirmation.confirmedBy ?? "Unknown user"}, {formatCashAdvanceDueAt(confirmation.confirmedAt)})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <CashAdvanceSettlementActions currency={displayCurrency} summary={summary} transactionNo={transactionNo} />
        {summary?.canClose && summary.lifecycle !== "Closed" ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-darknavy/15 pt-3 text-sm text-darknavy">
            <p className="min-w-0 flex-1">Liquidation and settlement are complete. Close this Cash Advance to remove it from the employee&apos;s active Cash Advances and restore their available limit.</p>
            {summary.permissions.canUpdate && onClose ? (
              <button type="button" disabled={isClosing} onClick={onClose} className="shrink-0 rounded-md bg-darknavy px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
                {isClosing ? "Closing..." : "Close Cash Advance"}
              </button>
            ) : <p className="text-xs">A user with Cash Advance update permission can close this request from its View page.</p>}
          </div>
        ) : summary?.lifecycle === "Closed" ? (
          <p role="status" className="mt-4 border-t border-darknavy/15 pt-3 text-sm text-darknavy">Closed. This request no longer counts toward the employee&apos;s active Cash Advances.</p>
        ) : null}
      </div>
    </TransactionSection>
  );
}

export function CashAdvanceSettlementActions({ summary, transactionNo, journalVoucherId }: { currency: string; summary?: SettlementSummary; transactionNo?: string; journalVoucherId?: string }) {
  const amount = (value: string) => formatCashAdvanceAmount(Number(value));
  const pendingRefund = summary?.documents.some((document) => document.purpose === "REFUND" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status));
  const pendingReimbursement = summary?.documents.some((document) => document.purpose === "REIMBURSEMENT" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status));
  const refundQuery = transactionNo ? new URLSearchParams({ sourceCaNo: transactionNo, settlement: "refund" }) : null;
  const reimbursementQuery = transactionNo && summary?.reimbursementJournalId
    ? new URLSearchParams({ sourceCaNo: transactionNo, sourceJvId: summary.reimbursementJournalId, settlement: "reimbursement" }) : null;
  const actionClass = "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-skyblue/40 px-3 py-1.5 text-center text-sm font-semibold text-skyblue hover:bg-skyblue/10";
  const needsRefund = summary?.outcome === "For Refund" && Number(summary.amounts.advanceOutstanding) > 0;
  const needsReimbursement = summary?.outcome === "For Reimbursement" && Number(summary.amounts.reimbursementOutstanding) > 0;
  const showRefundActions = needsRefund && !pendingRefund && !summary?.classificationWarning;
  const canRefundTo = (type: "AR" | "CR" | "OR") =>
    summary?.allowedRefundDocumentTypes.includes(type) &&
    (summary.allowMultipleRefundDestinations || !summary.refundDocumentType || summary.refundDocumentType === type);
  const reimbursementJournalId = summary?.reimbursementJournalId;
  const showReimbursementActions = needsReimbursement && !pendingReimbursement && !summary.classificationWarning &&
    reimbursementJournalId && (summary.permissions.canCreateReimbursementCash || summary.permissions.canCreateReimbursementCheck);

  return (summary && (needsRefund || needsReimbursement || summary.classificationWarning || summary.reimbursementWarning || summary.historicalWarning) ?
        <div className="mt-4 w-full border-t border-darknavy/15 pt-3 text-sm text-darknavy">
          {needsRefund && pendingRefund ? <p role="status" className="mt-2 text-right text-xs">A return receipt is in progress.</p> : null}
          {needsReimbursement ? <p className="text-right">Reimbursement outstanding: <strong>{amount(summary.amounts.reimbursementOutstanding)}</strong></p> : null}
          {needsReimbursement && pendingReimbursement ? <p role="status" className="mt-2 text-right text-xs">A reimbursement voucher is in progress.</p> : null}
          {summary.classificationWarning ? <p role="alert" className="mt-3 text-amber-700">{summary.classificationWarning}</p> : null}
          {summary.reimbursementWarning ? <p role="alert" className="mt-3 text-amber-700">{summary.reimbursementWarning}</p> : null}
          {summary.historicalWarning ? <p role="alert" className="mt-3 text-amber-700">{summary.historicalWarning}</p> : null}
          {showRefundActions || showReimbursementActions ? <div className="flex w-full flex-wrap justify-end gap-2">
            {showRefundActions ? <>
              {summary.permissions.canCreateOr && canRefundTo("OR") ? <Link className={actionClass} href={`${OfficialReceiptHref}/add?${refundQuery}`}>Return unused advance through Official Receipt</Link> : null}
              {summary.permissions.canCreateCr && canRefundTo("CR") ? <Link className={actionClass} href={`${CollectionReceiptHref}/add?${refundQuery}`}>Return unused advance through Collection Receipt</Link> : null}
              {summary.permissions.canCreateAr && canRefundTo("AR") ? <Link className={actionClass} href={`${AcknowledgementReceiptHref}/add?${refundQuery}`}>Return unused advance through Acknowledgement Receipt</Link> : null}
            </> : null}
            {showReimbursementActions ? (journalVoucherId ? (
              <>
                {summary.permissions.canCreateReimbursementCash ? <Link className={actionClass} href={`${CashVoucherAddLink}?${reimbursementQuery}`}>Create Reimbursement Cash Voucher</Link> : null}
                {summary.permissions.canCreateReimbursementCheck ? <Link className={actionClass} href={`${DisbursementVoucherAddLink}?${reimbursementQuery}`}>Create Reimbursement Disbursement Voucher</Link> : null}
              </>
            ) : (
              <Link className={actionClass} href={`${JournalVoucherHref}/view/${reimbursementJournalId}`}>Open Liquidation Journal Voucher</Link>
            )) : null}
          </div> : null}
        </div> : null);
}
