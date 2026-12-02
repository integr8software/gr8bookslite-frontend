"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useCallback, useState } from "react";
import { useCollectionTypeListPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionTypeListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import type { DrawerState } from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { CollectionTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeDrawer";
import { CollectionTypeHeader } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeHeader";
import { CollectionTypeImportDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeImportDialog";
import { CollectionTypeStatisticCards } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeStatisticCards";
import { CollectionTypeTable } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeTable";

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
    <section className="grid gap-3">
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
      <ModuleImportHistory moduleKey="collection-type" />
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
