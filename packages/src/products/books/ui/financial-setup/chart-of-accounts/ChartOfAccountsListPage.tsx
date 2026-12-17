"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { ChartAccount } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { ChartOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsDrawer";
import { ChartOfAccountsFilters } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsFilters";
import { ChartOfAccountsHeader } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsHeader";
import { ChartsOfAccountsImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartsOfAccountsImportDialog";
import { ChartOfAccountsStatisticCards } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsStatisticCards";
import { ChartOfAccountsTable } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsTable";
import { ChartOfAccountsSpotlightTutorial } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsSpotlightTutorial";
import { useChartOfAccounts } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccounts";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

export function ChartOfAccountsListPage() {
  const coa = useChartOfAccounts();
  const accessToken = useAppStore((state) => state.accessToken);
  const companyId = useAuthProfileQuery({ accessToken }).data?.activeCompanyId ?? null;
  const accountOptions = useMemo(() => coa.flatAccounts.map((item) => item.account), [coa.flatAccounts]);
  const canDragRows = coa.structureFilter !== "Without Submodules" && !coa.searchQuery.trim();
  const [pendingStatusAccount, setPendingStatusAccount] = useState<ChartAccount | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const queryClient = useQueryClient();
  const backupQuery = useQuery({
    queryKey: ['chart-of-accounts-replacement', companyId],
    queryFn: async () => (await ApiClient.get<{ backup: { id: string; createdAt: string } | null }>('/api/v1/financial-setup/chart-of-accounts/import/replacements/latest')).data.backup,
    enabled: coa.permissions.canUpdate && companyId !== null,
  });
  useMaintenanceAddDrawerSpotlight(coa.openAddDrawer, coa.closeDrawer);

  function handleConfirmStatusChange() {
    if (!pendingStatusAccount) {
      return;
    }

    coa.updateAccountStatus(pendingStatusAccount);
    setPendingStatusAccount(null);
  }

  async function restorePreviousChart() {
    if (!backupQuery.data || isRestoring) return;
    setIsRestoring(true);
    try {
      await ApiClient.post(`/api/v1/financial-setup/chart-of-accounts/import/replacements/${backupQuery.data.id}/restore`, {}, { timeout: 180000 });
      await queryClient.invalidateQueries({ queryKey: ['maintenance', 'financial-management', 'chart-of-accounts'] });
      await queryClient.invalidateQueries({ queryKey: ['chart-of-accounts-replacement'] });
      toast.success('Previous chart and linked setup records restored.');
      setIsRestoreOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not restore the previous chart.'));
    } finally {
      setIsRestoring(false);
    }
  }

  return (
    <section className="grid gap-3">
      <ChartOfAccountsSpotlightTutorial />
      <ChartOfAccountsHeader canCreate={coa.permissions.canCreate} canImport={coa.permissions.canCreate && coa.permissions.canUpdate} canRestore={coa.permissions.canUpdate && Boolean(backupQuery.data)} onAddAccount={() => coa.openAddDrawer()} onImport={() => setIsImportOpen(true)} onRestore={() => setIsRestoreOpen(true)} />
      {isImportOpen && <ChartsOfAccountsImportDialog isOpen onClose={() => setIsImportOpen(false)} />}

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
        isOpen={isRestoreOpen}
        isPending={isRestoring}
        title="Restore previous Chart of Accounts?"
        description="This restores the chart and linked setup records saved before the latest import. Restore is blocked if new accounts or linked records were added afterward."
        confirmLabel="Restore chart"
        tone="deactivate"
        onCancel={() => setIsRestoreOpen(false)}
        onConfirm={() => void restorePreviousChart()}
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
