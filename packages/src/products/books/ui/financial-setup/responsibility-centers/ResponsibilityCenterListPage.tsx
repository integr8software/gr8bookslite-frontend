"use client";

import { useCallback, useState } from "react";
import { useResponsibilityCenterListPage } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenterListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import type { ResponsibilityCenterDrawerState } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterDrawer";
import { ResponsibilityCenterHeader } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterHeader";
import { ResponsibilityCenterStatisticCards } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterStatisticCards";
import { ResponsibilityCenterTable } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterTable";
import { ResponsibilityCenterImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterImportDialog";
import { ResponsibilityCenterUploadHistory } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterUploadHistory";
import { createResponsibilityCenter } from "@gr8books/frontend/products/books/services/financial-setup/responsibility-centers/ResponsibilityCenterApi";

export function ResponsibilityCenterListPage() {
  const page = useResponsibilityCenterListPage();
  const [drawerState, setDrawerState] = useState<ResponsibilityCenterDrawerState>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [uploadHistoryRefreshKey, setUploadHistoryRefreshKey] = useState(0);
  const closeDrawer = useCallback(() => setDrawerState(null), []);

  useMaintenanceAddDrawerSpotlight(() => {
    if (page.permissions.canCreate) {
      setDrawerState({ mode: "add" });
    }
  }, closeDrawer);

  const hasActiveFilters =
    page.query.trim().length > 0 || page.categoryFilter !== "All" || page.financialTypeFilter !== "All" || page.statusFilter !== "Active";

  return (
    <section className="grid gap-3">
      <ResponsibilityCenterHeader onAdd={() => setDrawerState({ mode: "add" })} onImport={() => setIsImportOpen(true)} permissions={page.permissions} />
      <ResponsibilityCenterStatisticCards statistics={page.statistics} isLoading={page.isLoading} />
      <ResponsibilityCenterTable
        categoryFilter={page.categoryFilter}
        centers={page.centers}
        expandedTreeIds={page.expandedTreeIds}
        filteredCenters={page.filteredCenters}
        financialTypeFilter={page.financialTypeFilter}
        hasActiveFilters={hasActiveFilters}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        permissions={page.permissions}
        query={page.query}
        statusFilter={page.statusFilter}
        tablePreferences={page.tablePreferences}
        treeTable={page.treeTable}
        viewMode={page.viewMode}
        onCategoryFilterChange={page.setCategoryFilter}
        onEditCenter={(center) => setDrawerState({ center, mode: "edit" })}
        onFinancialTypeFilterChange={page.setFinancialTypeFilter}
        onQueryChange={page.setQuery}
        onRefresh={page.refreshCenters}
        onStatusFilterChange={page.setStatusFilter}
        onToggleStatus={page.setPendingStatusCenter}
        onToggleTreeNode={page.toggleTreeNode}
        onViewCenter={(center) => setDrawerState({ center, mode: "view" })}
        onViewModeChange={page.setViewMode}
      />
      <ResponsibilityCenterUploadHistory refreshKey={uploadHistoryRefreshKey} />
      <ResponsibilityCenterDrawer
        center={drawerState?.center}
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        onClose={closeDrawer}
      />
      {isImportOpen ? <ResponsibilityCenterImportDialog
        centers={page.centers}
        classifications={page.classifications}
        types={page.types}
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportCenter={createResponsibilityCenter}
        onImported={() => { page.refreshCenters(); setUploadHistoryRefreshKey((key) => key + 1); }}
      /> : null}
      <AppDialog
        isOpen={Boolean(page.pendingStatusCenter)}
        isPending={page.isMutating}
        title={page.pendingStatusCenter?.status === "Active" ? "Deactivate responsibility center?" : "Activate responsibility center?"}
        description={
          page.pendingStatusCenter?.status === "Active"
            ? `${page.pendingStatusCenter.name} will remain available in history, but will no longer be active for normal selection.`
            : `${page.pendingStatusCenter?.name ?? "This responsibility center"} will be available for normal selection again.`
        }
        confirmLabel={page.pendingStatusCenter?.status === "Active" ? "Deactivate" : "Activate"}
        tone={page.pendingStatusCenter?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusCenter(null)}
        onConfirm={page.confirmCenterStatusChange}
      />
    </section>
  );
}
