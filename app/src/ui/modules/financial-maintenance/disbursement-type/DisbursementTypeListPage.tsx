"use client";

import { useCallback, useState } from "react";
import { useDisbursementTypeListPage } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementTypeListPage";
import { useMaintenanceAddDrawerSpotlight } from "@/app/src/hooks/modules/useMaintenanceAddDrawerSpotlight";
import type { DrawerState } from "@/app/src/types/modules/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { DisbursementTypeDrawer } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { DisbursementTypeHeader } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeHeader";
import { DisbursementTypeImportDialog } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeImportDialog";
import { DisbursementTypeStatisticCards } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeStatisticCards";
import { DisbursementTypeTable } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeTable";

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
    <section className="grid gap-5">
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
        typeFilter={page.typeFilter}
        onRefresh={page.refreshDisbursementTypes}
        onSearchTermChange={page.setSearchTerm}
        onStatusFilterChange={page.setStatusFilter}
        onTypeFilterChange={page.setTypeFilter}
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
        title={page.pendingStatusDisbursementType?.status === "Active" ? "Set disbursement type inactive?" : "Reactivate disbursement type?"}
        description={
          page.pendingStatusDisbursementType?.status === "Active"
            ? `${page.pendingStatusDisbursementType.disbursementTypeName} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusDisbursementType?.disbursementTypeName ?? "This disbursement type"} will be available for selection again.`
        }
        confirmLabel={page.pendingStatusDisbursementType?.status === "Active" ? "Set Inactive" : "Reactivate"}
        tone={page.pendingStatusDisbursementType?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusDisbursementType(null)}
        onConfirm={page.confirmDisbursementTypeStatusChange}
      />
    </section>
  );
}
