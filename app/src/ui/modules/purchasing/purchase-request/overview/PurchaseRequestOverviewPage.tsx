"use client";

import Link from "next/link";
import { Ban, CheckCircle2, ClipboardList, FileClock, Plus, Search, ShoppingCart, Timer } from "lucide-react";
import {
  PurchaseRequestHref,
  PurchaseRequestStatusFilterOptions,
  PurchaseRequestTablePaginationStorageKey,
} from "@/app/src/constants/modules/purchasing/purchase-request/PurchaseRequestConstants";
import { usePurchaseRequestListPage } from "@/app/src/hooks/modules/purchasing/purchase-request/usePurchaseRequestListPage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleTable } from "@/app/src/ui/shared/module/module-table/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@/app/src/ui/shared/module/module-table/ModuleTableToolbar";
import { PurchaseRequestRecordActions } from "@/app/src/ui/modules/purchasing/purchase-request/overview/PurchaseRequestRecordActions";
import { ModuleStatisticCards } from "@/app/src/ui/shared/module/data-display/ModuleStatisticCards";
import { usePurchaseOrderStore } from "@/app/src/hooks/modules/purchasing/purchase-order/usePurchaseOrder";
import { AmountRangePicker } from "@/app/src/ui/shared/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@/app/src/ui/shared/date-range-picker/DateRangePicker";

export function PurchaseRequestOverviewPage() {
  const {
    amountRange,
    dateRange,
    filteredRequests,
    handleQueryChange,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    query,
    refreshRecords,
    requests,
    setAmountRange,
    setDateRange,
    setStatusFilter,
    statusFilter,
    table,
  } = usePurchaseRequestListPage();
  const { orders } = usePurchaseOrderStore();
  const rows = filteredRequests;
  const isConverted = (requestId: string, requestNo: string) =>
    orders.some((order) => order.purchaseRequestId === requestId || order.prNo === requestNo);
  const convertedCount = requests.filter((request) => isConverted(request.id, request.transNo)).length;
  const count = (status: string) =>
    requests.filter((request) => request.status === status && !isConverted(request.id, request.transNo)).length;

  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Purchase Request"
        description="Create and manage purchase requests for goods and services."
        eyebrow={
          <>
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            Purchasing document
          </>
        }
        actions={
          <Link href={`${PurchaseRequestHref}/add`} className={moduleHeaderActionClassNames.primary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Request
          </Link>
        }
      />

      <ModuleStatisticCards
        compact
        columns="six"
        items={[
          {
            label: "Total Requests",
            value: requests.length,
            summary: "All purchase requests",
            icon: ClipboardList,
            tone: "blue",
            isActive: statusFilter === "all",
            onClick: () => setStatusFilter("all"),
          },
          {
            label: "Draft",
            value: count("Draft"),
            summary: "Not yet submitted",
            icon: FileClock,
            tone: "slate",
            isActive: statusFilter === "Draft",
            onClick: () => setStatusFilter("Draft"),
          },
          {
            label: "For Approval",
            value: count("For Approval"),
            summary: "Awaiting approval",
            icon: Timer,
            tone: "amber",
            isActive: statusFilter === "For Approval",
            onClick: () => setStatusFilter("For Approval"),
          },
          {
            label: "Approved",
            value: count("Posted"),
            summary: "Approved requests",
            icon: CheckCircle2,
            tone: "emerald",
            isActive: statusFilter === "Posted",
            onClick: () => setStatusFilter("Posted"),
          },
          {
            label: "Converted to PO",
            value: convertedCount,
            summary: "With purchase order",
            icon: ShoppingCart,
            tone: "violet",
            isActive: statusFilter === "Converted to PO",
            onClick: () => setStatusFilter("Converted to PO"),
          },
          {
            label: "Cancelled",
            value: count("Cancelled"),
            summary: "Cancelled requests",
            icon: Ban,
            tone: "red",
            isActive: statusFilter === "Cancelled",
            onClick: () => setStatusFilter("Cancelled"),
          },
        ]}
      />

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another PR no., supplier, project, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No purchase requests found"
          isLoading={isLoading}
          isSyncing={isRefreshing}
          lastSyncedAt={lastSyncedAt}
          minWidthClassName="min-w-[82rem]"
          paginationStorageKey={PurchaseRequestTablePaginationStorageKey}
          table={table}
          tableTitle="Purchase Requests"
          toolbar={
            <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
              <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
                <ModuleTableSearch
                  label="Search purchase requests"
                  value={query}
                  onChange={handleQueryChange}
                  placeholder="Search by PR no. or remarks"
                />
                <DateRangePicker label="Date Range" value={dateRange} onChange={setDateRange} />
                <AmountRangePicker label="Amount Range" value={amountRange} onChange={setAmountRange} />
                <ModuleTableFilterSelect
                  label="Status"
                  value={statusFilter}
                  options={PurchaseRequestStatusFilterOptions}
                  onChange={setStatusFilter}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 xl:w-[7rem]">
                <ModuleTableColumnVisibilityButton table={table} />
                <ModuleTableResetButton className="px-2" isRefreshing={isRefreshing} onClick={refreshRecords}>
                  <span className="sr-only">Refresh</span>
                </ModuleTableResetButton>
              </div>
            </ModuleTableToolbar>
          }
          renderRow={({ id, original }) => (
            <PurchaseRequestRecordActions
              key={id}
              request={original}
              convertedPoNo={orders.find((order) => order.purchaseRequestId === original.id || order.prNo === original.transNo)?.transNo}
            />
          )}
        />
      </div>
    </section>
  );
}
