import { ServicesServiceTypeOptions } from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import type { ServicesFieldsProps } from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function ServicesFields({ errors, isReadonly, values, onInputChange }: ServicesFieldsProps) {
  return (
    <div className="grid gap-5">
      <FormField label="Type of Service" error={errors.serviceType} required>
        <select
          id="services-service-type"
          name="serviceType"
          value={values.serviceType}
          onChange={onInputChange}
          disabled={isReadonly}
        >
          {ServicesServiceTypeOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Service Name" error={errors.serviceName} required>
        <input
          id="services-service-name"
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
