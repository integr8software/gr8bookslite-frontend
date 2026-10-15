"use client";

import Link from "next/link";
import { Ban, CheckCircle2, Clock3, Download, PackageCheck, Plus, ReceiptText, Search, Upload, XCircle } from "lucide-react";
import {
  countProvisionalReceiptsByStatus,
  formatProvisionalReceiptCurrency,
  formatProvisionalReceiptDate,
  formatProvisionalReceiptPercentage,
  isProvisionalReceiptActiveStatus,
} from "@/app/src/products/accounting/data/cash-receipt/provisional-receipt/ProvisionalReceiptData";
import {
  ProvisionalReceiptHref,
  ProvisionalReceiptStatusFilterOptions,
  ProvisionalReceiptTablePaginationStorageKey,
} from "@/app/src/products/accounting/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import {
  type ProvisionalReceiptModuleConfig,
  useProvisionalReceiptStore,
  useProvisionalReceiptTable,
} from "@/app/src/products/accounting/hooks/cash-receipt/provisional-receipt/useProvisionalReceipt";
import type {
  ProvisionalReceiptRecord,
  ProvisionalReceiptStatus,
} from "@/app/src/products/accounting/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import { AmountRangePicker } from "@/app/src/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@/app/src/shared/ui/date-range-picker/DateRangePicker";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@/app/src/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@/app/src/shared/ui/modules/record-list-tables/ModuleTable";
import { ProvisionalReceiptRecordActions } from "@/app/src/products/accounting/ui/cash-receipt/provisional-receipt/overview/ProvisionalReceiptRecordActions";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@/app/src/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { joinClasses } from "@/app/src/shared/ui/modules/record-list-tables/utils";

type ProvisionalReceiptListPageProps<TReceipt> = ProvisionalReceiptModuleConfig<TReceipt> & {
  baseHref?: string;
  description?: string;
  receiptLabel?: string;
  startNewLabel?: string;
  tableTitle?: string;
};

export function ProvisionalReceiptListPage<TReceipt>({
  api,
  baseHref = ProvisionalReceiptHref,
  description = "Search collection sources, preview linked provisional receipts, and create or update receipt entries.",
  receiptLabel = "Collection Receipt",
  startNewLabel,
  storageKey,
  tableTitle = "Receipt entries",
}: ProvisionalReceiptListPageProps<TReceipt> = {}) {
  const { lastSyncedAt, receipts, updateReceiptStatus } = useProvisionalReceiptStore(undefined, {
    api,
    receiptLabel: receiptLabel.toLowerCase(),
    storageKey,
  });
  const tableState = useProvisionalReceiptTable(receipts);

  return (
    <section className="grid gap-5">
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
            <Link href={`${baseHref}/add`} className={moduleHeaderActionClassNames.primary}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {startNewLabel ?? `Start New ${receiptLabel}`}
            </Link>
          </>
        }
      />

      <ProvisionalReceiptMetrics records={receipts} />

      <ModuleTable
        emptyDescription="Try a different customer, receipt number, reference, or status."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No receipts matched"
        minWidthClassName="min-w-[87rem]"
        paginationLabel="entries"
        paginationStorageKey={storageKey ?? ProvisionalReceiptTablePaginationStorageKey}
        lastSyncedAt={lastSyncedAt}
        pageSizeOptions={[5, 10, 15, 20, 25, 50]}
        table={tableState.table}
        tableTitle={tableTitle}
        toolbar={
          <ModuleTableToolbar className="xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)_auto]">
            <ModuleTableSearch
              label={`Search ${receiptLabel.toLowerCase()}s`}
              value={tableState.query}
              onChange={tableState.setQuery}
              placeholder="Search by receipt no., reference no., customer, or collection type"
            />
            <DateRangePicker label="Date Range" value={tableState.dateRange} onChange={tableState.setDateRange} />
            <AmountRangePicker label="Total Amount" value={tableState.amountRange} onChange={tableState.setAmountRange} />
            <ModuleTableFilterSelect
              label="Status"
              value={tableState.statusFilter}
              options={ProvisionalReceiptStatusFilterOptions}
              onChange={(value) => tableState.setStatusFilter(value as Parameters<typeof tableState.setStatusFilter>[0])}
            />
            <ModuleTableResetButton onClick={tableState.resetFilters} />
          </ModuleTableToolbar>
        }
        renderRow={({ id, original }) => (
          <tr key={id} className="module-table-row border-b border-darknavy/8 last:border-b-0">
            <td className="px-4 py-4 font-semibold text-skyblue">{original.receiptNo}</td>
            <td className="px-4 py-4">{formatProvisionalReceiptDate(original.receiptDate)}</td>
            <td className="px-4 py-4">{original.partyCode}</td>
            <td className="px-4 py-4">{original.customerName}</td>
            <td className="px-4 py-4">{original.collectionType}</td>
            <td className="px-4 py-4">{original.referenceNo}</td>
            <td className="px-4 py-4 font-semibold text-darknavy">{formatProvisionalReceiptCurrency(original.amount)}</td>
            <td className="px-4 py-4">
              <ProvisionalReceiptStatusBadge status={original.status} />
            </td>
            <td className="px-4 py-4 text-center">
              <ProvisionalReceiptRecordActions
                baseHref={baseHref}
                receiptLabel={receiptLabel.toLowerCase()}
                record={original}
                onUpdateStatus={updateReceiptStatus}
              />
            </td>
          </tr>
        )}
      />
    </section>
  );
}

