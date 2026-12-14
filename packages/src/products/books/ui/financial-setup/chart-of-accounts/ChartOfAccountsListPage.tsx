"use client";

import { useMemo, useState } from "react";
import type { ChartAccount } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { ChartOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsDrawer";
import { ChartOfAccountsFilters } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsFilters";
import { ChartOfAccountsHeader } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsHeader";
import { ChartOfAccountsStatisticCards } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsStatisticCards";
import { ChartOfAccountsTable } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsTable";
import { ChartOfAccountsSpotlightTutorial } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsSpotlightTutorial";
import { useChartOfAccounts } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccounts";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function ChartOfAccountsListPage() {
  const coa = useChartOfAccounts();
  const accountOptions = useMemo(() => coa.flatAccounts.map((item) => item.account), [coa.flatAccounts]);
  const canDragRows = coa.structureFilter !== "Without Submodules" && !coa.searchQuery.trim();
  const [pendingStatusAccount, setPendingStatusAccount] = useState<ChartAccount | null>(null);
  const [pendingDeleteAccount, setPendingDeleteAccount] = useState<ChartAccount | null>(null);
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
      <ChartOfAccountsSpotlightTutorial />
      <ChartOfAccountsHeader canCreate={coa.permissions.canCreate} onAddAccount={() => coa.openAddDrawer()} />

      <ChartOfAccountsStatisticCards flatAccounts={coa.flatAccounts} isLoading={coa.isLoading} />

      <ChartOfAccountsTable
        accounts={accountOptions}
        expandedIds={coa.expandedIds}
        isLoading={coa.isLoading}
        isRefreshing={coa.isRefreshing}
        lastSyncedAt={coa.lastSyncedAt}
        permissions={coa.permissions}
        table={coa.table}
        toolbar={
          <ChartOfAccountsFilters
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
        onDelete={setPendingDeleteAccount}
        onToggleExpanded={coa.toggleExpanded}
        onView={coa.openViewDrawer}
      />

      <ChartOfAccountsDrawer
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
        description={pendingStatusAccount ? getStatusChangeDescription(pendingStatusAccount) : ""}
        confirmLabel={pendingStatusAccount?.status === "Active" ? "Deactivate" : "Activate"}
        tone={pendingStatusAccount?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => setPendingStatusAccount(null)}
        onConfirm={handleConfirmStatusChange}
      />
      <AppDialog
        isOpen={Boolean(pendingDeleteAccount)}
        isPending={coa.isMutating}
        title="Delete chart account?"
        description={
          pendingDeleteAccount
            ? `${pendingDeleteAccount.accountName} (${pendingDeleteAccount.accountNumber}) will be removed from the chart. Only an account with no child accounts, transactions or links can be deleted; otherwise deactivate it.`
            : ""
        }
        confirmLabel="Delete"
        tone="danger"
        onCancel={() => setPendingDeleteAccount(null)}
        onConfirm={() => {
          if (pendingDeleteAccount) coa.deleteAccount(pendingDeleteAccount.id);
          setPendingDeleteAccount(null);
        }}
      />
    </section>
  );
}

function getStatusChangeDescription(account: ChartAccount) {
  if (account.status === "Active") {
    const childCount = countDescendants(account, (child) => child.status === "Active");
    const childWarning = childCount ? ` Its ${childCount} child account${childCount === 1 ? "" : "s"} will also be deactivated.` : "";

    return `${account.accountName} (${account.accountNumber}) will be inactive while keeping accounting history intact.${childWarning}`;
  }

  const childNote = countDescendants(account, () => true) ? " Inactive child accounts stay inactive until you activate them." : "";

  return `${account.accountName} will be available for normal selection again.${childNote}`;
}

function countDescendants(account: ChartAccount, isCounted: (child: ChartAccount) => boolean): number {
  return (account.children ?? []).reduce((total, child) => total + (isCounted(child) ? 1 : 0) + countDescendants(child, isCounted), 0);
}
