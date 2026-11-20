"use client";

import {
  VehicleTypesActionCopy,
  VehicleTypesDrawerFormId,
  VehicleTypesTitle,
} from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import { useVehicleTypesFormPage } from "@gr8books/frontend/products/books/hooks/delivery-vehicle-management/vehicle-types/useVehicleTypesFormPage";
import type { VehicleTypeDrawerProps } from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { VehicleTypesFields } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/vehicle-types/VehicleTypesFields";

export function VehicleTypesDrawer(props: VehicleTypeDrawerProps) {
  return <VehicleTypesDrawerPanel key={`${props.mode}-${props.vehicleType?.id ?? "new"}-${props.isOpen}`} {...props} />;
}

function VehicleTypesDrawerPanel({ isOpen, mode, vehicleType, onClose, onSaved }: VehicleTypeDrawerProps) {
  const page = useVehicleTypesFormPage({
    existingVehicleType: vehicleType,
    isOpen,
    mode,
    onSaved: (saved) => {
      onSaved?.(saved);
      onClose();
    },
  });
  const copy = VehicleTypesActionCopy[mode];

  return (
    <ModuleDrawer
      className="books-compact-drawer"
      description={copy.description}
      eyebrow={VehicleTypesTitle}
      formId={VehicleTypesDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isSubmitting}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onCancel={onClose}
      onClose={onClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      submitLabel={mode === "edit" ? "Update Vehicle Type" : "Save Vehicle Type"}
      title={copy.title}
    >
      <form id={VehicleTypesDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
        <VehicleTypesFields errors={page.errors} isReadonly={page.isReadonly} values={page.values} onFieldChange={page.handleFieldChange} />
      </form>
    </ModuleDrawer>
  );
}
