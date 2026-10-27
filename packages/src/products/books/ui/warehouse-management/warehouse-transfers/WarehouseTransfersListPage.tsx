"use client";

import Link from "next/link";
import { MoveRight, Plus } from "lucide-react";
import {
  WarehouseTransfersActionLabel,
  WarehouseTransfersDescription,
  WarehouseTransfersHref,
  WarehouseTransfersTitle,
} from "@gr8books/frontend/products/books/constants/warehouse-management/warehouse-transfers/WarehouseTransferConstants";
import { useWarehouseTransfersListPage } from "@gr8books/frontend/products/books/hooks/warehouse-management/warehouse-transfers/useWarehouseTransfersListPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { WarehouseTransferTable } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-transfers/WarehouseTransferTable";
import { WarehouseTransfersScopeSwitcher } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-transfers/WarehouseTransfersScopeSwitcher";

export function WarehouseTransfersListPage() {
  const page = useWarehouseTransfersListPage();
  const hasActiveFilters =
    page.query.trim().length > 0 || page.statusFilter !== "All" || page.warehouseFilter !== "All";

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={WarehouseTransfersTitle}
        description={WarehouseTransfersDescription}
        eyebrow={
          <>
            <MoveRight className="h-3.5 w-3.5" aria-hidden="true" />
            Warehouse management
          </>
        }
        actions={
          <Link
            href={`${WarehouseTransfersHref}/add`}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {WarehouseTransfersActionLabel}
          </Link>
        }
      />
      <WarehouseTransfersScopeSwitcher
        value={page.warehouseFilter}
        warehouses={page.warehouses}
        onChange={page.setWarehouseFilter}
      />
      <WarehouseTransferTable page={page} hasActiveFilters={hasActiveFilters} />
      <AppDialog
        isOpen={Boolean(page.pendingDelete)}
        isPending={page.isMutating}
        title="Remove warehouse transfer?"
        description="This will remove the selected transfer from the current data set."
        confirmLabel="Remove"
        tone="danger"
        onCancel={() => page.setPendingDelete(null)}
        onConfirm={page.confirmDelete}
      />
    </section>
  );
}
