"use client";

import Link from "next/link";
import { Ban, CheckCircle2, ClipboardList, FileClock, Plus, Search, Timer, XCircle } from "lucide-react";
import {
  PurchaseOrderHref,
  PurchaseOrderTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { usePurchaseOrderListPage } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrderListPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableSearch, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { PurchaseOrderRecordActions } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/overview/PurchaseOrderRecordActions";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function PurchaseOrderOverviewPage() {
  const {
    handleConfirmDelete,
    handleQueryChange,
    isMutating,
    lastSyncedAt,
    orders,
    pendingDeleteOrder,
    query,
    setPendingDeleteOrder,
    setStatusFilter,
    statusFilter,
    table,
  } = usePurchaseOrderListPage();
  const count = (status: string) => orders.filter((order) => order.status === status).length;

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Purchase Order"
        description="Create and manage supplier purchase orders and order entries."
        eyebrow={
          <>
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            Purchasing document
          </>
        }
        actions={
          <Link href={`${PurchaseOrderHref}/add`} className={moduleHeaderActionClassNames.primary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Purchase Order
          </Link>
        }
      />
      <ModuleStatisticCards
        compact
        columns="six"
        items={[
          {
            label: "Total Orders",
            value: orders.length,
            summary: "All purchase orders",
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
            label: "Closed",
            value: count("Closed"),
            summary: "Approved purchase orders",
            icon: CheckCircle2,
            tone: "emerald",
            isActive: statusFilter === "Closed",
            onClick: () => setStatusFilter("Closed"),
          },
          {
            label: "Disapproved",
            value: count("Disapproved"),
            summary: "Disapproved orders",
            icon: XCircle,
            tone: "red",
            isActive: statusFilter === "Disapproved",
            onClick: () => setStatusFilter("Disapproved"),
          },
          {
            label: "Cancelled",
            value: count("Cancelled"),
            summary: "Cancelled orders",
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
          emptyDescription="Try another PO no., supplier, project, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No purchase orders found"
          lastSyncedAt={lastSyncedAt}
          minWidthClassName="min-w-[82rem]"
          paginationStorageKey={PurchaseOrderTablePaginationStorageKey}
          table={table}
          tableTitle="Purchase Orders"
          toolbar={
            <ModuleTableToolbar className="lg:grid-cols-[minmax(18rem,1fr)]">
              <ModuleTableSearch
                label="Search purchase orders"
                value={query}
                onChange={handleQueryChange}
                placeholder="Search by PO no., supplier, project, or status"
              />
            </ModuleTableToolbar>
          }
          renderRow={({ id, original }) => <PurchaseOrderRecordActions key={id} order={original} onDeleteOrder={setPendingDeleteOrder} />}
        />
      </div>
      <AppDialog
        isOpen={Boolean(pendingDeleteOrder)}
        isPending={isMutating}
        title="Delete purchase order?"
        description={`This will remove PO ${pendingDeleteOrder?.transNo ?? "the selected order"}.`}
        confirmLabel="Delete Order"
        tone="danger"
        iconTone="cancel"
        onCancel={() => setPendingDeleteOrder(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
