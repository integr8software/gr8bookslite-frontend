"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useCallback, useState } from "react";
import { usePaymentTermsAssistantActions } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/usePaymentTermsAssistantActions";
import { usePaymentTermsListPage } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/usePaymentTermsListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import type { PaymentTermsDrawerState } from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { PaymentTermsHeader } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsHeader";
import { PaymentTermsImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsImportDialog";
import { PaymentTermsStatisticCards } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsStatisticCards";
import { PaymentTermsTable } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsTable";
import { PaymentTermsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsDrawer";

export function PaymentTermsListPage() {
  const page = usePaymentTermsListPage();
  const [drawerState, setDrawerState] = useState<PaymentTermsDrawerState>(null);
  const [drawerVersion, setDrawerVersion] = useState(0);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerState(null), []);
  const openAddDrawer = useCallback(() => {
    setDrawerVersion((version) => version + 1);
    setDrawerState({ mode: "add" });
  }, []);
  const openDrawer = useCallback((state: PaymentTermsDrawerState) => setDrawerState(state), []);
  useMaintenanceAddDrawerSpotlight(() => {
    if (page.permissions.canCreate) {
      openAddDrawer();
    }
  }, closeDrawer);
  usePaymentTermsAssistantActions({
    closeDrawer,
    openDrawer,
    page,
  });
  const hasActiveFilters =
    page.query.trim().length > 0 ||
    page.datemodeFilter !== "All" ||
    page.typeFilter !== "All" ||
    page.statusFilter !== "Active";

  return (
    <section className="grid gap-3">
      <PaymentTermsHeader onAdd={openAddDrawer} onImport={() => setIsImportOpen(true)} permissions={page.permissions} />
      <PaymentTermsStatisticCards statistics={page.statistics} isLoading={page.isLoading} />

      <PaymentTermsTable
        datemodeFilter={page.datemodeFilter}
        typeFilter={page.typeFilter}
        filteredTerms={page.filteredTerms}
        hasActiveFilters={hasActiveFilters}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        query={page.query}
        statusFilter={page.statusFilter}
        terms={page.terms}
        permissions={page.permissions}
        onDatemodeFilterChange={page.setDatemodeFilter}
        onTypeFilterChange={page.setTypeFilter}
        onEditTerm={(term) => setDrawerState({ mode: "edit", term })}
        onQueryChange={page.setQuery}
        onRefresh={page.refreshTerms}
        onStatusFilterChange={page.setStatusFilter}
        onToggleStatus={page.setPendingStatusTerm}
        onViewTerm={(term) => setDrawerState({ mode: "view", term })}
      />
      <PaymentTermsDrawer
        key={`${drawerState?.mode ?? "closed"}-${drawerState?.term?.id ?? "new"}-${drawerVersion}`}
        initialValues={drawerState?.initialValues}
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        onClose={closeDrawer}
        term={drawerState?.term}
      />
      <ModuleImportHistory moduleKey="terms-maintenance" />
      {page.permissions.canImport ? (
        <PaymentTermsImportDialog
          existingTerms={page.terms}
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          onImportTerms={page.addTerms}
        />
      ) : null}
      <AppDialog
        isOpen={Boolean(page.pendingStatusTerm)}
        isPending={page.isMutating}
        title={page.pendingStatusTerm?.status === "Active" ? "Deactivate term?" : "Activate term?"}
        description={
          page.pendingStatusTerm?.status === "Active"
            ? `${page.pendingStatusTerm.name} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusTerm?.name ?? "This term"} will be available for normal selection again.`
        }
        confirmLabel={page.pendingStatusTerm?.status === "Active" ? "Deactivate" : "Activate"}
        tone={page.pendingStatusTerm?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusTerm(null)}
        onConfirm={page.confirmTermStatusChange}
      />
    </section>
  );
}
