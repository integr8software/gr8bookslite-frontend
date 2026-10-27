import type {
  DisbursementTypeFormErrors,
  DisbursementTypeFormValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypes";

export function validateDisbursementTypeForm(values: DisbursementTypeFormValues): DisbursementTypeFormErrors {
  const errors: DisbursementTypeFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.type) {
    errors.type = "Type is required.";
  }

  if (!values.status) {
    errors.status = "Status is required.";
  }

  return errors;
}
