import type { VehicleTypeFieldsProps } from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function VehicleTypesFields({ errors, isReadonly, values, onFieldChange }: VehicleTypeFieldsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <FormField label="Plate No." error={errors.code} required>
        <input
          name="code"
          value={values.code}
          maxLength={50}
          onChange={(event) => onFieldChange("code", event.target.value)}
          readOnly={isReadonly}
          placeholder="e.g. ABC 1234"
        />
      </FormField>

      <FormField label="Type Name" error={errors.name} required>
        <input
          name="name"
          value={values.name}
          maxLength={150}
          onChange={(event) => onFieldChange("name", event.target.value)}
          readOnly={isReadonly}
          placeholder="e.g. Delivery Van"
        />
      </FormField>

      <FormField label="Description" error={errors.description} className="lg:col-span-2">
        <AppLimitedTextarea
          name="description"
          maxLength={500}
          value={values.description}
          onChange={(event) => onFieldChange("description", event.target.value)}
          readOnly={isReadonly}
          showCounter={false}
        />
      </FormField>

      <FormField label="Status" error={errors.status} required>
        <AppSwitch
          falseOption={MaintenanceInactiveStatusSwitchOption}
          trueOption={MaintenanceActiveStatusSwitchOption}
          value={values.status}
          onChange={(status) => onFieldChange("status", status)}
          readOnly={isReadonly}
        />
      </FormField>
    </div>
  );
}
