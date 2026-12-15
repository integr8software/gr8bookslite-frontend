"use client";

import { BadgeDollarSign, CheckCircle2, CirclePause, Plus, Search, Users } from "lucide-react";
import {
  PriceListsDescription,
  PriceListsPaginationStorageKey,
  PriceListsTitle,
} from "@gr8books/frontend/products/books/constants/item-management/item-price-lists/PriceListsConstants";
import { usePriceListsListPage } from "@gr8books/frontend/products/books/hooks/item-management/item-price-lists/usePriceListsListPage";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableFilterSelect,
  ModuleTableColumnVisibilityButton,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { PriceListsDrawer } from "@gr8books/frontend/products/books/ui/item-management/item-price-lists/PriceListsDrawer";
import { PriceListsTableRow } from "@gr8books/frontend/products/books/ui/item-management/item-price-lists/PriceListsTableRow";

export function PriceListsListPage() {
  const page = usePriceListsListPage();

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={PriceListsTitle}
        description={PriceListsDescription}
        eyebrow={
          <>
            <BadgeDollarSign className="h-3.5 w-3.5" aria-hidden="true" />
            Maintenance
          </>
        }
        actions={
          <button
            type="button"
            className={moduleHeaderActionClassNames.primary}
            onClick={page.openAddDrawer}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Item Price List
          </button>
        }
      />
      <ModuleStatisticCards
        compact
        items={[
          {
            helper: "Setup records",
            icon: BadgeDollarSign,
            label: "Total Records",
            value: page.records.length,
          },
          {
            helper: "Available for selection",
            icon: CheckCircle2,
            label: "Active",
            tone: "emerald",
            value: page.activeCount,
          },
          {
            helper: "Kept for history",
            icon: CirclePause,
            label: "Inactive",
            tone: "amber",
            value: page.records.length - page.activeCount,
          },
          {
            helper: "Customer groups",
            icon: Users,
            label: "Groups",
            tone: "violet",
            value: new Set(page.records.map((record) => record.customerGroup)).size,
          },
        ]}
        className="!gap-3 xl:grid-cols-4"
      />
      <ModuleTable
        density="compact"
        emptyDescription="Add an item price list to start maintaining pricing structures."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No item price lists found"
        minWidthClassName="min-w-0"
        paginationStorageKey={PriceListsPaginationStorageKey}
        table={page.table}
        tableTitle="Item Price Lists"
        toolbar={
          <ModuleTableToolbar>
            <ModuleTableSearch
              label="Search Item Price List"
              placeholder="Search Item Price Lists"
              value={page.query}
              onChange={page.setQuery}
            />
            <ModuleTableFilterSelect
              label="Status"
              value={page.statusFilter}
              options={[
                { label: "All", value: "All" },
                { label: "Active", value: "Active" },
                { label: "Inactive", value: "Inactive" },
              ]}
              onChange={page.setStatusFilter}
            />
            <ModuleTableResetButton
              onClick={() => {
                page.setQuery("");
                page.setStatusFilter("Active");
              }}
            />
            <ModuleTableColumnVisibilityButton table={page.table} />
          </ModuleTableToolbar>
        }
        renderRow={(row) => (
          <PriceListsTableRow
            key={row.id}
            row={row}
            onEdit={page.openEditDrawer}
            onToggleStatus={page.toggleStatus}
            onView={page.openViewDrawer}
          />
        )}
      />
      <PriceListsDrawer
        key={`${page.drawer?.mode ?? "closed"}-${page.drawer?.record?.id ?? "new"}`}
        drawer={page.drawer}
        onClose={page.closeDrawer}
        onSave={page.saveRecord}
      />
    </section>
  );
}
