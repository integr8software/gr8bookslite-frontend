"use client";

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { DiscountMaintenanceHref, DiscountMaintenanceMaxPercentage } from "@gr8books/frontend/products/books/constants/financial-maintenance/discount-maintenance/DiscountMaintenanceConstants";
import {
  DiscountMaintenanceInitialFormValues,
  createDiscountFromForm,
  createDiscountMaintenanceFormValues,
  getDiscountAccountCode,
  getDiscountAccountGroupPath,
  getDiscountAccountTitle,
  updateDiscountFromForm,
} from "@gr8books/frontend/products/books/data/financial-maintenance/discount-maintenance/DiscountMaintenanceData";
import { useDiscountMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/discount-maintenance/useDiscountMaintenance";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import type {
  DiscountMaintenanceActionMode,
  DiscountMaintenanceFormErrors,
  DiscountMaintenanceFormPageOptions,
  DiscountMaintenanceFormValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import { validateDiscountMaintenanceForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/discount-maintenance/DiscountMaintenanceValidation";

export function useDiscountMaintenanceFormPage(options: DiscountMaintenanceFormPageOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const { addDiscount, discounts, isMutating, updateDiscount } = useDiscountMaintenanceStore(undefined, {
    refetchOnMount: false,
  });
  const mode = options.mode ?? getActionMode(pathname);
  const existingDiscount = options.existingDiscount ?? discounts.find((discount) => discount.id === params.recordId);
  const isReadonly = mode === "view";
  const initialValues = existingDiscount ? createDiscountMaintenanceFormValues(existingDiscount) : { ...DiscountMaintenanceInitialFormValues, type: options.transactionType ?? DiscountMaintenanceInitialFormValues.type };
  const initialValuesRef = useRef<DiscountMaintenanceFormValues>(initialValues);
  const [values, setValues] = useState<DiscountMaintenanceFormValues>(initialValues);
  const [errors, setErrors] = useState<DiscountMaintenanceFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  const draft = useModuleDraft({
    enabled: (options.isOpen ?? true) && !isReadonly && !options.transactionType,
    initialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: "financial-maintenance:discount-maintenance",
      recordId: params.recordId ?? existingDiscount?.id,
    }),
    setValues,
    values,
  });

  const generatedAccount = useMemo(
    () => ({
      accountCode: getDiscountAccountCode(values.type, values.name),
      accountGroupPath: getDiscountAccountGroupPath(values.type),
      accountTitle: getDiscountAccountTitle(values.type, values.name),
    }),
    [values.name, values.type],
  );

  function updateField(
    field: keyof DiscountMaintenanceFormValues,
    value: DiscountMaintenanceFormValues[keyof DiscountMaintenanceFormValues],
  ) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextValues = { ...current, [field]: value };

      if (nextValues.discountType === "Percentage" && Number(nextValues.amount) > DiscountMaintenanceMaxPercentage) {
        nextValues.amount = String(DiscountMaintenanceMaxPercentage);
      }

      return nextValues;
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    updateField(event.target.name as keyof DiscountMaintenanceFormValues, event.target.value);
  }

  function validateBeforeSubmit() {
    const nextErrors = validateDiscountMaintenanceForm(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted discount fields.");
      return false;
    }

    return true;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isReadonly || isSubmittingRef.current) {
      return;
    }

    const isDirty = JSON.stringify(values) !== JSON.stringify(initialValuesRef.current);
    if (mode === "edit" && !isDirty) {
      toast.error("No changes to save.");
      return;
    }

    const releaseSubmitLock = acquireModuleActionLock(
      `financial-maintenance:discount-maintenance:submit:${mode}:${existingDiscount?.id ?? values.name ?? "new"}`,
    );

    if (!releaseSubmitLock) {
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    if (!validateBeforeSubmit()) {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return;
    }

    try {
      let saved;
      if (mode === "edit" && existingDiscount) {
        saved = await updateDiscount(updateDiscountFromForm(existingDiscount, values));
      } else if (mode === "edit") {
        toast.error("Could not find the discount to update.");
        isSubmittingRef.current = false;
        setIsSubmitting(false);
        releaseSubmitLock();
        return;
      } else {
        saved = await addDiscount(createDiscountFromForm(values));
        setValues(DiscountMaintenanceInitialFormValues);
        setErrors({});
      }

      draft.clearDraft();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      options.onSaved?.(saved);
      if (!options.onSaved) router.push(DiscountMaintenanceHref);
    } catch {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
    }
  }

  return {
    clearDraft: draft.clearDraft,
    discardDraft: draft.discardDraft,
    saveDraft: draft.saveDraft,
    errors,
    existingDiscount,
    generatedAccount,
    handleInputChange,
    handleStatusChange: (status: DiscountMaintenanceFormValues["status"]) => updateField("status", status),
    handleSubmit,
    isMutating: isSubmitting || isMutating,
    isReadonly,
    mode,
    needsRecord: mode === "edit" || mode === "view",
    validateBeforeSubmit,
    values,
  };
}

function getActionMode(pathname: string): DiscountMaintenanceActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
