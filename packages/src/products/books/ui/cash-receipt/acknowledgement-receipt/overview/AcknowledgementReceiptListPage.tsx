"use client";

import type { AcknowledgementReceiptModuleConfig } from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";

import { getModuleStatusMetricIcon, getModuleStatusMetricIconClassName } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import Link from "next/link";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { Ban, CheckCircle2, Clock3, Download, PackageCheck, Plus, ReceiptText, Search, Upload, XCircle } from "lucide-react";
import {
  countAcknowledgementReceiptsByStatus,
  formatAcknowledgementReceiptCurrency,
  formatAcknowledgementReceiptDate,
  formatAcknowledgementReceiptPercentage,
} from "@gr8books/frontend/products/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import {
  AcknowledgementReceiptHref,
  AcknowledgementReceiptStatusFilterOptions,
  AcknowledgementReceiptTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import {
  useAcknowledgementReceiptStore,
  useAcknowledgementReceiptTable,
} from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceipt";
import type {
  AcknowledgementReceiptRecord,
  AcknowledgementReceiptStatus,
} from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { AcknowledgementReceiptRecordActions } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/overview/AcknowledgementReceiptRecordActions";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

type AcknowledgementReceiptListPageProps<TReceipt> = AcknowledgementReceiptModuleConfig<TReceipt> & {
  baseHref?: string;
  description?: string;
  receiptLabel?: string;
  startNewLabel?: string;
  tableTitle?: string;
};

export function AcknowledgementReceiptListPage<TReceipt>({
  api,
  baseHref = AcknowledgementReceiptHref,
  description = "Search collection sources, preview linked acknowledgement receipts, and create or update receipt entries.",
  receiptLabel = "Acknowledgement Receipt",
  startNewLabel,
  storageKey,
  tableTitle = "Acknowledgement Receipts",
}: AcknowledgementReceiptListPageProps<TReceipt> = {}) {
  const { isLoading, isRefreshing, lastSyncedAt, receipts, refreshRecords, updateReceiptStatus } = useAcknowledgementReceiptStore(undefined, {
    api,
    receiptLabel: receiptLabel.toLowerCase(),
    storageKey,
  });
  const tableState = useAcknowledgementReceiptTable(receipts);

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={receiptLabel}
        description={description}
        eyebrow={
          <>
            <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash receipt
          </>
        }
        actions={
          <>
            <button type="button" className={moduleHeaderActionClassNames.secondary}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload
            </button>
            <button type="button" className={moduleHeaderActionClassNames.secondary}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Export
            </button>
            <Link data-spotlight-id="maintenance-create-record" href={`${baseHref}/add`} className={moduleHeaderActionClassNames.primary}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {startNewLabel ?? `Start New ${receiptLabel}`}
            </Link>
          </>
        }
      />

      <AcknowledgementReceiptMetrics records={receipts} onStatusSelect={tableState.setStatusFilter} statusFilter={tableState.statusFilter} />

      <ModuleTable
        density="compact"
        emptyDescription="Try a different party, receipt number, payment method, or status."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No receipts matched"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        minWidthClassName="min-w-[74rem]"
        paginationLabel="entries"
        paginationStorageKey={storageKey ?? AcknowledgementReceiptTablePaginationStorageKey}
        lastSyncedAt={lastSyncedAt}
        pageSizeOptions={[5, 10, 15, 20, 25, 50]}
        table={tableState.table}
        tableTitle={tableTitle}
        toolbar={
          <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
            <div data-spotlight-id="maintenance-table-filters" className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
            <ModuleTableSearch
              label={`Search ${receiptLabel.toLowerCase()}s`}
              value={tableState.query}
              onChange={tableState.setQuery}
              placeholder="Search by receipt no., party, payment method, currency, or exchange rate"
            />
            <DateRangePicker label="Date Range" value={tableState.dateRange} onChange={tableState.setDateRange} />
            <AmountRangePicker label="Total Amount" value={tableState.amountRange} onChange={tableState.setAmountRange} />
            <ModuleTableFilterSelect
              label="Status"
              value={tableState.statusFilter}
              options={AcknowledgementReceiptStatusFilterOptions}
              onChange={(value) => tableState.setStatusFilter(value as Parameters<typeof tableState.setStatusFilter>[0])}
            />
            </div>
            <div data-spotlight-id="maintenance-table-options" className="grid grid-cols-2 gap-2 xl:w-[7rem]">
              <ModuleTableColumnVisibilityButton table={tableState.table} />
              <ModuleTableResetButton className="px-2" isRefreshing={isRefreshing} onClick={refreshRecords} />
            </div>
          </ModuleTableToolbar>
        }
        renderRow={(row) => {
          const record = row.original;
          const cells = {
            receiptNo: record.receiptNo,
            receiptDate: formatAcknowledgementReceiptDate(record.receiptDate),
            partyCode: record.partyCode,
            customerName: record.customerName,
            paymentMethod: record.formValues?.paymentType ?? "",
            currency: record.formValues?.currency ?? "",
            exchangeRate: record.formValues?.exchangeRate ?? "",
            amount: formatAcknowledgementReceiptCurrency(record.amount),
            status: <AcknowledgementReceiptStatusBadge status={record.status} />,
            remarks: <span className="block truncate" title={record.remarks}>{record.remarks}</span>,
            createdBy: record.createdBy ?? "",
            createdAt: formatDateTime(record.createdAt, { emptyValue: "", locale: "en-US" }),
            updatedBy: record.updatedBy ?? "",
            updatedAt: formatDateTime(record.updatedAt, { emptyValue: "", locale: "en-US" }),
            actions: (
              <AcknowledgementReceiptRecordActions
                baseHref={baseHref}
                receiptLabel={receiptLabel.toLowerCase()}
                record={record}
                onUpdateStatus={updateReceiptStatus}
              />
            ),
          };

          return (
            <tr key={row.id} className="module-table-row border-b border-darknavy/8 last:border-b-0">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cell.column.id === "receiptNo" ? "font-semibold text-skyblue" : cell.column.id === "amount" ? "font-semibold text-darknavy" : cell.column.id === "actions" ? "text-center" : undefined}
                >
                  {cells[cell.column.id as keyof typeof cells]}
                </td>
              ))}
            </tr>
          );
        }}
      />
    </section>
  );
}

