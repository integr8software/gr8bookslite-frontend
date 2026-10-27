import { ServicesMaintenanceServiceTypeOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/services-maintenance/ServicesMaintenanceConstants";
import type { ServicesMaintenanceFieldsProps } from "@gr8books/frontend/products/books/types/financial-maintenance/services-maintenance/ServicesMaintenanceTypes";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function ServicesMaintenanceFields({ errors, isReadonly, values, onInputChange }: ServicesMaintenanceFieldsProps) {
  return (
    <div className="grid gap-5">
      <FormField label="Type of Service" error={errors.serviceType} required>
        <select
          id="services-maintenance-service-type"
          name="serviceType"
          value={values.serviceType}
          onChange={onInputChange}
          disabled={isReadonly}
        >
          {ServicesMaintenanceServiceTypeOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Service Name" error={errors.serviceName} required>
        <input
          id="services-maintenance-service-name"
          name="serviceName"
          value={values.serviceName}
          onChange={onInputChange}
          readOnly={isReadonly}
          placeholder="Enter service name"
        />
      </FormField>
    </div>
  );
}
