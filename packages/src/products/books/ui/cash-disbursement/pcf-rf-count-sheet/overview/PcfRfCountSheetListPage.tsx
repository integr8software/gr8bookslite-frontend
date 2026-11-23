"use client";

import Link from "next/link";
import { useMemo } from "react";
import { FileText, Landmark, Printer, RefreshCw, Search, Wallet } from "lucide-react";
import {
  PcfRfCountSheetHref,
  PcfRfCountSheetModuleTitle,
  PcfRfCountSheetPaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { createPcfRfCountSheetPrintData } from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import { usePcfRfCountSheetCustomizedReport } from "@gr8books/frontend/products/books/hooks/cash-disbursement/pcf-rf-count-sheet/usePcfRfCountSheetCustomizedReport";
import { usePcfRfCountSheetListPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/pcf-rf-count-sheet/usePcfRfCountSheetListPage";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { PcfRfCountSheetNewMenu } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/overview/PcfRfCountSheetNewMenu";
import { PcfRfCountSheetReportFrame } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/reports/PcfRfCountSheetReportFrame";
import { PcfRfCountSheetTableRow } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/overview/PcfRfCountSheetTableRow";
import { PcfRfCountSheetTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursement/pcf-rf-count-sheet/overview/PcfRfCountSheetTableToolbar";

const money = (value: number) => `PHP ${formatAmount(value)}`;

export function PcfRfCountSheetListPage() {
  const page = usePcfRfCountSheetListPage();
  const printData = useMemo(() => (page.selectedRecord ? createPcfRfCountSheetPrintData(page.selectedRecord) : null), [page.selectedRecord]);
  const report = usePcfRfCountSheetCustomizedReport(printData, Boolean(page.selectedRecord));
  const total = (field: "totalCashAndChecks" | "totalOutstandingPcvs" | "overShortAmount") => page.filteredRecords.reduce((sum, record) => sum + record[field], 0);
  const netOverShort = total("overShortAmount");

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={PcfRfCountSheetModuleTitle}
        description="Count petty cash or revolving funds and review reconciliation reports."
        eyebrow={
          <>
            <Landmark className="h-3.5 w-3.5" aria-hidden="true" /> Cash disbursement reports
          </>
        }
        actions={<PcfRfCountSheetNewMenu />}
      />

      <ModuleStatisticCards
        compact
        isLoading={page.isLoading}
        items={[
          { label: "Count Sheets", value: page.filteredRecords.length, summary: "Matching reports", icon: FileText, tone: "blue" },
          { label: "Cash & Unreleased Checks", value: money(total("totalCashAndChecks")), summary: "Total counted", icon: Wallet, tone: "cyan" },
          { label: "Outstanding Vouchers", value: money(total("totalOutstandingPcvs")), summary: "Not yet replenished", icon: FileText, tone: "amber" },
          {
            label: "Net Over / (Short)",
            value: money(netOverShort),
            summary: "Across matching reports",
            icon: Landmark,
            tone: netOverShort < 0 ? "red" : netOverShort > 0 ? "emerald" : "violet",
          },
        ]}
      />

      {page.error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-coralpink/30 bg-coralpink/5 px-4 py-3 text-sm text-coralpink">
          <span>{page.error}</span>
          <button type="button" onClick={page.refreshRecords} className="inline-flex items-center gap-1.5 font-semibold underline">
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry
          </button>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="No saved PCF/RF Count Sheets match these filters."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No PCF/RF Count Sheets found"
          isLoading={page.isLoading}
          lastSyncedAt={page.lastSyncedAt}
          minWidthClassName="min-w-full"
          paginationLabel="PCF/RF Count Sheets"
          paginationStorageKey={PcfRfCountSheetPaginationStorageKey}
          table={page.table}
          tableTitle="PCF/RF Count Sheet Reports"
          toolbar={<PcfRfCountSheetTableToolbar page={page} />}
          useColumnSizing
          renderRow={(row) => <PcfRfCountSheetTableRow key={row.id} row={row} onPreview={page.setSelectedRecord} onDeleted={page.refreshRecords} />}
        />
      </div>

      {page.selectedRecord ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${page.selectedRecord.sheetNo}`}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/60 p-4 print:static print:bg-white print:p-0"
        >
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl print:max-h-none print:max-w-none print:shadow-none">
            <div className="flex items-center justify-between border-b border-darknavy/10 px-5 py-3 print:hidden">
              <strong className="text-sm text-darknavy">{page.selectedRecord.sheetNo}</strong>
              <div className="flex items-center gap-2">
                <button type="button" disabled={!report.isReady} onClick={() => void report.openPdf()} className="inline-flex items-center gap-1.5 rounded-md bg-skyblue px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">
                  <Printer className="h-4 w-4" aria-hidden="true" /> Print
                </button>
                <Link href={`${PcfRfCountSheetHref}/edit/${page.selectedRecord.id}`} className="rounded-md border border-darknavy/15 px-3 py-2 text-sm font-semibold text-darknavy">
                  Edit
                </Link>
                <button type="button" onClick={() => page.setSelectedRecord(null)} className="rounded-md border border-darknavy/15 px-3 py-2 text-sm font-semibold text-darknavy">
                  Close
                </button>
              </div>
            </div>
            <div className="overflow-auto">
              <PcfRfCountSheetReportFrame html={report.html} isReady={report.isReady} title={`${report.reportLabel} ${page.selectedRecord.sheetNo}`} />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