function AcknowledgementReceiptMetrics({ records, onStatusSelect, statusFilter }: { records: AcknowledgementReceiptRecord[]; onStatusSelect: (status: AcknowledgementReceiptStatus | "all") => void; statusFilter: string }) {
  const draftCount = countAcknowledgementReceiptsByStatus(records, "Draft");
  const forApprovalCount = countAcknowledgementReceiptsByStatus(records, "For Approval");
  const disapprovedCount = countAcknowledgementReceiptsByStatus(records, "Disapproved");
  const postedCount = countAcknowledgementReceiptsByStatus(records, "Posted");

  return (
    <ModuleStatisticCards
      compact
      columns="six"
      items={[
        {
          label: "Total",
          value: records.length,
          summary: "All time",
          icon: ReceiptText,
          tone: "violet",
          onClick: () => onStatusSelect("all"),
          isActive: statusFilter === "all",
        },
        {
          label: "Posted",
          value: postedCount,
          summary: formatAcknowledgementReceiptPercentage(postedCount, records.length),
          icon: getModuleStatusMetricIcon("Posted"),
          iconClassName: getModuleStatusMetricIconClassName("Posted"),
          tone: "emerald",
          onClick: () => onStatusSelect("Posted"),
          isActive: statusFilter === "Posted",
        },
        {
          label: "For Approval",
          value: forApprovalCount,
          summary: formatAcknowledgementReceiptPercentage(forApprovalCount, records.length),
          icon: getModuleStatusMetricIcon("For Approval"),
          iconClassName: getModuleStatusMetricIconClassName("For Approval"),
          tone: "amber",
          onClick: () => onStatusSelect("For Approval"),
          isActive: statusFilter === "For Approval",
        },
        {
          label: "Draft",
          value: draftCount,
          summary: formatAcknowledgementReceiptPercentage(draftCount, records.length),
          icon: getModuleStatusMetricIcon("Draft"),
          iconClassName: getModuleStatusMetricIconClassName("Draft"),
          tone: "blue",
          onClick: () => onStatusSelect("Draft"),
          isActive: statusFilter === "Draft",
        },
        {
          label: "Disapproved",
          value: disapprovedCount,
          summary: formatAcknowledgementReceiptPercentage(disapprovedCount, records.length),
          icon: getModuleStatusMetricIcon("Disapproved"),
          iconClassName: getModuleStatusMetricIconClassName("Disapproved"),
          tone: "red",
          onClick: () => onStatusSelect("Disapproved"),
          isActive: statusFilter === "Disapproved",
        },
        {
          label: "Cancelled",
          value: countAcknowledgementReceiptsByStatus(records, "Cancelled"),
          summary: formatAcknowledgementReceiptPercentage(countAcknowledgementReceiptsByStatus(records, "Cancelled"), records.length),
          icon: getModuleStatusMetricIcon("Cancelled"),
          iconClassName: getModuleStatusMetricIconClassName("Cancelled"),
          tone: "slate",
          onClick: () => onStatusSelect("Cancelled"),
          isActive: statusFilter === "Cancelled",
        },
      ]}
    />
  );
}

function AcknowledgementReceiptStatusBadge({ status }: { status: AcknowledgementReceiptStatus }) {
  const Icon = statusIconByStatus[status];

  return (
    <span
      className={joinClasses(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold",
        statusClassNameByStatus[status],
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {status}
    </span>
  );
}

const statusIconByStatus = {
  Cancelled: Ban,
  Disapproved: XCircle,
  Draft: Clock3,
  "For Approval": Clock3,
  Posted: PackageCheck,
} satisfies Record<AcknowledgementReceiptStatus, typeof CheckCircle2>;

const statusClassNameByStatus = {
  Cancelled: "bg-darknavy/10 text-darknavy/70",
  Disapproved: "bg-coralpink/15 text-coralpink",
  Draft: "bg-offwhite text-darknavy/70",
  "For Approval": "bg-offwhite text-darknavy",
  Posted: "bg-citron/25 text-darknavy",
} satisfies Record<AcknowledgementReceiptStatus, string>;
