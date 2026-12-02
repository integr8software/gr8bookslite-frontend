"use client";

import Link from "next/link";
import { Ban, CheckCircle2, ClipboardList, FileClock, Plus, Search, Timer, Undo2, XCircle } from "lucide-react";
import {
  PurchaseRequestHref,
  PurchaseRequestStatusFilterOptions,
  PurchaseRequestTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { usePurchaseRequestListPage } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequestListPage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { getPurchaseRequestEditLockReason } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import { usePurchaseOrderStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrder";
import { PurchaseRequestRecordActions } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/overview/PurchaseRequestRecordActions";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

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
    requestorFilter,
    requestorFilterOptions,
    setRequestorFilter,
    setStatusFilter,
    statusFilter,
    table,
  } = usePurchaseRequestListPage();
  const rows = filteredRequests;
  const purchaseOrders = usePurchaseOrderStore().orders;
  const count = (status: string) => requests.filter((request) => request.status === status).length;

  return (
    <section className="grid gap-3">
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
        className="xl:grid-cols-7"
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
            label: "Returned for Revision",
            value: count("Returned for Revision"),
            summary: "Needs requester corrections",
            icon: Undo2,
            tone: "violet",
            isActive: statusFilter === "Returned for Revision",
            onClick: () => setStatusFilter("Returned for Revision"),
          },
          {
            label: "Closed",
            value: count("Closed"),
            summary: "Approved requests",
            icon: CheckCircle2,
            tone: "emerald",
            isActive: statusFilter === "Closed",
            onClick: () => setStatusFilter("Closed"),
          },
          {
            label: "Disapproved",
            value: count("Disapproved"),
            summary: "Not approved",
            icon: XCircle,
            tone: "red",
            isActive: statusFilter === "Disapproved",
            onClick: () => setStatusFilter("Disapproved"),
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
              <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(16rem,2fr)_minmax(13rem,1fr)_minmax(13rem,1fr)_minmax(11rem,1fr)_minmax(11rem,1fr)]">
                <ModuleTableSearch
                  label="Search purchase requests"
                  value={query}
                  onChange={handleQueryChange}
                  placeholder="Search by PR no., requestor, or remarks"
                />
                <DateRangePicker label="Date Range" value={dateRange} onChange={setDateRange} />
                <AmountRangePicker label="Amount Range" value={amountRange} onChange={setAmountRange} />
                <ModuleTableFilterSelect
                  label="Status"
                  value={statusFilter}
                  options={PurchaseRequestStatusFilterOptions}
                  onChange={setStatusFilter}
                />
                <ModuleTableFilterSelect
                  label="Requestor"
                  value={requestorFilter}
                  options={requestorFilterOptions}
                  onChange={setRequestorFilter}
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
              canEdit={!getPurchaseRequestEditLockReason(original, purchaseOrders)}
              request={original}
            />
          )}
        />
      </div>
    </section>
  );
}
