"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useCallback, useState } from "react";
import { useServicesListPage } from "@gr8books/frontend/products/books/hooks/financial-setup/services/useServicesListPage";
import type { ServicesDrawerState } from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ServicesDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesDrawer";
import { ServicesHeader } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesHeader";
import { ServicesImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesImportDialog";
import { ServicesStatisticCards } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesStatisticCards";
import { ServicesTable } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesTable";

export function ServicesListPage() {
  const page = useServicesListPage();
  const [drawerState, setDrawerState] = useState<ServicesDrawerState>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [drawerVersion, setDrawerVersion] = useState(0);
  const closeDrawer = useCallback(() => setDrawerState(null), []);
  const openAddDrawer = useCallback(() => {
    setDrawerVersion((version) => version + 1);
    setDrawerState({ mode: "add" });
  }, []);
  const hasActiveFilters = page.query.trim().length > 0 || page.statusFilter !== "";

  return (
    <section className="grid gap-3">
      <ServicesHeader onAdd={openAddDrawer} onImport={() => setIsImportOpen(true)} permissions={page.permissions} />
      <ServicesStatisticCards isLoading={page.isLoading} statistics={page.statistics} />
      <ServicesTable
        filteredServices={page.filteredServices}
        hasActiveFilters={hasActiveFilters}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        permissions={page.permissions}
        query={page.query}
        services={page.services}
        statusFilter={page.statusFilter}
        onEditService={(service) => setDrawerState({ mode: "edit", service })}
        onQueryChange={page.setQuery}
        onRefresh={page.refreshServices}
        onStatusFilterChange={page.setStatusFilter}
        onToggleStatus={page.setPendingStatusService}
        onViewService={(service) => setDrawerState({ mode: "view", service })}
      />
      <ServicesDrawer
        key={`${drawerState?.mode ?? "closed"}-${drawerState?.service?.id ?? "new"}-${drawerVersion}`}
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        onClose={closeDrawer}
        service={drawerState?.service}
      />
      <ModuleImportHistory moduleKey="services-maintenance" />
      {page.permissions.canImport ? (
        <ServicesImportDialog
          existingServices={page.services}
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          onImportServices={page.addServices}
        />
      ) : null}
      <AppDialog
        isOpen={Boolean(page.pendingStatusService)}
        isPending={page.isMutating}
        title={page.pendingStatusService?.status === "Active" ? "Deactivate service?" : "Activate service?"}
        description={
          page.pendingStatusService?.status === "Active"
            ? `${page.pendingStatusService.serviceName} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusService?.serviceName ?? "This service"} will be available for selection again.`
        }
        confirmLabel={page.pendingStatusService?.status === "Active" ? "Deactivate" : "Activate"}
        tone={page.pendingStatusService?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusService(null)}
        onConfirm={page.confirmServiceStatusChange}
      />
    </section>
  );
}
