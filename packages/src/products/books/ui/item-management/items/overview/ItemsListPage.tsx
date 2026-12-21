"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import Link from "next/link";
import { CheckCircle2, CirclePause, Layers, Package, Plus } from "lucide-react";
import { useState } from "react";
import {
  ItemActiveStatus,
  ItemInactiveStatus,
  ItemsExportColumns,
  ItemStatusOptions,
} from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { useItemsListPage } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemsListPage";
import { createItemHref } from "@gr8books/frontend/products/books/data/item-management/items/ItemHrefData";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableExportButton,
  ModuleTableResetButton,
  ModuleTableFilterSelect,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ItemsTable } from "@gr8books/frontend/products/books/ui/item-management/items/overview/ItemsTable";

import { ItemImportDialog } from "@gr8books/frontend/products/books/ui/item-management/items/ItemImportDialog";

export function ItemsListPage() {
  const [isImportOpen, setIsImportOpen] = useState(false);
  const page = useItemsListPage();
  const hasActiveFilters = page.query.trim().length > 0 || page.categoryFilter !== "All" || page.statusFilter !== ItemActiveStatus;

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Items"
        description={page.isBasicView ? "Maintain products, services, assets, categories, and pricing." : "Maintain products, services, assets, suppliers, categories, inventory setup, and pricing."}
        eyebrow={
          <>
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            Item management
          </>
        }
        actions={
          <>
            <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => setIsImportOpen(true)}>
              Import Items
            </button>
            <Link href={createItemHref("/add", page.isBasicView)} className={moduleHeaderActionClassNames.primary}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Item
            </Link>
          </>
        }
      />

      {page.hasInventoryPlan ? (
        <ModuleTabs
          activeTab={page.activeView}
          ariaLabel="Item type"
          onTabChange={page.setActiveView}
          tabs={[
            { id: "master", label: "Inventory Item Master" },
            { id: "basic", label: "Item Master" },
          ]}
        />
      ) : null}

      <>
        <ModuleStatisticCards
          compact
          isLoading={page.isLoading}
          className="!gap-3 xl:grid-cols-4"
          items={[
            {
              helper: page.isBasicView ? "All basic item records" : "All item master records",
              icon: Package,
              label: "Total Items",
              value: page.items.length,
            },
            {
              helper: "Available for use",
              icon: CheckCircle2,
              label: "Active Items",
              tone: "emerald",
              value: page.items.filter((item) => item.status === ItemActiveStatus).length,
            },
            {
              helper: "Currently inactive",
              icon: CirclePause,
              label: "Inactive Items",
              tone: "amber",
              value: page.items.filter((item) => item.status === ItemInactiveStatus).length,
            },
            {
              helper: page.isBasicView ? "Basic items available for use" : "Items tracked in inventory",
              icon: Layers,
              label: "Tracked Items",
              tone: "violet",
              value: page.items.filter((item) => item.trackInventory).length,
            },
          ]}
        />

        <ItemsTable
          isBasicView={page.isBasicView}
          isLoading={page.isLoading}
          lastSyncedAt={page.lastSyncedAt}
          setPendingStatusItem={page.setPendingStatusItem}
          table={page.table}
          tableTitle={page.isBasicView ? "Basic Item Records" : "Item Master Records"}
          toolbar={
            <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 md:!grid-cols-[minmax(0,1fr)_auto]">
              <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(11rem,1.2fr)_minmax(7rem,0.8fr)_minmax(7rem,0.8fr)]">
                <ModuleTableSearch
                  label="Search items"
                  value={page.query}
                  onChange={page.handleQueryChange}
                  placeholder="Search Items"
                />
                <ModuleTableFilterSelect
                  label="Category"
                  value={page.categoryFilter}
                  options={[
                    { label: "All", value: "All" },
                    ...page.categoryFilterOptions.map((category) => ({
                      label: category,
                      value: category,
                    })),
                  ]}
                  onChange={page.setCategoryFilter}
                />
                <ModuleTableFilterSelect
                  label="Status"
                  value={page.statusFilter}
                  options={[
                    { label: "All", value: "All" },
                    ...ItemStatusOptions.map((status) => ({
                      label: status,
                      value: status,
                    })),
                  ]}
                  onChange={page.setStatusFilter}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 md:w-[10.75rem]">
                <ModuleTableColumnVisibilityButton table={page.table} />
                <ModuleTableExportButton
                  allRows={page.items}
                  columns={page.isBasicView ? ItemsExportColumns.filter((column) => column.id !== "skuCode") : ItemsExportColumns}
                  fileName="items"
                  filteredRows={page.filteredItems}
                  isFiltered={hasActiveFilters}
                  table={page.table}
                  title="Items"
                />
                <ModuleTableResetButton className="px-2" onClick={page.resetFilters}>
                  <span className="sr-only">Reset</span>
                </ModuleTableResetButton>
              </div>
            </ModuleTableToolbar>
          }
        />
      </>

      <ModuleImportHistory moduleKey="items" />
      <ItemImportDialog isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} items={page.items} canImport={!page.isLoading} />
      <AppDialog
        isOpen={Boolean(page.pendingStatusItem)}
        isPending={page.isMutating}
        title={page.pendingStatusItem?.status === ItemActiveStatus ? "Deactivate item?" : "Activate item?"}
        description={
          page.pendingStatusItem?.status === ItemActiveStatus
            ? `${page.pendingStatusItem.name} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusItem?.name ?? "This item"} will be available for selection again.`
        }
        confirmLabel={page.pendingStatusItem?.status === ItemActiveStatus ? "Deactivate" : "Activate"}
        tone={page.pendingStatusItem?.status === ItemActiveStatus ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusItem(null)}
        onConfirm={page.handleConfirmStatusChange}
      />
    </section>
  );
}
