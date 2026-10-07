"use client";

import { FileText, Landmark, Printer, RefreshCw, Search, Wallet } from "lucide-react";
import { PettyCashCountSheetPaginationStorageKey } from "@/app/src/constants/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetConstants";
import { usePettyCashCountSheetReport } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-count-sheet/usePettyCashCountSheetReport";
import { ModuleHeader } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleStatisticCards } from "@/app/src/ui/shared/module/data-display/ModuleStatisticCards";
import { ModuleTable } from "@/app/src/ui/shared/module/module-table/ModuleTable";
import { ModuleTableFilterSelect, ModuleTableResetButton, ModuleTableSearch, ModuleTableToolbar } from "@/app/src/ui/shared/module/module-table/ModuleTableToolbar";
import { PettyCashCountSheetPrintView } from "../components/PettyCashCountSheetPrintView";
import { PettyCashCountSheetReportRow } from "./PettyCashCountSheetReportRow";

const money = (value: number) => `₱${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function PettyCashCountSheetOverviewPage() {
  const page = usePettyCashCountSheetReport();
  const total = (field: "totalCashAndChecks" | "totalOutstandingPcvs" | "overShortAmount") =>
    page.filteredRecords.reduce((sum, record) => sum + record[field], 0);

  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Petty Cash Count Sheet"
        description="Review recorded cash counts, outstanding vouchers, and fund variances. Select a sheet to preview or print its report."
        eyebrow={<><Landmark className="h-3.5 w-3.5" aria-hidden="true" /> Cash disbursement reports</>}
      />

      <ModuleStatisticCards isLoading={page.isLoading} items={[
        { label: "Count Sheets", value: page.filteredRecords.length, summary: "Matching reports", icon: FileText, tone: "blue" },
        { label: "Cash & Checks", value: money(total("totalCashAndChecks")), summary: "Total counted", icon: Wallet, tone: "cyan" },
        { label: "Outstanding PCVs", value: money(total("totalOutstandingPcvs")), summary: "Unreimbursed vouchers", icon: FileText, tone: "amber" },
        { label: "Net Over / (Short)", value: money(total("overShortAmount")), summary: "Across matching reports", icon: Landmark, tone: "slate" },
      ]} />

      {page.error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{page.error}</span>
          <button type="button" onClick={page.resetFilters} className="inline-flex items-center gap-1.5 font-semibold underline"><RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry</button>
        </div>
      ) : null}

      <ModuleTable
        emptyDescription="No saved count sheets match these filters."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No count sheets found"
        isLoading={page.isLoading}
        lastSyncedAt={page.lastSyncedAt}
        minWidthClassName="min-w-[110rem]"
        paginationLabel="count sheets"
        paginationStorageKey={PettyCashCountSheetPaginationStorageKey}
        table={page.table}
        tableTitle="Petty Cash Count Sheet Reports"
        toolbar={<ModuleTableToolbar className="lg:grid-cols-[minmax(18rem,2fr)_minmax(12rem,1fr)_auto]">
          <ModuleTableSearch label="Search count sheets" value={page.query} onChange={page.setSearch} placeholder="Search sheet no., fund, custodian, or remarks" />
          <ModuleTableFilterSelect label="Status" value={page.statusFilter} options={page.statusOptions} onChange={page.setStatus} />
          <ModuleTableResetButton onClick={page.resetFilters} />
        </ModuleTableToolbar>}
        renderRow={(row) => <PettyCashCountSheetReportRow key={row.id} row={row} onPreview={page.setSelectedRecord} />}
      />

      {page.selectedRecord ? (
        <div role="dialog" aria-modal="true" aria-label={`Preview ${page.selectedRecord.sheetNo}`} className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/60 p-4 print:static print:bg-white print:p-0">
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl print:max-h-none print:max-w-none print:shadow-none">
            <div className="flex items-center justify-between border-b border-darknavy/10 px-5 py-3 print:hidden">
              <strong className="text-sm text-darknavy">{page.selectedRecord.sheetNo}</strong>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-md bg-skyblue px-3 py-2 text-sm font-semibold text-white"><Printer className="h-4 w-4" aria-hidden="true" /> Print</button>
                <button type="button" onClick={() => page.setSelectedRecord(null)} className="rounded-md border border-darknavy/15 px-3 py-2 text-sm font-semibold text-darknavy">Close</button>
              </div>
            </div>
            <div className="overflow-auto p-4 print:overflow-visible print:p-0"><PettyCashCountSheetPrintView data={page.selectedRecord} /></div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
