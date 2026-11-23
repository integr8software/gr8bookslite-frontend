"use client";

import { CheckCircle2, CirclePause, List, Plus } from "lucide-react";
import {
  PcfRfFundModuleTitle,
  PcfRfFundPaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/pcf-rf-fund/PcfRfFundConstants";
import { usePcfRfFundListPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/pcf-rf-fund/usePcfRfFundListPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { PcfRfFundDrawer } from "./PcfRfFundDrawer";
import { PcfRfFundTableRow } from "./PcfRfFundTableRow";

export function PcfRfFundListPage() {
  const page = usePcfRfFundListPage();
  const activeCount = page.funds.filter((fund) => fund.isActive).length;

  return (
    <section className="grid min-w-0 gap-3 text-darknavy">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={PcfRfFundModuleTitle}
        description="Maintain the company's petty cash and revolving funds, their custodians and authorized amounts."
        eyebrow="Financial Maintenance"
        actions={
          page.canCreate ? (
            <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => page.openDrawer("add")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Fund
            </button>
          ) : undefined
        }
      />
      <ModuleStatisticCards
        compact
        className="!gap-3 xl:grid-cols-3"
        isLoading={page.isLoading}
        items={[
          { icon: List, label: "Total Funds", value: page.funds.length, summary: "Petty cash and revolving funds" },
          { icon: CheckCircle2, label: "Active Funds", value: activeCount, summary: "Available for count sheets" },
          { icon: CirclePause, label: "Inactive Funds", value: page.funds.length - activeCount, summary: "Kept for history" },
        ]}
      />
      <div className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          table={page.table}
          tableTitle="PCF/RF Funds"
          isLoading={page.isLoading}
          isSyncing={page.isRefreshing}
          lastSyncedAt={page.lastSyncedAt}
          showSyncDate
          syncTimestampLabel="Last fetched"
          density="compact"
          variant="embedded"
          minWidthClassName="min-w-0"
          useColumnSizing
          enableColumnResizing
          fitColumnsToContainer
          maxHeightClassName=""
          scrollContainerClassName="overflow-x-auto"
          paginationStorageKey={PcfRfFundPaginationStorageKey}
          emptyTitle={page.error ? "PCF/RF funds could not be loaded" : "No PCF/RF funds"}
          emptyDescription={page.error || "Add a fund before counting it on a PCF/RF Count Sheet."}
          toolbar={
            <ModuleTableToolbar className="@container min-w-0 !grid-cols-1 !gap-2 !p-3 sm:!gap-2 sm:!p-3">
              <div className="grid min-w-0 grid-cols-1 gap-2 @min-[28rem]:grid-cols-2 @min-[44rem]:grid-cols-[minmax(14rem,1.4fr)_minmax(9rem,0.8fr)_minmax(8rem,0.8fr)_auto]">
                <div className="@min-[28rem]:col-span-2 @min-[44rem]:col-span-1">
                  <ModuleTableSearch label="Search PCF/RF funds" placeholder="Search code, name, custodian or location" value={page.query} onChange={page.setQuery} />
                </div>
                <ModuleTableFilterSelect
                  label="Fund Type"
                  value={page.fundType}
                  onChange={page.setFundType}
                  options={[
                    { label: "All", value: "" },
                    { label: "Petty Cash", value: "PETTY_CASH" },
                    { label: "Revolving Fund", value: "REVOLVING_FUND" },
                  ]}
                />
                <ModuleTableFilterSelect
                  label="Status"
                  value={page.status}
                  onChange={page.setStatus}
                  options={[
                    { label: "All", value: "" },
                    { label: "Active", value: "ACTIVE" },
                    { label: "Inactive", value: "INACTIVE" },
                  ]}
                />
                <div className="grid w-full grid-cols-2 gap-2 @min-[28rem]:w-[7rem] @min-[28rem]:self-end">
                  <ModuleTableColumnVisibilityButton table={page.table} />
                  <ModuleTableResetButton className="px-2" disabled={page.isLoading || page.isRefreshing} isRefreshing={page.isRefreshing} onClick={page.refresh}>
                    <span className="sr-only">Refresh</span>
                  </ModuleTableResetButton>
                </div>
              </div>
            </ModuleTableToolbar>
          }
          renderRow={(row) => (
            <PcfRfFundTableRow
              key={row.id}
              row={row}
              canEdit={page.canUpdate}
              onView={(fund) => page.openDrawer("view", fund)}
              onEdit={(fund) => page.openDrawer("edit", fund)}
              onToggleStatus={page.requestStatusChange}
            />
          )}
        />
      </div>
      {page.drawer ? (
        <PcfRfFundDrawer
          key={`${page.drawer.mode}-${page.drawer.record?.id ?? "new"}`}
          mode={page.drawer.mode}
          record={page.drawer.record}
          onClose={page.closeDrawer}
          onSaved={() => void page.onSaved()}
        />
      ) : null}
      <AppDialog
        isOpen={Boolean(page.pendingStatusFund)}
        title={page.pendingStatusFund?.isActive ? "Deactivate PCF/RF fund?" : "Activate PCF/RF fund?"}
        description={
          page.pendingStatusFund?.isActive
            ? `${page.pendingStatusFund.fundCode} stays on existing count sheets but cannot be picked for new ones.`
            : `${page.pendingStatusFund?.fundCode ?? "This fund"} will be available for new count sheets again.`
        }
        confirmLabel={page.pendingStatusFund?.isActive ? "Deactivate" : "Activate"}
        tone={page.pendingStatusFund?.isActive ? "deactivate" : "activate"}
        isPending={page.isStatusPending}
        onCancel={page.cancelStatusChange}
        onConfirm={page.confirmStatusChange}
      />
    </section>
  );
}
