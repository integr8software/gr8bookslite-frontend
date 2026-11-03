import Link from "next/link";
import { Fragment } from "react";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

type Props = {
  currency: string;
  isError: boolean;
  isLoading: boolean;
  onRetry: () => void;
  requestedAmount: string;
  summary?: SettlementSummary;
  transactionNo?: string;
};

export function CashAdvanceReleaseSection({ currency, isError, isLoading, onRetry, requestedAmount, summary, transactionNo }: Props) {
  const displayCurrency = (summary?.currencyCode || currency).trim() || "PHP";
  const requested = Number(summary?.amounts.requested ?? requestedAmount);
  const approved = Number(summary?.amounts.approved ?? 0);
  const cancelled = Number(summary?.amounts.releaseCancelled ?? 0);
  const released = Number(summary?.amounts.released ?? 0);
  const availableToRelease = Math.max(0, approved - cancelled - released);
  const liquidated = Number(summary?.amounts.liquidated ?? 0);
  const refunded = Number(summary?.amounts.refunded ?? 0);
  const reimbursed = Number(summary?.amounts.reimbursed ?? 0);
  const settlementBalance = Number(summary?.amounts.advanceOutstanding ?? 0) + Number(summary?.amounts.reimbursementOutstanding ?? 0);
  const format = (amount: number) => `${displayCurrency} ${formatAmount(amount)}`;
  const groups = [
    {
      title: "Request & Release",
      rows: [
        { label: "Requested Amount", amount: requested },
        { label: "Approved Amount", amount: approved },
        ...(cancelled > 0 ? [{ label: "Cancelled Release", amount: cancelled }] : []),
        { label: "Released Amount", amount: released },
      ],
      totalLabel: "Remaining to Release",
      totalAmount: availableToRelease,
    },
    {
      title: "Liquidation",
      rows: [
        { label: "Liquidated Amount", amount: liquidated },
        { label: "Unliquidated Amount", amount: Math.max(0, released - liquidated) },
      ],
      totalLabel: null,
      totalAmount: 0,
    },
    {
      title: "Settlement",
      rows: [
        { label: "Amount to Return", amount: summary?.outcome === "For Refund" ? Math.max(0, released - liquidated) : 0 },
        { label: "Additional Reimbursement", amount: summary?.outcome === "For Reimbursement" ? Math.max(0, liquidated - released) : 0 },
        { label: "Settled Amount", amount: refunded + reimbursed },
      ],
      totalLabel: "Settlement Balance",
      totalAmount: settlementBalance,
    },
  ];

  if (transactionNo && (isLoading || isError || !summary)) {
    return <TransactionSection number={5} title="Release and Settlement Summary" collapsible>
      {isLoading ? <p role="status" className="text-sm">Loading release information…</p>
        : <p role="alert" className="text-sm">Could not load release information. <button type="button" className="underline" onClick={onRetry}>Retry</button></p>}
    </TransactionSection>;
  }

  return (
    <TransactionSection
      number={5}
      title="Release and Settlement Summary"
      className="[&_h2]:text-black"
      flush
      collapsible
    >
      <div className="bg-offwhite/45 px-4 py-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
          {groups.map((group) => (
            <div key={group.title} className="min-w-0 border-b border-darknavy/15 pb-4 last:border-0 last:pb-0 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6 lg:last:pr-0">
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
        <CashAdvanceSettlementActions currency={displayCurrency} summary={summary} transactionNo={transactionNo} />
      </div>
    </TransactionSection>
  );
}

export function CashAdvanceSettlementActions({ currency, summary, transactionNo }: { currency: string; summary?: SettlementSummary; transactionNo?: string }) {
  const amount = (value: string) => `${currency} ${formatCashAdvanceAmount(Number(value))}`;
  const pendingRefund = summary?.documents.some((document) => document.purpose === "REFUND" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status));
  const pendingReimbursement = summary?.documents.some((document) => document.purpose === "REIMBURSEMENT" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status));
  const refundQuery = transactionNo ? new URLSearchParams({ sourceCaNo: transactionNo, settlement: "refund" }) : null;
  const reimbursementQuery = transactionNo ? new URLSearchParams({ sourceCaNo: transactionNo, settlement: "reimbursement" }) : null;
  const actionClass = "inline-flex rounded-md border border-skyblue/40 px-3 py-1.5 text-sm font-semibold text-skyblue hover:bg-skyblue/10";
  const needsRefund = summary?.outcome === "For Refund" && Number(summary.amounts.advanceOutstanding) > 0;
  const needsReimbursement = summary?.outcome === "For Reimbursement" && Number(summary.amounts.reimbursementOutstanding) > 0;
  const showRefundActions = needsRefund && !pendingRefund && !summary?.classificationWarning;
  const canRefundTo = (type: "AR" | "CR" | "OR") =>
    summary?.allowMultipleRefundDestinations || !summary?.refundDocumentType || summary.refundDocumentType === type;
  const showReimbursementActions = needsReimbursement && !pendingReimbursement && !summary?.classificationWarning;

  return (summary && (needsRefund || needsReimbursement || summary.classificationWarning || summary.historicalWarning) ?
        <div className="ml-auto mt-4 w-full max-w-xl border-t border-darknavy/15 pt-3 text-sm text-darknavy">
          {needsRefund ? <p className="text-right">Refund outstanding: <strong>{amount(summary.amounts.advanceOutstanding)}</strong></p> : null}
          {needsRefund ? <p className="mt-2 text-right text-xs">The released advance exceeds the recorded expenses. Return the unused amount through OR, AR or CR.</p> : null}
          {needsRefund && pendingRefund ? <p role="status" className="mt-2 text-right text-xs">A return receipt is in progress.</p> : null}
          {needsReimbursement ? <p className="text-right">Reimbursement outstanding: <strong>{amount(summary.amounts.reimbursementOutstanding)}</strong></p> : null}
          {needsReimbursement ? <p className="mt-2 text-right text-xs">Expenses exceed the released advance. Pay the difference through a reimbursement CV or DV.</p> : null}
          {needsReimbursement && pendingReimbursement ? <p role="status" className="mt-2 text-right text-xs">A reimbursement voucher is in progress.</p> : null}
          {summary.classificationWarning ? <p role="alert" className="mt-3 text-amber-700">{summary.classificationWarning}</p> : null}
          {summary.historicalWarning ? <p role="alert" className="mt-3 text-amber-700">{summary.historicalWarning}</p> : null}
          {showRefundActions || showReimbursementActions ? <div className="mt-3 flex flex-wrap justify-end gap-2">
            {showRefundActions ? <>
              {summary.permissions.canCreateOr && canRefundTo("OR") ? <Link className={actionClass} href={`${OfficialReceiptHref}/add?${refundQuery}`}>Return unused advance through OR</Link> : null}
              {summary.permissions.canCreateAr && canRefundTo("AR") ? <Link className={actionClass} href={`${AcknowledgementReceiptHref}/add?${refundQuery}`}>Return unused advance through AR</Link> : null}
              {summary.permissions.canCreateCr && canRefundTo("CR") ? <Link className={actionClass} href={`${CollectionReceiptHref}/add?${refundQuery}`}>Return unused advance through CR</Link> : null}
            </> : null}
            {showReimbursementActions ? <>
              {summary.permissions.canCreateCv ? <Link className={actionClass} href={`${CashVoucherAddLink}?${reimbursementQuery}`}>Reimburse through CV</Link> : null}
              {summary.permissions.canCreateDv ? <Link className={actionClass} href={`${DisbursementVoucherAddLink}?${reimbursementQuery}`}>Reimburse through DV</Link> : null}
            </> : null}
          </div> : null}
        </div> : null);
}
