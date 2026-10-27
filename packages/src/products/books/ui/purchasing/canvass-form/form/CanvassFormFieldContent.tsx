import type { CanvassFormFieldUpdater, CanvassFormValues } from "@gr8books/frontend/products/books/types/purchasing/canvass-form/CanvassFormTypes";
import { CanvassFormRequestFields } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/form/CanvassFormField";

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
