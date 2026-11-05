import { FormField, type FormFieldProps } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function PayrollCompactFormField({ children, className, labelClassName, ...props }: FormFieldProps) {
  return (
    <FormField
      {...props}
      className={className}
      labelClassName={labelClassName}
    >
      {children}
    </FormField>
  );
}
