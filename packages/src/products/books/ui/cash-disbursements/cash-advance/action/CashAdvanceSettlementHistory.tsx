import Link from "next/link";
import { Eye } from "lucide-react";
import { createCashAdvanceSettlementHistory } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceViewData";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettlementTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

// Table styling follows ModuleReferenceTable (Reference Information).
const columns = [
  { id: "referenceDate", label: "Date", className: "min-w-[8rem]" },
  { id: "module", label: "Module", className: "min-w-[11rem]" },
  { id: "moduleRefNo", label: "Document No.", className: "min-w-[10rem]" },
  { id: "purpose", label: "Transaction Type", className: "min-w-[12rem]" },
  { id: "amount", label: "Amount", className: "w-[10rem] min-w-[10rem]" },
  { id: "status", label: "Status", className: "min-w-[8rem]" },
  { id: "view", label: "View", className: "w-[8rem] min-w-[8rem]" },
] as const;
const rowNumberWidth = 48;
const rowNumberStyle = { width: rowNumberWidth, minWidth: rowNumberWidth, maxWidth: rowNumberWidth };
const headerStyle = { backgroundColor: "color-mix(in srgb, var(--skyblue) 14%, var(--offwhite))" };

export function CashAdvanceSettlementHistory({ summary, number, isLoading, onRetry }: { summary?: SettlementSummary; number: number; isLoading: boolean; onRetry: () => void }) {
  const rows = summary ? createCashAdvanceSettlementHistory(summary) : [];
  const scrollToLedger = () => {
    const ledger = document.getElementById("ca-accounting-entries");
    const scrollPane = ledger?.closest("main");
    if (!ledger || !scrollPane) return;

    const ledgerTop = scrollPane.scrollTop + ledger.getBoundingClientRect().top - scrollPane.getBoundingClientRect().top;
    scrollPane.scrollTo({ top: Math.max(0, ledgerTop - Math.min(192, scrollPane.clientHeight / 3)), behavior: "auto" });
  };

  return <TransactionSection number={number} title="Cash Advance Settlement History" collapsible flush actions={<button type="button" aria-controls="ca-accounting-entries" onClick={scrollToLedger} className="text-xs font-semibold text-skyblue underline">View CA Ledger</button>}>
    {!summary ? <div className="p-4 text-sm">{isLoading ? <p role="status">Loading linked transactions…</p> : <p role="alert">Could not load settlement history. <button type="button" className="underline" onClick={onRetry}>Retry</button></p>}</div> : <div className="overflow-x-auto">
      <table className="w-full table-fixed border-separate border-spacing-0 text-left text-sm text-darknavy">
        <caption className="sr-only">Cash Advance linked releases, liquidations, refunds, and reimbursements</caption>
        <thead>
          <tr className="bg-skyblue/14 text-sm font-semibold text-darknavy">
            <th scope="col" className="sticky left-0 top-0 z-50 border border-skyblue/20 px-2 py-0 text-center shadow-sm" style={{ ...rowNumberStyle, ...headerStyle }}>No.</th>
            {columns.map((column) => <th key={column.id} scope="col" className={`${column.className} sticky top-0 z-40 border border-skyblue/20 px-3 py-0 shadow-sm`} style={headerStyle}>
              <div className={`flex min-h-8 items-center ${column.id === "amount" ? "justify-end" : column.id === "view" ? "justify-center" : ""}`}><span className="truncate">{column.label}</span></div>
            </th>)}
          </tr>
        </thead>
        <tbody className="[&>tr:last-child>td]:border-b-0">
          {rows.length ? rows.map((row, index) => <tr key={row.href ?? row.moduleRefNo} className="bg-white">
            <td style={rowNumberStyle} className="app-theme-field-readonly sticky left-0 z-40 border px-2 py-0 text-center text-xs font-semibold shadow-[6px_0_12px_rgba(33,39,56,0.08)]">
              {index + 1}
            </td>
            <Cell>{row.referenceDate || "-"}</Cell>
            <Cell>{row.sourceModule || row.module || "-"}</Cell>
            <Cell>{row.href ? <Link href={row.href} className="font-semibold text-skyblue hover:text-darknavy hover:underline">{row.moduleRefNo}</Link> : row.moduleRefNo}</Cell>
            <Cell>{row.purpose || "-"}</Cell>
            <Cell align="right">{row.amount || "-"}</Cell>
            <Cell>{formatStatus(row.status)}</Cell>
            <Cell align="center">{row.href ? <Link href={row.href} className="inline-flex items-center gap-1 font-semibold !text-skyblue hover:!text-darknavy hover:underline" aria-label={`View ${row.moduleRefNo}`}>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />View
            </Link> : "-"}</Cell>
          </tr>) : <tr>
            <td style={rowNumberStyle} className="app-theme-field-readonly sticky left-0 z-40 border p-0 text-center text-xs font-semibold shadow-[6px_0_12px_rgba(33,39,56,0.08)]">
              <div className="flex h-8 items-center justify-center px-2">—</div>
            </td>
            <td colSpan={columns.length} className="app-theme-field border p-0 text-center text-sm text-darknavy/45">
              <div role="status" className="flex h-8 items-center justify-center px-3">No linked transactions for this Cash Advance.</div>
            </td>
          </tr>}
        </tbody>
      </table>
    </div>}
  </TransactionSection>;
}

function Cell({ children, align }: { children: React.ReactNode; align?: "right" | "center" }) {
  return <td className="app-theme-field border p-0 align-middle">
    <div className={`flex h-8 items-center px-3 ${align === "right" ? "justify-end tabular-nums" : align === "center" ? "justify-center" : ""}`}>{children}</div>
  </td>;
}

// FOR_APPROVAL -> For Approval, POSTED -> Posted.
function formatStatus(status: string) {
  return status.toLowerCase().split(/[_\s]+/).filter(Boolean).map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");
}
