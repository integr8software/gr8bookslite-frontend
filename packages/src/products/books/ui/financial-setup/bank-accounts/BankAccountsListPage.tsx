"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useCallback, useState } from "react";
import { useBankAccountsListPage } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccountsListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import type { BankAccountsDrawerState } from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { BankAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsDrawer";
import { BankCheckTemplateDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankCheckTemplateDrawer";
import { BankAccountsHeader } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsHeader";
import { BankAccountsImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsImportDialog";
import { BankAccountsStatisticCards } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsStatisticCards";
import { BankAccountsTable } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsTable";

export function BankAccountsListPage() {
  const page = useBankAccountsListPage();
  const [drawerState, setDrawerState] = useState<BankAccountsDrawerState>(null);
  const [drawerVersion, setDrawerVersion] = useState(0);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [templateBank, setTemplateBank] = useState<NonNullable<BankAccountsDrawerState>["bank"]>();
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
  const hasActiveFilters = page.query.trim().length > 0 || page.statusFilter !== "";

  return (
    <section className="grid gap-3">
      <BankAccountsHeader onAdd={openAddDrawer} onImport={() => setIsImportOpen(true)} permissions={page.permissions} />
      <BankAccountsStatisticCards banks={page.banks} isLoading={page.isLoading} />

      <BankAccountsTable
        banks={page.banks}
        filteredBanks={page.filteredBanks}
        hasActiveFilters={hasActiveFilters}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        permissions={page.permissions}
        query={page.query}
        statusFilter={page.statusFilter}
        onEditBank={(bank) => setDrawerState({ mode: "edit", bank })}
        onManageCheckTemplates={setTemplateBank}
        onQueryChange={page.setQuery}
        onRefresh={page.refreshBanks}
        onStatusFilterChange={page.setStatusFilter}
        onToggleStatus={page.setPendingStatusBank}
        onViewBank={(bank) => setDrawerState({ mode: "view", bank })}
      />
      <BankAccountsDrawer
        key={`${drawerState?.mode ?? "closed"}-${drawerState?.bank?.id ?? "new"}-${drawerVersion}`}
        bank={drawerState?.bank}
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        onClose={closeDrawer}
      />
      <BankCheckTemplateDrawer
        key={templateBank?.id ?? "closed"}
        bank={templateBank}
        isOpen={Boolean(templateBank)}
        onClose={() => setTemplateBank(undefined)}
      />
      <ModuleImportHistory moduleKey="bank-masterfile" />
      {page.permissions.canImport ? (
        <BankAccountsImportDialog
          existingBanks={page.banks}
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          onImportBanks={page.addBanks}
        />
      ) : null}
      <AppDialog
        isOpen={Boolean(page.pendingStatusBank)}
        isPending={page.isMutating}
        title={page.pendingStatusBank?.status === "Active" ? "Deactivate bank account?" : "Activate bank account?"}
        description={
          page.pendingStatusBank?.status === "Active"
            ? `${page.pendingStatusBank.bankName} will remain in history, but will no longer be active for new transactions.`
            : `${page.pendingStatusBank?.bankName ?? "This bank"} will be available for transactions again.`
        }
        confirmLabel={page.pendingStatusBank?.status === "Active" ? "Deactivate" : "Activate"}
        tone={page.pendingStatusBank?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusBank(null)}
        onConfirm={page.confirmBankStatusChange}
      />
    </section>
  );
}
