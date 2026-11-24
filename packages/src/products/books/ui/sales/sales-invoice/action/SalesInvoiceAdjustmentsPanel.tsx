import Link from "next/link";
import { CreditMemoHref } from "@gr8books/frontend/products/books/constants/general-journal/credit-memo/CreditMemoConstants";
import { DebitMemoHref } from "@gr8books/frontend/products/books/constants/general-journal/debit-memo/DebitMemoConstants";
import type { SalesInvoiceMemoAdjustmentRow } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";

const headerClassName = "border border-skyblue/20 bg-skyblue/14 px-3 py-2 text-left font-semibold";
const cellClassName = "app-theme-field border px-3 py-2 align-middle";
const buttonClassName = "rounded-md border border-darknavy/25 px-3 py-1.5 text-sm font-semibold text-darknavy hover:bg-skyblue/10";

type SalesInvoiceAdjustmentsPanelProps = {
  adjustments: {
    rows: SalesInvoiceMemoAdjustmentRow[];
    postedCredit: number;
    postedDebit: number;
    adjustedBalance: number;
  };
  invoiceAmount: number;
  formatAmount: (value: number) => string;
  // Query string for the create links (SI No and customer); null hides the buttons.
  createQuery: string | null;
  canCreateCreditMemo: boolean;
  canCreateDebitMemo: boolean;
};

// Credit/Debit Memos that reference this Sales Invoice, with the balance after posted adjustments.
export function SalesInvoiceAdjustmentsPanel({
  adjustments,
  invoiceAmount,
  formatAmount,
  createQuery,
  canCreateCreditMemo,
  canCreateDebitMemo,
}: SalesInvoiceAdjustmentsPanelProps) {
  return (
    <div className="grid gap-3 p-3 sm:p-4">
      {createQuery && (canCreateCreditMemo || canCreateDebitMemo) ? (
        <div className="flex flex-wrap gap-2">
          {canCreateCreditMemo ? (
            <Link className={buttonClassName} href={`${CreditMemoHref}/add?${createQuery}`}>
              Create Credit Memo
            </Link>
          ) : null}
          {canCreateDebitMemo ? (
            <Link className={buttonClassName} href={`${DebitMemoHref}/add?${createQuery}`}>
              Create Debit Memo
            </Link>
          ) : null}
        </div>
      ) : null}
      {adjustments.rows.length === 0 ? (
        <p className="text-sm text-darknavy/55">No Credit or Debit Memo references this Sales Invoice.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-separate border-spacing-0 text-sm text-darknavy">
            <thead>
              <tr>
                {["Type", "Memo No.", "Date", "Status", "Amount"].map((label) => (
                  <th key={label} className={`${headerClassName} ${label === "Amount" ? "text-right" : ""}`}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {adjustments.rows.map((row) => (
                <tr key={`${row.kind}-${row.id}`}>
                  <td className={cellClassName}>{row.kind}</td>
                  <td className={cellClassName}>
                    <Link
                      href={`${row.kind === "Credit Memo" ? CreditMemoHref : DebitMemoHref}/view/${row.id}`}
                      className="font-semibold text-skyblue hover:text-darknavy hover:underline"
                    >
                      {row.transactionNo}
                    </Link>
                  </td>
                  <td className={cellClassName}>{row.documentDate || "-"}</td>
                  <td className={cellClassName}>{row.status}</td>
                  <td className={`${cellClassName} text-right`}>{formatAmount(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <dl className="ml-auto grid w-full max-w-sm grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
        <dt className="text-darknavy/70">Invoice Amount</dt>
        <dd className="text-right">{formatAmount(invoiceAmount)}</dd>
        <dt className="text-darknavy/70">Less: Posted Credit Memos</dt>
        <dd className="text-right">({formatAmount(adjustments.postedCredit)})</dd>
        <dt className="text-darknavy/70">Add: Posted Debit Memos</dt>
        <dd className="text-right">{formatAmount(adjustments.postedDebit)}</dd>
        <dt className="border-t border-darknavy/15 pt-1 font-semibold">Adjusted Balance</dt>
        <dd className="border-t border-darknavy/15 pt-1 text-right font-semibold">{formatAmount(adjustments.adjustedBalance)}</dd>
      </dl>
      <p className="text-xs text-darknavy/55">Memos are matched by SI No. in their Reference No. or entry Ref No. Only posted memos change the balance.</p>
    </div>
  );
}
