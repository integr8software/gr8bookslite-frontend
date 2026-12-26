import Link from "next/link";
import type { ReactNode } from "react";
import type { Table } from "@tanstack/react-table";
import { CalendarCheck, CalendarClock, CalendarDays, FileText, Search, Undo2, Wallet, type LucideIcon } from "lucide-react";
import {
  PostDatedCheckHref,
  PostDatedCheckMonitorFilterOptions,
  PostDatedCheckMonitorPaginationStorageKey,
  PostDatedCheckMonitorStatusClassNames,
  PostDatedCheckPageSizeOptions,
} from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import { formatDaysToMaturity } from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckMonitoringData";
import type {
  PostDatedCheckMonitorFilter,
  PostDatedCheckMonitorRow,
  PostDatedCheckMonitorSummary,
  PostDatedCheckMonitorTotal,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import { DateRangePicker, type DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime, formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

export function PostDatedCheckMonitoringPanel({
  dateRange,
  isLoading,
  isSyncing,
  lastSyncedAt,
  search,
  status,
  summary,
  table,
  onDateRangeChange,
  onReset,
  onSearchChange,
  onStatusChange,
}: {
  dateRange: DateRangeValue;
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  search: string;
  status: PostDatedCheckMonitorFilter;
  summary: PostDatedCheckMonitorSummary;
  table: Table<PostDatedCheckMonitorRow>;
  onDateRangeChange: (value: DateRangeValue) => void;
  onReset: () => void;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: PostDatedCheckMonitorFilter) => void;
}) {
  const createCard = (
    label: Exclude<PostDatedCheckMonitorFilter, "all">,
    total: PostDatedCheckMonitorTotal,
    icon: LucideIcon,
    tone: "blue" | "amber" | "cyan" | "red" | "slate",
  ) => ({
    label,
    value: total.count,
    summary: formatCurrency(total.amount),
    icon,
    tone,
    isActive: status === label,
    onClick: () => onStatusChange(status === label ? "all" : label),
  });

  return (
    <>
      <ModuleStatisticCards
        compact
        columns="six"
        isLoading={isLoading}
        items={[
          {
            label: "Total",
            value: summary.total.count,
            summary: formatCurrency(summary.total.amount),
            icon: FileText,
            tone: "violet",
            isActive: status === "all",
            onClick: () => onStatusChange("all"),
          },
          createCard("On Hand", summary.onHand, Wallet, "blue"),
          createCard("Not Yet Due", summary.notYetDue, CalendarDays, "cyan"),
          createCard("Due Soon", summary.dueSoon, CalendarClock, "amber"),
          createCard("Matured", summary.matured, CalendarCheck, "red"),
          createCard("Released", summary.released, Undo2, "slate"),
        ]}
      />
      <ModuleTable
        density="compact"
        emptyDescription="Try a different check, bank, party, reference, date range, or status."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No checks found"
        isLoading={isLoading}
        isSyncing={isSyncing}
        lastSyncedAt={lastSyncedAt}
        fitColumnsToContainer
        minWidthClassName="min-w-0"
        useColumnSizing
        pageSizeOptions={PostDatedCheckPageSizeOptions}
        paginationLabel="checks"
        paginationStorageKey={PostDatedCheckMonitorPaginationStorageKey}
        table={table}
        tableTitle="Check Monitoring"
        toolbar={
          <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
            <div
              data-spotlight-id="maintenance-table-filters"
              className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]"
            >
              <ModuleTableSearch
                label="Search checks"
                placeholder="Search by lodgment no., party, bank, check no., or reference"
                value={search}
                onChange={onSearchChange}
              />
              <DateRangePicker label="Check Date Range" value={dateRange} onChange={onDateRangeChange} />
              <ModuleTableFilterSelect
                label="Status"
                value={status}
                options={PostDatedCheckMonitorFilterOptions}
                onChange={(value) => onStatusChange(value as PostDatedCheckMonitorFilter)}
              />
            </div>
            <div data-spotlight-id="maintenance-table-options" className="grid grid-cols-2 gap-2 xl:w-[7rem]">
              <ModuleTableColumnVisibilityButton table={table} />
              <ModuleTableResetButton className="px-2" isRefreshing={isSyncing} onClick={onReset}>
                Reset filters and refresh
              </ModuleTableResetButton>
            </div>
          </ModuleTableToolbar>
        }
        renderRow={(row) => {
          const check = row.original;
          const cells: Record<string, ReactNode> = {
            pdcDate: formatTransactionDisplayDate(check.pdcDate),
            daysToMaturity: <span className="tabular-nums">{formatDaysToMaturity(check)}</span>,
            pdcNo: <span className="font-semibold text-darknavy">{check.pdcNo}</span>,
            pdcBank: check.pdcBank,
            partyName: (
              <>
                {check.partyName}
                <span className="block text-xs text-darknavy/55">{check.partyCode}</span>
              </>
            ),
            referenceNo: check.referenceNo || "—",
            amount: <span className="font-semibold tabular-nums text-darknavy">{formatCurrency(check.amount)}</span>,
            status: <ModuleStatusBadge status={check.status} className={PostDatedCheckMonitorStatusClassNames[check.status]} />,
            lodgmentNo: (
              <Link className="font-semibold text-skyblue hover:underline" href={`${PostDatedCheckHref}/view/${check.lodgmentId}`}>
                {check.lodgmentNo}
              </Link>
            ),
            releaseNo: check.releaseId ? (
              <Link className="font-semibold text-skyblue hover:underline" href={`${PostDatedCheckHref}/view/${check.releaseId}`}>
                {check.releaseNo}
              </Link>
            ) : (
              "—"
            ),
            createdBy: check.createdBy ?? "",
            createdAt: formatDateTime(check.createdAt, { emptyValue: "", locale: "en-US" }),
            updatedBy: check.updatedBy ?? "",
            updatedAt: formatDateTime(check.updatedAt, { emptyValue: "", locale: "en-US" }),
          };
          return (
            <tr key={row.id} className="module-table-row border-b border-darknavy/8 last:border-b-0">
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>{cells[cell.column.id]}</td>
              ))}
            </tr>
          );
        }}
      />
    </>
  );
}
