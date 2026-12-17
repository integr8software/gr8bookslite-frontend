"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useCallback, useState } from "react";
import { useDiscountsListPage } from "@gr8books/frontend/products/books/hooks/financial-setup/discounts/useDiscountsListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import type { DiscountsDrawerState } from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { DiscountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/discounts/DiscountsDrawer";
import { DiscountsHeader } from "@gr8books/frontend/products/books/ui/financial-setup/discounts/DiscountsHeader";
import { DiscountsImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/discounts/DiscountsImportDialog";
import { DiscountsStatisticCards } from "@gr8books/frontend/products/books/ui/financial-setup/discounts/DiscountsStatisticCards";
import { DiscountsTable } from "@gr8books/frontend/products/books/ui/financial-setup/discounts/DiscountsTable";

export function DiscountsListPage() {
  const page = useDiscountsListPage();
  const [drawerState, setDrawerState] = useState<DiscountsDrawerState>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerState(null), []);
  useMaintenanceAddDrawerSpotlight(() => {
    if (page.permissions.canCreate) {
      setDrawerState({ mode: "add" });
    }
  }, closeDrawer);
  const hasActiveFilters =
    page.query.trim().length > 0 || page.typeFilter !== "All" || page.discountTypeFilter !== "All" || page.statusFilter !== "Active";

  return (
    <section className="grid gap-3">
      <DiscountsHeader
        onAdd={() => setDrawerState({ mode: "add" })}
        onImport={() => setIsImportOpen(true)}
        permissions={page.permissions}
      />
      <DiscountsStatisticCards statistics={page.statistics} isLoading={page.isLoading} />

      <DiscountsTable
        discountTypeFilter={page.discountTypeFilter}
        filteredDiscounts={page.filteredDiscounts}
        hasActiveFilters={hasActiveFilters}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        permissions={page.permissions}
        query={page.query}
        statusFilter={page.statusFilter}
        tableTypeFilter={page.typeFilter}
        discounts={page.discounts}
        onDiscountTypeFilterChange={page.setDiscountTypeFilter}
        onEditDiscount={(discount) => setDrawerState({ discount, mode: "edit" })}
        onQueryChange={page.setQuery}
        onRefresh={page.refreshDiscounts}
        onStatusFilterChange={page.setStatusFilter}
        onToggleStatus={page.setPendingStatusDiscount}
        onTypeFilterChange={page.setTypeFilter}
        onViewDiscount={(discount) => setDrawerState({ discount, mode: "view" })}
      />
      <DiscountsDrawer
        discount={drawerState?.discount}
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        onClose={closeDrawer}
      />
      <ModuleImportHistory moduleKey="discount-maintenance" />
      {page.permissions.canImport ? (
        <DiscountsImportDialog
          existingDiscounts={page.discounts}
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          onImportDiscounts={page.addDiscounts}
        />
      ) : null}
      <AppDialog
        isOpen={Boolean(page.pendingStatusDiscount)}
        isPending={page.isMutating}
        title={page.pendingStatusDiscount?.status === "Active" ? "Deactivate discount?" : "Activate discount?"}
        description={
          page.pendingStatusDiscount?.status === "Active"
            ? `${page.pendingStatusDiscount.name} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusDiscount?.name ?? "This discount"} will be available for normal selection again.`
        }
        confirmLabel={page.pendingStatusDiscount?.status === "Active" ? "Deactivate" : "Activate"}
        tone={page.pendingStatusDiscount?.status === "Active" ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusDiscount(null)}
        onConfirm={page.confirmDiscountStatusChange}
      />
    </section>
  );
}
