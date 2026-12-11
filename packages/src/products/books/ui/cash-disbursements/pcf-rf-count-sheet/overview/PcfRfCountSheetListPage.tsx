"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CheckCircle2, Clock, FileText, Home, RefreshCw, Search, TrendingDown, TrendingUp } from "lucide-react";
import {
  PcfRfCountSheetColumnWidths,
  PcfRfCountSheetHref,
  PcfRfCountSheetModuleTitle,
  PcfRfCountSheetPaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { createPcfRfCountSheetPrintData, isPcfRfCountSheetEditable } from "@gr8books/frontend/products/books/data/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetData";
import { usePcfRfCountSheetCustomizedReport } from "@gr8books/frontend/products/books/hooks/cash-disbursements/pcf-rf-count-sheet/usePcfRfCountSheetCustomizedReport";
import { usePcfRfCountSheetListPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/pcf-rf-count-sheet/usePcfRfCountSheetListPage";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { PcfRfCountSheetNewMenu } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/overview/PcfRfCountSheetNewMenu";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { PcfRfCountSheetReportFrame } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/reports/PcfRfCountSheetReportFrame";
import { PcfRfCountSheetTableRow } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/overview/PcfRfCountSheetTableRow";
import { PcfRfCountSheetTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/overview/PcfRfCountSheetTableToolbar";

export function PcfRfCountSheetListPage() {
  const page = usePcfRfCountSheetListPage();
  const printData = useMemo(() => (page.selectedRecord ? createPcfRfCountSheetPrintData(page.selectedRecord) : null), [page.selectedRecord]);
  const report = usePcfRfCountSheetCustomizedReport(printData, Boolean(page.selectedRecord));
  // Legacy sheets have no saved count result, so it falls back to the sign of over/(short).
  const resultOf = (record: (typeof page.filteredRecords)[number]) =>
    record.countResult ?? (record.overShortAmount === 0 ? "BALANCED" : record.overShortAmount < 0 ? "SHORTAGE" : "OVERAGE");
  const count = (predicate: (record: (typeof page.filteredRecords)[number]) => boolean) => page.filteredRecords.filter(predicate).length;

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={PcfRfCountSheetModuleTitle}
        description="Count petty cash or revolving funds and review reconciliation reports."
        eyebrow={
          <>
            <Home className="h-3.5 w-3.5" aria-hidden="true" /> Cash disbursement
          </>
        }
        actions={<PcfRfCountSheetNewMenu />}
      />

      <ModuleStatisticCards
        compact
        isLoading={page.isLoading}
        items={[
          { label: "Count Sheets", value: page.filteredRecords.length, summary: "Matching reports", icon: FileText, tone: "blue" },
          { label: "Unresolved Discrepancies", value: count((record) => record.status === "APPROVED" && (record.settlementStatus === "UNSETTLED" || record.settlementStatus === "PARTIAL")), summary: "Awaiting settlement", icon: Clock, tone: "amber" },
          { label: "Balanced", value: count((record) => resultOf(record) === "BALANCED"), summary: "Fund fully accounted for", icon: CheckCircle2, tone: "emerald" },
          { label: "Shortage", value: count((record) => resultOf(record) === "SHORTAGE"), summary: "Less than the authorized fund", icon: TrendingDown, tone: "red" },
          { label: "Overage", value: count((record) => resultOf(record) === "OVERAGE"), summary: "More than the authorized fund", icon: TrendingUp, tone: "amber" },
          { label: "For Approval", value: count((record) => record.status === "FOR_APPROVAL"), summary: "Waiting for approval", icon: Clock, tone: "violet" },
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
          emptyDescription="Try another sheet no., custodian name, remarks, date range, amount range, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No PCF/RF Count Sheets Found"
          isLoading={page.isLoading}
          lastSyncedAt={page.lastSyncedAt}
          minWidthClassName="min-w-full"
          paginationLabel="entries"
          paginationStorageKey={PcfRfCountSheetPaginationStorageKey}
          table={page.table}
          tableTitle="PCF/RF Count Sheet Reports"
          toolbar={<PcfRfCountSheetTableToolbar page={page} />}
          columnWidths={PcfRfCountSheetColumnWidths}
          renderRow={(row) => <PcfRfCountSheetTableRow key={row.id} row={row} onPreview={page.setSelectedRecord} onDeleted={page.refreshRecords} />}
        />
      </div>

      <ReportPreviewDrawer
        isOpen={Boolean(page.selectedRecord)}
        eyebrow="PCF/RF Count Sheet"
        title={page.selectedRecord ? `Print Preview: ${page.selectedRecord.sheetNo}` : "Print Preview"}
        description={
          page.selectedRecord && isPcfRfCountSheetEditable(page.selectedRecord.status) ? (
            <>
              Review the saved Customized Reports layout.{" "}
              <Link href={`${PcfRfCountSheetHref}/edit/${page.selectedRecord.id}`} className="font-semibold text-skyblue hover:underline">
                Edit this count sheet
              </Link>
            </>
          ) : (
            "Review the saved Customized Reports layout."
          )
        }
        onClose={() => page.setSelectedRecord(null)}
        onGeneratePdf={report.isReady ? () => void report.openPdf() : undefined}
      >
        {page.selectedRecord ? (
          <PcfRfCountSheetReportFrame html={report.html} isReady={report.isReady} title={`${report.reportLabel} ${page.selectedRecord.sheetNo}`} />
        ) : null}
      </ReportPreviewDrawer>
    </section>
  );
}
