"use client";

import { useId, useRef, useState } from "react";
import { useCashAdvanceAccountingEntries } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceAccountingEntries";
import { getCashAdvanceAccountingMessage } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceAccountingData";
import type { CashAdvanceItem } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { CashAdvanceAccountingEntryGrid, CashAdvanceMemorandumEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/entries/CashAdvanceMemorandumEntryTable";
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
          <div ref={setColumnActionsContainer} className="flex shrink-0 items-center justify-end" />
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
              {document.sharedVoucher ? <p className="text-xs text-darknavy/70">Shared voucher: entries and totals cover the full voucher, including other Cash Advances.</p> : null}
              {message ? <p role="status" className="py-3 text-sm text-darknavy/60">{message}</p> : journal ? <CashAdvanceAccountingEntryGrid
                embedded
                columnActionsContainer={columnActionsContainer}
                rows={journal.rows.map((row) => ({ id: row.id, accountCode: row.accountCode, accountTitle: row.accountTitle, debit: row.debit, credit: row.credit, partyCode: "", partyName: "", particulars: row.particulars, responsibilityCenter: "" }))}
                totalDebit={Number(journal.totalDebit)}
                totalCredit={Number(journal.totalCredit)}
                variance={Number(journal.variance)}
              /> : null}
            </>}
        </div>
      </div>
    </TransactionSection>
  );
}
