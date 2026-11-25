"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Ban,
  CheckCircle2,
  Clock3,
  Download,
  PackageCheck,
  PackageOpen,
  Plus,
  Search,
  Truck,
  Upload,
  XCircle,
} from "lucide-react";
import {
  countDeliveryReceiptsByStatus,
  formatDeliveryReceiptDate,
  formatDeliveryReceiptPercentage,
  formatDeliveryReceiptQuantity,
} from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import {
  DeliveryReceiptHref,
  DeliveryReceiptStatusFilterOptions,
  DeliveryReceiptTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import {
  useDeliveryReceiptStore,
  useDeliveryReceiptTable,
} from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import type {
  DeliveryReceiptRecord,
  DeliveryReceiptStatus,
} from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  ModuleActionMenu,
  type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { DeliveryReceiptRecordActions } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/overview/DeliveryReceiptRecordActions";
import { DeliveryReceiptReverseDialog } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/overview/DeliveryReceiptReverseDialog";

export function DeliveryReceiptOverviewPage() {
  const { receipts, lastSyncedAt, updateReceiptStatus, reverseReceipt } = useDeliveryReceiptStore();
  const tableState = useDeliveryReceiptTable(receipts);
  const [receiptToReverse, setReceiptToReverse] = useState<DeliveryReceiptRecord | null>(null);

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Delivery Receipt"
        description="Prepare customer delivery details, document references, vehicle information, and item entries."
        eyebrow={
          <>
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            Inventory
          </>
        }
        actions={<DeliveryReceiptListHeaderActions />}
      />

      <DeliveryReceiptMetrics records={receipts} />

      <ModuleTable
        emptyDescription="Try a different transaction number, Party Code, reference, or status."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No delivery receipts matched"
        minWidthClassName="min-w-[76rem]"
        paginationLabel="entries"
        paginationStorageKey={DeliveryReceiptTablePaginationStorageKey}
        lastSyncedAt={lastSyncedAt}
        pageSizeOptions={[5, 10, 15, 20, 25, 50]}
        table={tableState.table}
        tableTitle="Delivery receipt entries"
        toolbar={
          <ModuleTableToolbar className="xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(12rem,1fr)_auto]">
            <ModuleTableSearch
              label="Search Delivery Receipts"
              value={tableState.query}
              onChange={tableState.setQuery}
              placeholder="Search by trans no., Party Code, or reference"
            />
            <DateRangePicker
              label="Date Range"
              value={tableState.dateRange}
              onChange={tableState.setDateRange}
            />
            <ModuleTableFilterSelect
              label="Status"
              value={tableState.statusFilter}
              options={DeliveryReceiptStatusFilterOptions}
              onChange={(value) =>
                tableState.setStatusFilter(
                  value as Parameters<typeof tableState.setStatusFilter>[0],
                )
              }
            />
            <ModuleTableResetButton onClick={tableState.resetFilters} />
          </ModuleTableToolbar>
        }
        renderRow={({ id, original }) => (
          <tr key={id} className="module-table-row border-b border-darknavy/8 last:border-b-0">
            <td className="px-4 py-4 font-semibold text-skyblue">{original.transactionNo}</td>
            <td className="px-4 py-4">{formatDeliveryReceiptDate(original.deliveryDate)}</td>
            <td className="px-4 py-4">{original.customerName}</td>
            <td className="px-4 py-4">{original.referenceNo}</td>
            <td className="px-4 py-4 font-semibold text-darknavy">
              {formatDeliveryReceiptQuantity(original.totalQuantity)}
            </td>
            <td className="px-4 py-4">
              <DeliveryReceiptStatusBadge status={original.status} />
            </td>
            <td className="px-4 py-4 text-center">
              <DeliveryReceiptRecordActions
                record={original}
                onReverse={setReceiptToReverse}
                onUpdateStatus={updateReceiptStatus}
              />
            </td>
          </tr>
        )}
      />
      <DeliveryReceiptReverseDialog
        key={receiptToReverse?.id ?? "none"}
        receipt={receiptToReverse}
        onCancel={() => setReceiptToReverse(null)}
        onConfirm={async (reason) => {
          if (!receiptToReverse) return;
          const reversed = await reverseReceipt(receiptToReverse, reason);
          if (reversed) setReceiptToReverse(null);
        }}
      />
    </section>
  );
}