function ProvisionalReceiptMetrics({ records }: { records: ProvisionalReceiptRecord[] }) {
  const activeCount = records.filter((record) => isProvisionalReceiptActiveStatus(record.status)).length;
  const forApprovalCount = countProvisionalReceiptsByStatus(records, "For Approval");
  const disapprovedCount = countProvisionalReceiptsByStatus(records, "Disapproved");
  const postedCount = countProvisionalReceiptsByStatus(records, "Posted");

  return (
    <ModuleStatisticCards
      className="2xl:grid-cols-6"
      items={[
        {
          label: "Total Receipts",
          value: records.length,
          summary: "All time",
          icon: ReceiptText,
          iconClassName: "bg-skyblue/20 text-skyblue",
        },
        {
          label: "In Process",
          value: activeCount,
          summary: formatProvisionalReceiptPercentage(activeCount, records.length),
          icon: CheckCircle2,
          iconClassName: "bg-emerald-50 text-emerald-700",
        },
        {
          label: "For Approval",
          value: forApprovalCount,
          summary: formatProvisionalReceiptPercentage(forApprovalCount, records.length),
          icon: Clock3,
          iconClassName: "bg-offwhite text-darknavy",
        },
        {
          label: "Posted",
          value: postedCount,
          summary: formatProvisionalReceiptPercentage(postedCount, records.length),
          icon: CheckCircle2,
          iconClassName: "bg-citron/25 text-darknavy",
        },
        {
          label: "Disapproved",
          value: disapprovedCount,
          summary: formatProvisionalReceiptPercentage(disapprovedCount, records.length),
          icon: XCircle,
          iconClassName: "bg-coralpink/15 text-coralpink",
        },
        {
          label: "Cancelled",
          value: countProvisionalReceiptsByStatus(records, "Cancelled"),
          summary: formatProvisionalReceiptPercentage(countProvisionalReceiptsByStatus(records, "Cancelled"), records.length),
          icon: PackageCheck,
          iconClassName: "bg-skyblue/15 text-skyblue",
        },
      ]}
    />
  );
}

function ProvisionalReceiptStatusBadge({ status }: { status: ProvisionalReceiptStatus }) {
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
} satisfies Record<ProvisionalReceiptStatus, typeof CheckCircle2>;

const statusClassNameByStatus = {
  Cancelled: "bg-darknavy/10 text-darknavy/70",
  Disapproved: "bg-coralpink/15 text-coralpink",
  Draft: "bg-offwhite text-darknavy/70",
  "For Approval": "bg-offwhite text-darknavy",
  Posted: "bg-citron/25 text-darknavy",
} satisfies Record<ProvisionalReceiptStatus, string>;
