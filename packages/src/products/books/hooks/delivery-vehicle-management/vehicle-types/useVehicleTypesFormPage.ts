"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  VehicleTypeInitialFormValues,
  createVehicleTypeFormValues,
} from "@gr8books/frontend/products/books/data/delivery-vehicle-management/vehicle-types/VehicleTypesData";
import { useVehicleTypesStore } from "@gr8books/frontend/products/books/hooks/delivery-vehicle-management/vehicle-types/useVehicleTypeStore";
import type {
  VehicleTypeFormErrors,
  VehicleTypeFormPageOptions,
  VehicleTypeFormValues,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { validateVehicleTypeForm } from "@gr8books/frontend/products/books/validations/delivery-vehicle-management/vehicle-types/VehicleTypesValidation";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";

export function useVehicleTypesFormPage({ existingVehicleType, mode, onSaved }: VehicleTypeFormPageOptions) {
  const { addVehicleType, updateVehicleType, vehicleTypes } = useVehicleTypesStore();
  const isReadonly = mode === "view";
  const [initialValues] = useState<VehicleTypeFormValues>(() =>
    existingVehicleType ? createVehicleTypeFormValues(existingVehicleType) : VehicleTypeInitialFormValues,
  );
  const [values, setValues] = useState<VehicleTypeFormValues>(initialValues);
  const [errors, setErrors] = useState<VehicleTypeFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleFieldChange(field: keyof VehicleTypeFormValues, value: string) {
    if (isReadonly) return;
    setValues((current) => ({ ...current, [field]: field === "code" ? value.toUpperCase() : value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validateBeforeSubmit() {
    const nextErrors = validateVehicleTypeForm(values, vehicleTypes, existingVehicleType?.id);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please review the highlighted fields and enter valid information.");
      return false;
    }
    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isReadonly || isSubmitting) return;

    if (mode === "edit" && JSON.stringify(values) === JSON.stringify(initialValues)) {
      toast.error("No changes to save.");
      return;
    }
    if (!validateBeforeSubmit()) return;

    const release = acquireModuleActionLock(`delivery-vehicle-management:vehicle-types:submit:${mode}:${existingVehicleType?.id ?? "new"}`);
    if (!release) return;

    setIsSubmitting(true);
    const save =
      mode === "edit" && existingVehicleType ? updateVehicleType(existingVehicleType.id, values) : addVehicleType(values);

    void save
      .then((saved) => onSaved?.(saved))
      .catch(() => undefined)
      .finally(() => {
        setIsSubmitting(false);
        release();
      });
  }

  return { errors, handleFieldChange, handleSubmit, isReadonly, isSubmitting, validateBeforeSubmit, values };
}
