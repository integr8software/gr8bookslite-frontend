"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useCallback, useState } from "react";
import { useDisbursementTypeListPage } from "@gr8books/frontend/products/books/hooks/financial-setup/disbursement-types/useDisbursementTypeListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import type { DrawerState } from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeDrawer";
import { DisbursementTypeHeader } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeHeader";
import { DisbursementTypeImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeImportDialog";
import { DisbursementTypeStatisticCards } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeStatisticCards";
import { DisbursementTypeTable } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeTable";

export function DisbursementTypeListPage() {
  const page = useDisbursementTypeListPage();
  const [drawerState, setDrawerState] = useState<DrawerState>(null);
  const [drawerVersion, setDrawerVersion] = useState(0);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerState(null), []);
  const openAddDrawer = useCallback(() => {
    setDrawerVersion((version) => version + 1);
    setDrawerState({ mode: "add" });
  }, []);

  useMaintenanceAddDrawerSpotlight(() => {
    if (page.permissions.canCreate) {
      openAddDrawer();
    }
  }, closeDrawer);

  return (
    <section className="grid gap-3">
      <DisbursementTypeHeader onAdd={openAddDrawer} onImport={() => setIsImportOpen(true)} permissions={page.permissions} />

      <DisbursementTypeStatisticCards statistics={page.statistics} isLoading={page.isLoading} />

      <DisbursementTypeTable
        disbursementTypes={page.disbursementTypes}
        filteredDisbursementTypes={page.filteredDisbursementTypes}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        permissions={page.permissions}
        searchTerm={page.searchTerm}
        statusFilter={page.statusFilter}
        onRefresh={page.refreshDisbursementTypes}
        onSearchTermChange={page.setSearchTerm}
        onStatusFilterChange={page.setStatusFilter}
        onEdit={(disbursementType) => setDrawerState({ mode: "edit", disbursementType })}
        onToggleStatus={page.setPendingStatusDisbursementType}
        onView={(disbursementType) => setDrawerState({ mode: "view", disbursementType })}
      />

      <DisbursementTypeDrawer
        key={`${drawerState?.mode ?? "closed"}-${drawerState?.disbursementType?.id ?? "new"}-${drawerVersion}`}
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        onClose={closeDrawer}
        disbursementType={drawerState?.disbursementType}
      />
      <ModuleImportHistory moduleKey="disbursement-type" />
      {page.permissions.canImport ? (
        <DisbursementTypeImportDialog
          existingDisbursementTypes={page.disbursementTypes}
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          onImportDisbursementTypes={page.addDisbursementTypes}
        />
      ) : null}
      <AppDialog
        isOpen={Boolean(page.pendingStatusDisbursementType)}
        isPending={page.isMutating}
        title={page.pendingStatusDisbursementType?.status === "Active" ? "Deactivate disbursement type?" : "Activate disbursement type?"}
        description={
          page.pendingStatusDisbursementType?.status === "Active"
            ? `${page.pendingStatusDisbursementType.disbursementTypeName} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusDisbursementType?.disbursementTypeName ?? "This disbursement type"} will be available for selection again.`
        }
        confirmLabel={page.pendingStatusDisbursementType?.status === "Active" ? "Deactivate" : "Activate"}
        tone={page.pendingStatusDisbursementType?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusDisbursementType(null)}
        onConfirm={page.confirmDisbursementTypeStatusChange}
      />
    </section>
  );
}
