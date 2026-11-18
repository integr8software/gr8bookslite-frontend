"use client";

import { useId, useRef, useState } from "react";
import { useCashAdvanceAccountingEntries } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceAccountingEntries";
import { getCashAdvanceAccountingMessage } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceAccountingData";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import type { CashAdvanceItem } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { CashAdvanceMemorandumEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceMemorandumEntryTable";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

const memorandumTabId = "cash-advance-memorandum";

export function CashAdvanceAccountingEntryTable({ recordId, transactionNo, number = 6, accountCode, accountTitle, item, remarks }: {
  recordId?: string;
  transactionNo?: string;
  number?: number;
  accountCode: string;
  accountTitle: string;
  item: CashAdvanceItem;
  remarks: string;
}) {
  const entries = useCashAdvanceAccountingEntries(recordId);
  const id = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [columnActionsContainer, setColumnActionsContainer] = useState<HTMLDivElement | null>(null);
  const [tabSelection, setTabSelection] = useState<{ recordId?: string; id: string } | null>(null);
  const memorandumLabel = transactionNo?.trim() ? `Cash Advance Memorandum (${transactionNo.trim()})` : "Cash Advance Memorandum";
  const tabs = [{ id: memorandumTabId, label: memorandumLabel }, ...entries.tabs];
  const selectedTabId = tabSelection?.recordId === recordId ? tabSelection?.id : undefined;
  const activeTabId = selectedTabId && tabs.some((tab) => tab.id === selectedTabId)
    ? selectedTabId
    : entries.tabs[0]?.id ?? memorandumTabId;
  const activeTabIndex = tabs.findIndex((tab) => tab.id === activeTabId);
  const document = entries.selectedDocument;
  const journal = document?.journal;
  const message = document ? getCashAdvanceAccountingMessage(document) : null;
  const selectTab = (tabId: string) => {
    setTabSelection({ recordId, id: tabId });
    if (tabId !== memorandumTabId) entries.selectDocument(tabId);
  };

  return (
    <TransactionSection id="ca-accounting-entries" number={number} title="Accounting Entries" collapsible flush>
      <div className="space-y-2 p-3">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <div className="min-w-0 flex-1 overflow-x-auto">
            <div role="tablist" aria-label="Cash Advance accounting entries" className="flex w-max gap-1.5">
            {tabs.map((tab, index) => <button
              key={tab.id}
              ref={(element) => { tabRefs.current[index] = element; }}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-controls={`${id}-panel`}
              aria-selected={tab.id === activeTabId}
              tabIndex={tab.id === activeTabId ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(event) => {
                const nextIndex = event.key === "ArrowRight" ? (index + 1) % tabs.length
                  : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length
                  : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
                if (nextIndex === null) return;
                event.preventDefault();
                selectTab(tabs[nextIndex].id);
                tabRefs.current[nextIndex]?.focus();
              }}
              className={`rounded-md border px-4 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue ${tab.id === activeTabId ? "border-skyblue bg-skyblue text-white" : "border-darknavy/15 bg-offwhite text-darknavy hover:bg-skyblue/10"}`}
            >{tab.label}</button>)}
            </div>
          </div>
          <div ref={setColumnActionsContainer} className={activeTabId === memorandumTabId ? "flex shrink-0 items-center justify-end" : "hidden"} />
        </div>
        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${activeTabIndex}`} tabIndex={0} className="space-y-2">
          {activeTabId === memorandumTabId ? <>
            <CashAdvanceMemorandumEntryTable embedded columnActionsContainer={columnActionsContainer} accountCode={accountCode} accountTitle={accountTitle} items={[item]} remarks={remarks} />
            {entries.isError ? <p role="alert" className="text-xs text-darknavy/70">
              {entries.isForbidden ? "You do not have permission to view linked document journals." : "Linked document journals could not be loaded."}
              {!entries.isForbidden ? <> <button type="button" onClick={entries.retryLoad} className="font-semibold text-skyblue underline">Retry</button></> : null}
            </p> : null}
          </> : !recordId ? <p className="text-sm text-darknavy/60" role="status">Save this Cash Advance and link a voucher to view accounting entries.</p>
            : entries.isLoading ? <p className="text-sm text-darknavy/60" role="status">Loading accounting entries...</p>
            : entries.isError ? <div role="alert" className="flex items-center gap-3 text-sm text-darknavy/70">
              <p>{entries.isForbidden ? "You do not have permission to view these accounting entries." : "Unable to load accounting entries."}</p>
              {!entries.isForbidden ? <button type="button" onClick={entries.retryLoad} className="font-semibold text-skyblue underline">Retry</button> : null}
            </div>
            : !document ? <p className="text-sm text-darknavy/60" role="status">No linked documents for this Cash Advance.</p>
            : <>
              <p className="text-xs text-darknavy/60">{document.status.replaceAll("_", " ")} · {journal?.currencyCode ?? document.currencyCode}</p>
              {document.sharedVoucher ? <p className="text-xs text-darknavy/70">Shared voucher: entries and totals cover the full voucher, including other Cash Advances.</p> : null}
              {message ? <p role="status" className="py-3 text-sm text-darknavy/60">{message}</p> : journal ? <div className="overflow-x-auto rounded-md border border-darknavy/20">
                <table className="w-full min-w-[720px] border-collapse text-xs text-darknavy">
                  <caption className="sr-only">Accounting entries for {document.number ?? document.type}, in {journal.currencyCode}</caption>
                  <thead className="bg-skyblue/15">
                    <tr>{["No.", "Account Code", "Account Title", "Debit", "Credit", "Particulars"].map((label) => <th key={label} scope="col" className="border-b border-r border-darknavy/15 px-3 py-1.5 text-left last:border-r-0">{label}</th>)}</tr>
                  </thead>
                  <tbody>{journal.rows.map((row, index) => <tr key={row.id} className="even:bg-offwhite/60">
                    <td className="w-12 border-b border-r border-darknavy/15 px-3 py-1 text-center">{index + 1}</td>
                    <td className="border-b border-r border-darknavy/15 px-3 py-1">{row.accountCode}</td>
                    <td className="border-b border-r border-darknavy/15 px-3 py-1">{row.accountTitle}</td>
                    <td className="w-32 border-b border-r border-darknavy/15 px-3 py-1 text-right tabular-nums">{Number(row.debit) === 0 ? "" : formatCashAdvanceAmount(row.debit)}</td>
                    <td className="w-32 border-b border-r border-darknavy/15 px-3 py-1 text-right tabular-nums">{Number(row.credit) === 0 ? "" : formatCashAdvanceAmount(row.credit)}</td>
                    <td className="border-b border-darknavy/15 px-3 py-1 whitespace-pre-wrap">{row.particulars}</td>
                  </tr>)}</tbody>
                  <tfoot className="bg-skyblue/10 font-bold">
                    <tr>
                      <th scope="row" colSpan={3} className="border-r border-darknavy/15 px-3 py-1.5 text-left">Totals</th>
                      <td className="border-r border-darknavy/15 px-3 py-1.5 text-right tabular-nums">{formatCashAdvanceAmount(journal.totalDebit)}</td>
                      <td className="border-r border-darknavy/15 px-3 py-1.5 text-right tabular-nums">{formatCashAdvanceAmount(journal.totalCredit)}</td>
                      <td className={`px-3 py-1.5 ${Number(journal.variance) === 0 ? "text-emerald-700" : "text-coralpink"}`}>Variance: {formatCashAdvanceAmount(journal.variance)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div> : null}
            </>}
        </div>
      </div>
    </TransactionSection>
  );
}
