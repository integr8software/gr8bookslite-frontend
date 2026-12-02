"use client";

import { useCallback, useState } from "react";
import {
  createNextPaymentTypeFormValues,
  createPaymentTypeFromForm,
  PaymentTypeOptions,
} from "@gr8books/frontend/products/books/data/financial-maintenance/payment-type/PaymentTypeData";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import type {
  PaymentTypeClassification,
  PaymentTypeFormValues,
  PaymentTypeRecord,
} from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import { validatePaymentTypeForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/payment-type/PaymentTypeValidation";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import { QuickAddDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/QuickAddDialog";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const fieldClassName =
  "h-11 rounded-md border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-darknavy/5";

/** Small "Add Payment Type" dialog for creating a payment type from a dropdown without leaving the current form. */
export function PaymentTypeQuickAddDialog({
  isOpen,
  onClose,
  onSaved,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (paymentType: PaymentTypeRecord) => void;
}) {
  const { addPaymentType, paymentTypes } = usePaymentTypeStore();
  const [values, setValues] = useState<PaymentTypeFormValues>(() => createNextPaymentTypeFormValues([]));
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function update<Key extends keyof PaymentTypeFormValues>(key: Key, value: PaymentTypeFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  }

  const handleSave = useCallback(async () => {
    // Place the new type after existing ones, as the full Payment Type drawer does.
    const nextValues = { ...values, sortOrder: createNextPaymentTypeFormValues(paymentTypes).sortOrder };
    const errors = validatePaymentTypeForm(nextValues);
    const firstError = errors.paymentType ?? errors.type ?? errors.description ?? errors.sortOrder ?? errors.status;
    if (firstError) {
      setError(firstError);
      return;
    }

    setIsSaving(true);
    try {
      onSaved(await addPaymentType(createPaymentTypeFromForm(nextValues)));
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Could not save payment type."));
    } finally {
      setIsSaving(false);
    }
  }, [addPaymentType, onSaved, paymentTypes, values]);

  return (
    <QuickAddDialog
      className="module-settings-form"
      error={error}
      isOpen={isOpen}
      isPending={isSaving}
      title="Add Payment Type"
      onClose={onClose}
      onSave={handleSave}
    >
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-darknavy">
          Payment Type Name
          <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired label="Payment Type Name" leadingSpace />
        </span>
        <input
          value={values.paymentType}
          disabled={isSaving}
          placeholder="Enter payment type name"
          onChange={(event) => update("paymentType", event.target.value)}
          className={fieldClassName}
        />
      </label>
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-darknavy">
          Category
          <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired label="Category" leadingSpace />
        </span>
        <select
          value={values.type}
          disabled={isSaving}
          onChange={(event) => update("type", event.target.value as PaymentTypeClassification)}
          className={fieldClassName}
        >
          <option value="">Select Category</option>
          {PaymentTypeOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-darknavy">Description</span>
        <input
          value={values.description}
          disabled={isSaving}
          placeholder="Enter description"
          onChange={(event) => update("description", event.target.value)}
          className={fieldClassName}
        />
      </label>
    </QuickAddDialog>
  );
}