function DeliveryReceiptListHeaderActions() {
  return (
    <>
      <div className="flex lg:hidden">
        <ModuleActionMenu
          className="[&>button]:h-10 [&>button]:w-10"
          items={DeliveryReceiptListOverflowItems}
          label="Delivery Receipt list actions"
        />
      </div>
      <div className="hidden items-center gap-2 lg:flex">
        <button type="button" className={moduleHeaderActionClassNames.secondary}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          Upload
        </button>
        <button type="button" className={moduleHeaderActionClassNames.secondary}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Export
        </button>
      </div>
      <Link href={`${DeliveryReceiptHref}/add`} className={moduleHeaderActionClassNames.primary}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Start New Delivery Receipt
      </Link>
    </>
  );
}

const DeliveryReceiptListOverflowItems = [
  {
    icon: Upload,
    label: "Upload",
    onSelect: () => undefined,
    type: "button",
  },
  {
    icon: Download,
    label: "Export",
    onSelect: () => undefined,
    type: "button",
  },
] satisfies ModuleActionMenuItem[];

function DeliveryReceiptMetrics({ records }: { records: DeliveryReceiptRecord[] }) {
  const draftCount = countDeliveryReceiptsByStatus(records, "Draft");
  const postedCount = countDeliveryReceiptsByStatus(records, "Posted");
  const disapprovedCount = countDeliveryReceiptsByStatus(records, "Disapproved");
  const forApprovalCount = countDeliveryReceiptsByStatus(records, "For Approval");
  const cancelledCount = countDeliveryReceiptsByStatus(records, "Cancelled");

  return (
    <ModuleStatisticCards
      className="2xl:grid-cols-6"
      items={[
        {
          label: "Total Receipts",
          value: records.length,
          summary: "All time",
          icon: Truck,
          iconClassName: "bg-skyblue/20 text-skyblue",
        },
        {
          label: "Draft",
          value: draftCount,
          summary: formatDeliveryReceiptPercentage(draftCount, records.length),
          icon: Clock3,
          iconClassName: "bg-emerald-50 text-emerald-700",
        },
        {
          label: "For Approval",
          value: forApprovalCount,
          summary: formatDeliveryReceiptPercentage(forApprovalCount, records.length),
          icon: Clock3,
          iconClassName: "bg-offwhite text-darknavy",
        },
        {
          label: "Posted",
          value: postedCount,
          summary: formatDeliveryReceiptPercentage(postedCount, records.length),
          icon: CheckCircle2,
          iconClassName: "bg-citron/25 text-darknavy",
        },
        {
          label: "Disapproved",
          value: disapprovedCount,
          summary: formatDeliveryReceiptPercentage(disapprovedCount, records.length),
          icon: XCircle,
          iconClassName: "bg-coralpink/15 text-coralpink",
        },
        {
          label: "Cancelled",
          value: cancelledCount,
          summary: formatDeliveryReceiptPercentage(cancelledCount, records.length),
          icon: Ban,
          iconClassName: "bg-skyblue/15 text-skyblue",
        },
      ]}
    />
  );
}

function DeliveryReceiptStatusBadge({ status }: { status: DeliveryReceiptStatus }) {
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
} satisfies Record<DeliveryReceiptStatus, typeof PackageOpen>;

const statusClassNameByStatus = {
  Cancelled: "bg-darknavy/10 text-darknavy/70",
  Disapproved: "bg-coralpink/15 text-coralpink",
  Draft: "bg-offwhite text-darknavy/70",
  "For Approval": "bg-offwhite text-darknavy",
  Posted: "bg-citron/25 text-darknavy",
} satisfies Record<DeliveryReceiptStatus, string>;
