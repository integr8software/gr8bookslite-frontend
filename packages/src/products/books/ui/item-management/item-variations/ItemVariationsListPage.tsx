"use client";

import { CheckCircle2, CirclePause, ListChecks, Plus, Tags } from "lucide-react";
import {
  ItemVariationActiveStatus,
  ItemVariationInactiveStatus,
  ItemVariationsExportColumns,
  ItemVariationsDescription,
  ItemVariationsTitle,
} from "@gr8books/frontend/products/books/constants/item-management/item-variations/ItemVariationsConstants";
import { useItemVariationsListPage } from "@gr8books/frontend/products/books/hooks/item-management/item-variations/useItemVariationsListPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableExportButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ItemVariationsDrawer } from "@gr8books/frontend/products/books/ui/item-management/item-variations/ItemVariationsDrawer";
import { ItemVariationsTable } from "@gr8books/frontend/products/books/ui/item-management/item-variations/ItemVariationsTable";

export function ItemVariationsListPage() {
  const page = useItemVariationsListPage();
  const hasActiveFilters =
    page.query.trim().length > 0 || page.statusFilter !== ItemVariationActiveStatus;

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={ItemVariationsTitle}
        description={ItemVariationsDescription}
        eyebrow={
          <>
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
            Maintenance
          </>
        }
        actions={
          page.permissions.canCreate ? (
            <button
              type="button"
              className={moduleHeaderActionClassNames.primary}
              onClick={page.openAddDrawer}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Item Variation
            </button>
          ) : null
        }
      />
      <ModuleStatisticCards
        compact
        items={[
          {
            helper: "Setup records",
            icon: ListChecks,
            label: "Total Records",
            value: page.statistics.totalVariations,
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
            value: page.inactiveCount,
          },
          {
            helper: "Configured values",
            icon: Tags,
            label: "Values",
            tone: "violet",
            value: page.statistics.totalValues,
          },
        ]}
        className="!gap-3 xl:grid-cols-4"
      />
      <ItemVariationsTable
        emptyDescription={
          page.isLoadError
            ? (page.loadErrorMessage ??
              "The item variations service is not responding. Try refreshing the table.")
            : undefined
        }
        emptyTitle={page.isLoadError ? "Could not load item variations" : undefined}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        table={page.table}
        toolbar={
          <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 md:!grid-cols-[minmax(0,1fr)_auto]">
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(14rem,16rem)]">
              <ModuleTableSearch
                label="Search Item Variations"
                placeholder="Search Item Variations"
                value={page.query}
                onChange={page.setQuery}
              />
              <ModuleTableFilterSelect
                label="Status"
                value={page.statusFilter}
                options={[
                  { label: "All", value: "All" },
                  { label: ItemVariationActiveStatus, value: ItemVariationActiveStatus },
                  { label: ItemVariationInactiveStatus, value: ItemVariationInactiveStatus },
                ]}
                onChange={page.setStatusFilter}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 md:w-[10.75rem]">
              <ModuleTableColumnVisibilityButton table={page.table} />
              {page.permissions.canExport ? (
                <ModuleTableExportButton
                  allRows={page.records}
                  columns={ItemVariationsExportColumns}
                  fileName="item-variations"
                  filteredRows={page.filteredRecords}
                  isFiltered={hasActiveFilters}
                  table={page.table}
                  title="Item Variations"
                />
              ) : (
                <span aria-hidden="true" />
              )}
              <ModuleTableResetButton
                className="px-2"
                onClick={() => {
                  page.setQuery("");
                  page.setStatusFilter(ItemVariationActiveStatus);
                  page.refreshRecords();
                }}
              >
                <span className="sr-only">Reset filters</span>
              </ModuleTableResetButton>
            </div>
          </ModuleTableToolbar>
        }
        onEdit={page.openEditDrawer}
        onToggleStatus={page.setPendingStatusRecord}
        onView={page.openViewDrawer}
      />
      <ItemVariationsDrawer
        key={`${page.drawer?.mode ?? "closed"}-${page.drawer?.record?.id ?? "new"}`}
        drawer={page.drawer}
        records={page.records}
        onClose={page.closeDrawer}
        onSave={page.saveRecord}
      />
      <AppDialog
        isOpen={Boolean(page.pendingStatusRecord)}
        title={
          page.pendingStatusRecord?.status === ItemVariationActiveStatus
            ? "Deactivate item variation?"
            : "Activate item variation?"
        }
        description={
          page.pendingStatusRecord?.status === ItemVariationActiveStatus
            ? `${page.pendingStatusRecord?.name ?? "This item variation"} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusRecord?.name ?? "This item variation"} will be available for normal selection again.`
        }
        confirmLabel={
          page.pendingStatusRecord?.status === ItemVariationActiveStatus
            ? "Deactivate"
            : "Activate"
        }
        isPending={page.isMutating}
        tone={
          page.pendingStatusRecord?.status === ItemVariationActiveStatus
            ? "deactivate"
            : "activate"
        }
        onCancel={() => page.setPendingStatusRecord(null)}
        onConfirm={page.confirmStatusChange}
      />
    </section>
  );
}
