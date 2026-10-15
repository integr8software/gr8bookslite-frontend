"use client";

import { useCallback, useState } from "react";
import { useCollectionTypeListPage } from "@/app/src/products/accounting/hooks/financial-maintenance/collection-type/useCollectionTypeListPage";
import { useMaintenanceAddDrawerSpotlight } from "@/app/src/products/accounting/hooks/useMaintenanceAddDrawerSpotlight";
import type { DrawerState } from "@/app/src/products/accounting/types/financial-maintenance/collection-type/CollectionTypeTypes";
import { AppDialog } from "@/app/src/shared/ui/dialogs/AppDialog";
import { CollectionTypeDrawer } from "@/app/src/products/accounting/ui/financial-maintenance/collection-type/CollectionTypeDrawer";
import { CollectionTypeHeader } from "@/app/src/products/accounting/ui/financial-maintenance/collection-type/CollectionTypeHeader";
import { CollectionTypeImportDialog } from "@/app/src/products/accounting/ui/financial-maintenance/collection-type/CollectionTypeImportDialog";
import { CollectionTypeStatisticCards } from "@/app/src/products/accounting/ui/financial-maintenance/collection-type/CollectionTypeStatisticCards";
import { CollectionTypeTable } from "@/app/src/products/accounting/ui/financial-maintenance/collection-type/CollectionTypeTable";

export function CollectionTypeListPage() {
  const page = useCollectionTypeListPage();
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
      <CollectionTypeHeader onAdd={openAddDrawer} onImport={() => setIsImportOpen(true)} permissions={page.permissions} />

      <CollectionTypeStatisticCards statistics={page.statistics} isLoading={page.isLoading} />

      <CollectionTypeTable
        collectionTypes={page.collectionTypes}
        filteredCollectionTypes={page.filteredCollectionTypes}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        permissions={page.permissions}
        searchTerm={page.searchTerm}
        statusFilter={page.statusFilter}
        onRefresh={page.refreshCollectionTypes}
        onSearchTermChange={page.setSearchTerm}
        onStatusFilterChange={page.setStatusFilter}
        onEdit={(collectionType) => setDrawerState({ mode: "edit", collectionType })}
        onToggleStatus={page.setPendingStatusCollectionType}
        onView={(collectionType) => setDrawerState({ mode: "view", collectionType })}
      />

      <CollectionTypeDrawer
        key={`${drawerState?.mode ?? "closed"}-${drawerState?.collectionType?.id ?? "new"}-${drawerVersion}`}
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        onClose={closeDrawer}
        collectionType={drawerState?.collectionType}
      />
      {page.permissions.canImport ? (
        <CollectionTypeImportDialog
          existingCollectionTypes={page.collectionTypes}
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          onImportCollectionTypes={page.addCollectionTypes}
        />
      ) : null}
      <AppDialog
        isOpen={Boolean(page.pendingStatusCollectionType)}
        isPending={page.isMutating}
        title={page.pendingStatusCollectionType?.status === "Active" ? "Set collection type inactive?" : "Reactivate collection type?"}
        description={
          page.pendingStatusCollectionType?.status === "Active"
            ? `${page.pendingStatusCollectionType.collectionTypeName} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusCollectionType?.collectionTypeName ?? "This collection type"} will be available for selection again.`
        }
        confirmLabel={page.pendingStatusCollectionType?.status === "Active" ? "Set Inactive" : "Reactivate"}
        tone={page.pendingStatusCollectionType?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusCollectionType(null)}
        onConfirm={page.confirmCollectionTypeStatusChange}
      />
    </section>
  );
}
