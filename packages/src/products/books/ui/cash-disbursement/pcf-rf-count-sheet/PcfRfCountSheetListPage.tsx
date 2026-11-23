"use client";

import { FileText, Landmark, Plus, Printer, RefreshCw, Search, Wallet } from "lucide-react";
import Link from "next/link";
import { CountSheetAddLink, CountSheetListLink, CountSheetPaginationStorageKey } from "@gr8books/frontend/products/books/constants/cash-disbursement/count-sheet/CountSheetConstants";
import { useCountSheetReport } from "@gr8books/frontend/products/books/hooks/cash-disbursement/count-sheet/useCountSheetReport";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { CountSheetPrintView } from "../components/CountSheetPrintView";
import { CountSheetTableToolbar } from "./CountSheetTableToolbar";
import { CountSheetReportRow } from "./CountSheetReportRow";

const money = (value: number) => `₱${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function CountSheetOverviewPage() {
  const page = useCountSheetReport();
  const total = (field: "totalCashAndChecks" | "totalOutstandingPcvs" | "overShortAmount") =>
    page.filteredRecords.reduce((sum, record) => sum + record[field], 0);
  const netOverShort = total("overShortAmount");

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Count Sheet"
        description="Count funds and review reconciliation reports."
        eyebrow={<><Landmark className="h-3.5 w-3.5" aria-hidden="true" /> Cash disbursement reports</>}
        actions={<Link href={CountSheetAddLink} className="inline-flex items-center gap-1.5 rounded-md bg-skyblue px-4 py-2 text-sm font-semibold text-white"><Plus className="h-4 w-4" aria-hidden="true" /> New Count Sheet</Link>}
      />

      <ModuleStatisticCards compact isLoading={page.isLoading} items={[
        { label: "Count Sheets", value: page.filteredRecords.length, summary: "Matching reports", icon: FileText, tone: "blue" },
        { label: "Cash & Checks", value: money(total("totalCashAndChecks")), summary: "Total counted", icon: Wallet, tone: "cyan" },
        { label: "Outstanding Vouchers", value: money(total("totalOutstandingPcvs")), summary: "Unreimbursed or unreplenished", icon: FileText, tone: "amber" },
        { label: "Net Over / (Short)", value: money(netOverShort), summary: "Across matching reports", icon: Landmark, tone: netOverShort < 0 ? "red" : netOverShort > 0 ? "emerald" : "violet" },
      ]} />

      {page.error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{page.error}</span>
          <button type="button" onClick={page.refreshRecords} className="inline-flex items-center gap-1.5 font-semibold underline"><RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry</button>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        variant="embedded"
        density="compact"
        emptyDescription="No saved count sheets match these filters."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No count sheets found"
        isLoading={page.isLoading}
        lastSyncedAt={page.lastSyncedAt}
        minWidthClassName="min-w-full"
        paginationLabel="count sheets"
        paginationStorageKey={CountSheetPaginationStorageKey}
        table={page.table}
        tableTitle="Count Sheet Reports"
        toolbar={<CountSheetTableToolbar page={page} />}
        useColumnSizing
        renderRow={(row) => <CountSheetReportRow key={row.id} row={row} onPreview={page.setSelectedRecord} onDeleted={page.refreshRecords} />}
      />
      </div>

      {page.selectedRecord ? (
        <div role="dialog" aria-modal="true" aria-label={`Preview ${page.selectedRecord.sheetNo}`} className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/60 p-4 print:static print:bg-white print:p-0">
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl print:max-h-none print:max-w-none print:shadow-none">
            <div className="flex items-center justify-between border-b border-darknavy/10 px-5 py-3 print:hidden">
              <strong className="text-sm text-darknavy">{page.selectedRecord.sheetNo}</strong>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-md bg-skyblue px-3 py-2 text-sm font-semibold text-white"><Printer className="h-4 w-4" aria-hidden="true" /> Print</button>
                <Link href={`${CountSheetListLink}/edit/${page.selectedRecord.id}`} className="rounded-md border border-darknavy/15 px-3 py-2 text-sm font-semibold text-darknavy">Edit</Link>
                <button type="button" onClick={() => page.setSelectedRecord(null)} className="rounded-md border border-darknavy/15 px-3 py-2 text-sm font-semibold text-darknavy">Close</button>
              </div>
            </div>
            <div className="overflow-auto p-4 print:overflow-visible print:p-0"><CountSheetPrintView data={page.selectedRecord} /></div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
