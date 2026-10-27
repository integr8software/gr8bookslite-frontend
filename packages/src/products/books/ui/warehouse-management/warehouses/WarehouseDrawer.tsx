"use client";

import { WarehouseFormPageCopy } from "@gr8books/frontend/products/books/constants/warehouse-management/warehouses/WarehouseConstants";
import { useWarehouseFormPage } from "@gr8books/frontend/products/books/hooks/warehouse-management/warehouses/useWarehouseFormPage";
import type { WarehouseActionMode, WarehouseRecord } from "@gr8books/frontend/products/books/types/warehouse-management/warehouses/WarehouseTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { WarehouseFields } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouses/WarehouseFields";

const formId = "warehouse-drawer-form";

export function WarehouseDrawer({
  isOpen,
  mode,
  onClose,
  warehouse,
}: {
  isOpen: boolean;
  mode: WarehouseActionMode;
  onClose: () => void;
  warehouse?: WarehouseRecord;
}) {
  return <WarehouseDrawerPanel key={`${mode}-${warehouse?.id ?? "new"}`} isOpen={isOpen} mode={mode} onClose={onClose} warehouse={warehouse} />;
}

function WarehouseDrawerPanel({
  isOpen,
  mode,
  onClose,
  warehouse,
}: {
  isOpen: boolean;
  mode: WarehouseActionMode;
  onClose: () => void;
  warehouse?: WarehouseRecord;
}) {
  const page = useWarehouseFormPage({
    existingWarehouse: warehouse,
    mode,
    onSaved: onClose,
  });
  const copy = WarehouseFormPageCopy[mode];

  return (
    <ModuleDrawer
      description={copy.description}
      eyebrow="Inventory maintenance"
      formId={formId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isMutating}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onClose={onClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      title={copy.title}
    >
      <form id={formId} onSubmit={page.handleSubmit} className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
        <WarehouseFields
          branchOptions={page.branchOptions}
          errors={page.errors}
          isWarehouseCodeReadonly={page.isWarehouseCodeReadonly}
          values={page.values}
          onAvailabilityModeChange={page.updateAvailabilityMode}
          onInputChange={page.handleInputChange}
          onSetBranchSelection={page.setBranchSelection}
		  onStatusChange={page.handleStatusChange}
          onToggleBranch={page.toggleBranch}
        />
      </form>
    </ModuleDrawer>
  );
}
