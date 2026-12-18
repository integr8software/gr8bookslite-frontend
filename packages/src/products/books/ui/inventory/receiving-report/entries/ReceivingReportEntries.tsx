"use client";

import { useState } from "react";
import { ReceivingReportAccountingEntries } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/entries/ReceivingReportAccountingEntries";
import { ReceivingReportEntryTabs } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/entries/ReceivingReportEntryTabs";
import { ReceivingReportItemEntries } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/entries/ReceivingReportItemEntries";
import type {
  ReceivingReportAccountingEntry,
  ReceivingReportAccountingEntryUpdater,
  ReceivingReportEntryTab,
  ReceivingReportEntryUpdater,
  ReceivingReportLine,
  ReceivingReportTotals,
} from "@gr8books/frontend/products/books/types/inventory/receiving-report/ReceivingReportTypes";

export function ReceivingReportEntries({
  accountingEntries,
  error,
  isReadonly,
  onAccountingRowsChange,
  onRowsChange,
  onUpdateAccountingEntry,
  onUpdateLine,
  rows,
  totals,
  warehouse,
}: {
  accountingEntries: ReceivingReportAccountingEntry[];
  error?: string;
  isReadonly: boolean;
  onAccountingRowsChange: (rows: ReceivingReportAccountingEntry[]) => void;
  onRowsChange: (rows: ReceivingReportLine[]) => void;
  onUpdateAccountingEntry: ReceivingReportAccountingEntryUpdater;
  onUpdateLine: ReceivingReportEntryUpdater;
  rows: ReceivingReportLine[];
  totals: ReceivingReportTotals;
  warehouse: string;
}) {
  const [activeEntryTab, setActiveEntryTab] = useState<ReceivingReportEntryTab>("items");
  const tabs = (
    <ReceivingReportEntryTabs activeTab={activeEntryTab} onTabChange={setActiveEntryTab} />
  );

  if (activeEntryTab === "accounting") {
    return (
      <ReceivingReportAccountingEntries
        isReadonly={isReadonly}
        rows={accountingEntries}
        title={tabs}
        onRowsChange={onAccountingRowsChange}
        onUpdateEntry={onUpdateAccountingEntry}
      />
    );
  }

  return (
    <ReceivingReportItemEntries
      error={error}
      isReadonly={isReadonly}
      rows={rows}
      title={tabs}
      totals={totals}
      warehouse={warehouse}
      onRowsChange={onRowsChange}
      onUpdateLine={onUpdateLine}
    />
  );
}
