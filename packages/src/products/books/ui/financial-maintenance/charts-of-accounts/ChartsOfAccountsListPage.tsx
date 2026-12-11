"use client";

import { useMemo, useState } from "react";
import type { ChartAccount } from "@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";
import { ChartsOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsDrawer";
import { ChartsOfAccountsFilters } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsFilters";
import { ChartsOfAccountsHeader } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsHeader";
import { ChartsOfAccountsImportDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsImportDialog";
import { ChartsOfAccountsStatisticCards } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsStatisticCards";
import { ChartsOfAccountsTable } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsTable";
import { ChartsOfAccountsSpotlightTutorial } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsSpotlightTutorial";
import { useChartsOfAccounts } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartsOfAccounts";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function ChartsOfAccountsListPage() {
  const coa = useChartsOfAccounts();
  const accountOptions = useMemo(() => coa.flatAccounts.map((item) => item.account), [coa.flatAccounts]);
  const canDragRows = coa.structureFilter !== "Without Submodules" && !coa.searchQuery.trim();
  const [pendingStatusAccount, setPendingStatusAccount] = useState<ChartAccount | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  useMaintenanceAddDrawerSpotlight(coa.openAddDrawer, coa.closeDrawer);

  function handleConfirmStatusChange() {
    if (!pendingStatusAccount) {
      return;
    }

    coa.updateAccountStatus(pendingStatusAccount);
    setPendingStatusAccount(null);
  }

  return (
    <section className="grid gap-3">
      <ChartsOfAccountsSpotlightTutorial />
      <ChartsOfAccountsHeader canCreate={coa.permissions.canCreate} onAddAccount={() => coa.openAddDrawer()} onImport={() => setIsImportOpen(true)} />
      {isImportOpen && <ChartsOfAccountsImportDialog isOpen onClose={() => setIsImportOpen(false)} accounts={accountOptions} />}

      <ChartsOfAccountsStatisticCards flatAccounts={coa.flatAccounts} isLoading={coa.isLoading} />

      <ChartsOfAccountsTable
        accounts={accountOptions}
        expandedIds={coa.expandedIds}
        isLoading={coa.isLoading}
        isRefreshing={coa.isRefreshing}
        lastSyncedAt={coa.lastSyncedAt}
        permissions={coa.permissions}
        table={coa.table}
        toolbar={
          <ChartsOfAccountsFilters
            accountTypeFilter={coa.accountTypeFilter}
            activeTab={coa.activeTab}
            exportAllRows={coa.flatAccounts}
            exportFilteredRows={coa.visibleAccounts}
            isRefreshing={coa.isRefreshing}
            permissions={coa.permissions}
            searchQuery={coa.searchQuery}
            statusFilter={coa.statusFilter}
            structureFilter={coa.structureFilter}
            table={coa.table}
            onAccountTypeChange={coa.setAccountTypeFilter}
            onRefresh={coa.refreshAccounts}
            onSearchChange={coa.setSearchQuery}
            onStatusChange={coa.setStatusFilter}
            onStructureChange={coa.setStructureFilter}
            onTabChange={coa.setActiveTab}
          />
        }
        canDragRows={canDragRows}
        showHierarchyGuides={coa.structureFilter !== "Without Submodules"}
        showParentColumn={false}
        onAddChild={coa.openAddDrawer}
        onEdit={coa.openEditDrawer}
        onReorderAccount={coa.reorderAccount}
        onStatusChange={setPendingStatusAccount}
        onToggleExpanded={coa.toggleExpanded}
        onView={coa.openViewDrawer}
      />

      <ChartsOfAccountsDrawer
        account={coa.drawerAccount}
        accounts={accountOptions}
        isOpen={coa.isDrawerOpen}
        isSaving={coa.isMutating}
        mode={coa.drawerMode}
        parentAccount={coa.drawerParentAccount}
        saveResetToken={coa.saveResetToken}
        onClose={coa.closeDrawer}
        onSave={coa.saveAccount}
      />
      <AppDialog
        isOpen={Boolean(pendingStatusAccount)}
        isPending={coa.isMutating}
        title={pendingStatusAccount?.status === "Active" ? "Deactivate chart account?" : "Activate chart account?"}
        description={
          pendingStatusAccount?.status === "Active"
            ? `${pendingStatusAccount.accountName} (${pendingStatusAccount.accountNumber}) will be inactive while keeping accounting history intact.`
            : `${pendingStatusAccount?.accountName ?? "This account"} will be available for normal selection again.`
        }
        confirmLabel={pendingStatusAccount?.status === "Active" ? "Deactivate" : "Activate"}
        tone={pendingStatusAccount?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => setPendingStatusAccount(null)}
        onConfirm={handleConfirmStatusChange}
      />
    </section>
  );
}
