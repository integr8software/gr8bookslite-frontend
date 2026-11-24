import { Plus, Truck } from "lucide-react";
import {
  VehicleTypesDescription,
  VehicleTypesParentLabel,
  VehicleTypesTitle,
} from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import type { VehicleTypePermissions } from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function VehicleTypesHeader({ onAdd, permissions }: { onAdd: () => void; permissions: VehicleTypePermissions }) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={VehicleTypesTitle}
      description={VehicleTypesDescription}
      actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start"
      eyebrow={
        <>
          <Truck className="h-3.5 w-3.5" aria-hidden="true" />
          {VehicleTypesParentLabel}
        </>
      }
      actions={
        permissions.canCreate ? (
          <button type="button" onClick={onAdd} data-spotlight-id="maintenance-create-record" className={moduleHeaderActionClassNames.primary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Vehicle Type
          </button>
        ) : null
      }
    />
  );
}
