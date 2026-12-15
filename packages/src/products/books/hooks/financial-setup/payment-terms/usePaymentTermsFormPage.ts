"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { PaymentTermsHref } from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";
import {
  PaymentTermsInitialFormValues,
  createPaymentTermsFormValues,
  updatePaymentTermsFromForm,
} from "@gr8books/frontend/products/books/data/financial-setup/payment-terms/PaymentTermsData";
import { usePaymentTermsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/usePaymentTerms";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import type {
  PaymentTermsActionMode,
  PaymentTermsFormErrors,
  PaymentTermsFormPageOptions,
  PaymentTermsFormValues,
  PaymentTermsStatus,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { validatePaymentTermsForm } from "@gr8books/frontend/products/books/validations/financial-setup/payment-terms/PaymentTermsValidation";

export function usePaymentTermsFormPage(options: PaymentTermsFormPageOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const { addTerm, isMutating, terms, updateTerm } = usePaymentTermsStore(undefined, {
    refetchOnMount: false,
  });
  const mode = options.mode ?? getActionMode(pathname);
  const existingTerm = options.existingTerm ?? terms.find((term) => term.id === params.recordId);
  const isReadonly = mode === "view";
  const initialValues: PaymentTermsFormValues = options.initialValues
    ? options.initialValues
    : existingTerm
      ? createPaymentTermsFormValues(existingTerm)
      : PaymentTermsInitialFormValues;
  const initialValuesRef = useRef<PaymentTermsFormValues>(initialValues);
  const [values, setValues] = useState<PaymentTermsFormValues>(initialValues);
  const [errors, setErrors] = useState<PaymentTermsFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const nextStatus: PaymentTermsStatus = existingTerm?.status === "Active" ? "Inactive" : "Active";

  const draft = useModuleDraft({
    enabled: (options.isOpen ?? true) && !isReadonly,
    initialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: "financial-setup:payment-terms",
      recordId: params.recordId ?? existingTerm?.id,
    }),
    setValues,
    values,
  });

  function updateField(field: keyof PaymentTermsFormValues, value: PaymentTermsFormValues[keyof PaymentTermsFormValues]) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      [field]: value,
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const field = event.target.name as keyof PaymentTermsFormValues;
    const value = field === "period" ? normalizeWholeNumberText(event.target.value) : event.target.value;

    updateField(field, value);
  }

  function validateBeforeSubmit() {
    const nextErrors = validatePaymentTermsForm(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please review the highlighted fields and enter valid information.");
      return false;
    }

    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
      `financial-setup:payment-terms:submit:${mode}:${existingTerm?.id ?? values.name ?? "new"}`,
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

    void saveTerm(releaseSubmitLock);
  }

  async function saveTerm(releaseSubmitLock: () => void) {
    try {
      let savedTerm;
      if (mode === "edit" && existingTerm) {
        savedTerm = await updateTerm(updatePaymentTermsFromForm(existingTerm, values));
      } else if (mode === "edit") {
        toast.error("Could not find the term definition to update.");
        isSubmittingRef.current = false;
        setIsSubmitting(false);
        releaseSubmitLock();
        return;
      } else {
        savedTerm = await addTerm(values);
        setValues(PaymentTermsInitialFormValues);
        setErrors({});
      }

      draft.clearDraft();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      options.onSaved?.(savedTerm);
      if (!options.onSaved) router.push(PaymentTermsHref);
    } catch {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
    }
  }

  function handleConfirmStatusChange() {
    if (!existingTerm) {
      toast.error("Could not find the term definition to update.");
      return;
    }

    updateTerm({
      ...existingTerm,
      status: nextStatus,
    });
    setIsStatusDialogOpen(false);
  }

  return {
    clearDraft: draft.clearDraft,
    discardDraft: draft.discardDraft,
    saveDraft: draft.saveDraft,
    errors,
    existingTerm,
    handleConfirmStatusChange,
    handleInputChange,
    handleStatusChange: (status: PaymentTermsFormValues["status"]) => updateField("status", status),
    handleSubmit,
    isStatusDialogOpen,
    isSubmitting,
    isMutating,
    isReadonly,
    mode,
    needsRecord: mode === "edit" || mode === "view",
    nextStatus,
    setIsStatusDialogOpen,
    validateBeforeSubmit,
    values,
  };
}

function normalizeWholeNumberText(value: string) {
  return value.replace(/\D/g, "");
}

function getActionMode(pathname: string): PaymentTermsActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
