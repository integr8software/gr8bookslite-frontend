import type { CanvassFormFieldUpdater, CanvassFormValues } from "@/app/src/products/accounting/types/purchasing/canvass-form/CanvassFormTypes";
import { CanvassFormRequestFields } from "@/app/src/products/accounting/ui/purchasing/canvass-form/form/CanvassFormField";

type CanvassFormDetailsFormProps = {
  isReadonly: boolean;
  values: CanvassFormValues;
  onUpdateField: CanvassFormFieldUpdater<CanvassFormValues>;
};

export function CanvassFormDetailsForm({ isReadonly, onUpdateField, values }: CanvassFormDetailsFormProps) {
  return (
    <CanvassFormRequestFields isReadonly={isReadonly} values={values} onUpdateField={onUpdateField} />
  );
}
