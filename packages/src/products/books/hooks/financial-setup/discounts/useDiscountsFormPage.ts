"use client";

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { DiscountsHref, DiscountsMaxPercentage } from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import {
  DiscountsInitialFormValues,
  createDiscountFromForm,
  createDiscountsFormValues,
  getDiscountAccountCode,
  getDiscountAccountGroupPath,
  getDiscountAccountTitle,
  updateDiscountFromForm,
} from "@gr8books/frontend/products/books/data/financial-setup/discounts/DiscountsData";
import { useDiscountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/discounts/useDiscounts";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import type {
  DiscountsActionMode,
  DiscountsFormErrors,
  DiscountsFormPageOptions,
  DiscountsFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import { validateDiscountsForm } from "@gr8books/frontend/products/books/validations/financial-setup/discounts/DiscountsValidation";

export function useDiscountsFormPage(options: DiscountsFormPageOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const { addDiscount, discounts, isMutating, updateDiscount } = useDiscountsStore(undefined, {
    refetchOnMount: false,
  });
  const mode = options.mode ?? getActionMode(pathname);
  const existingDiscount = options.existingDiscount ?? discounts.find((discount) => discount.id === params.recordId);
  const isReadonly = mode === "view";
  const initialValues = existingDiscount ? createDiscountsFormValues(existingDiscount) : { ...DiscountsInitialFormValues, type: options.transactionType ?? DiscountsInitialFormValues.type };
  const initialValuesRef = useRef<DiscountsFormValues>(initialValues);
  const [values, setValues] = useState<DiscountsFormValues>(initialValues);
  const [errors, setErrors] = useState<DiscountsFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  const draft = useModuleDraft({
    enabled: (options.isOpen ?? true) && !isReadonly && !options.transactionType,
    initialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: "financial-setup:discounts",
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
    field: keyof DiscountsFormValues,
    value: DiscountsFormValues[keyof DiscountsFormValues],
  ) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextValues = { ...current, [field]: value };

      if (nextValues.discountType === "Percentage" && Number(nextValues.amount) > DiscountsMaxPercentage) {
        nextValues.amount = String(DiscountsMaxPercentage);
      }

      return nextValues;
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    updateField(event.target.name as keyof DiscountsFormValues, event.target.value);
  }

  function validateBeforeSubmit() {
    const nextErrors = validateDiscountsForm(values);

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
      `financial-setup:discounts:submit:${mode}:${existingDiscount?.id ?? values.name ?? "new"}`,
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
        setValues(DiscountsInitialFormValues);
        setErrors({});
      }

      draft.clearDraft();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      options.onSaved?.(saved);
      if (!options.onSaved) router.push(DiscountsHref);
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
    handleStatusChange: (status: DiscountsFormValues["status"]) => updateField("status", status),
    handleSubmit,
    isMutating: isSubmitting || isMutating,
    isReadonly,
    mode,
    needsRecord: mode === "edit" || mode === "view",
    validateBeforeSubmit,
    values,
  };
}

function getActionMode(pathname: string): DiscountsActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
