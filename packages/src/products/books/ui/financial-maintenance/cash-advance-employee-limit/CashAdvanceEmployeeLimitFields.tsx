import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";

export function CashAdvanceEmployeeLimitFields({
  employee,
  value,
  isReadonly,
  onChange,
}: {
  employee: EmployeeCashAdvanceLimit;
  value: string;
  isReadonly: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
      <FormField label="Employee Code">
        <input value={employee.code} readOnly />
      </FormField>
      <FormField label="Employee Name">
        <input value={employee.name} readOnly />
      </FormField>
      <FormField label="Cash Advance Limit" className="sm:col-span-2">
        <MoneyNumberField
          aria-label={`${employee.name} Cash Advance limit`}
          value={value}
          showZero={value.trim() !== ""}
          placeholder="No limit set"
          disabled={isReadonly}
          onValueChange={onChange}
        />
      </FormField>
      <p className="text-sm text-darknavy/60 sm:col-span-2">
        Leave the limit blank to use the configured fallback policy. Zero blocks new Cash Advances when the employee limit source applies.
      </p>
    </div>
  );
}
