"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { TermsMaintenanceHref } from "@gr8books/frontend/products/books/constants/financial-maintenance/terms-maintenance/TermsMaintenanceConstants";
import {
  TermsMaintenanceInitialFormValues,
  createTermsMaintenanceFormValues,
  updateTermsMaintenanceFromForm,
} from "@gr8books/frontend/products/books/data/financial-maintenance/terms-maintenance/TermsMaintenanceData";
import { useTermsMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermsMaintenance";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import type {
  TermsMaintenanceActionMode,
  TermsMaintenanceFormErrors,
  TermsMaintenanceFormPageOptions,
  TermsMaintenanceFormValues,
  TermsMaintenanceStatus,
} from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import { validateTermsMaintenanceForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/terms-maintenance/TermsMaintenanceValidation";

export function useTermsMaintenanceFormPage(options: TermsMaintenanceFormPageOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const { addTerm, isMutating, terms, updateTerm } = useTermsMaintenanceStore(undefined, {
    refetchOnMount: false,
  });
  const mode = options.mode ?? getActionMode(pathname);
  const existingTerm = options.existingTerm ?? terms.find((term) => term.id === params.recordId);
  const isReadonly = mode === "view";
  const initialValues: TermsMaintenanceFormValues = options.initialValues
    ? options.initialValues
    : existingTerm
      ? createTermsMaintenanceFormValues(existingTerm)
      : TermsMaintenanceInitialFormValues;
  const initialValuesRef = useRef<TermsMaintenanceFormValues>(initialValues);
  const [values, setValues] = useState<TermsMaintenanceFormValues>(initialValues);
  const [errors, setErrors] = useState<TermsMaintenanceFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const nextStatus: TermsMaintenanceStatus = existingTerm?.status === "Active" ? "Inactive" : "Active";

  const draft = useModuleDraft({
    enabled: (options.isOpen ?? true) && !isReadonly,
    initialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: "financial-maintenance:terms-maintenance",
      recordId: params.recordId ?? existingTerm?.id,
    }),
    setValues,
    values,
  });

  function updateField(field: keyof TermsMaintenanceFormValues, value: TermsMaintenanceFormValues[keyof TermsMaintenanceFormValues]) {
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
    const field = event.target.name as keyof TermsMaintenanceFormValues;
    const value = field === "period" ? normalizeWholeNumberText(event.target.value) : event.target.value;

    updateField(field, value);
  }

  function validateBeforeSubmit() {
    const nextErrors = validateTermsMaintenanceForm(values);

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
      `financial-maintenance:terms-maintenance:submit:${mode}:${existingTerm?.id ?? values.name ?? "new"}`,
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
        savedTerm = await updateTerm(updateTermsMaintenanceFromForm(existingTerm, values));
      } else if (mode === "edit") {
        toast.error("Could not find the term definition to update.");
        isSubmittingRef.current = false;
        setIsSubmitting(false);
        releaseSubmitLock();
        return;
      } else {
        savedTerm = await addTerm(values);
        setValues(TermsMaintenanceInitialFormValues);
        setErrors({});
      }

      draft.clearDraft();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      options.onSaved?.(savedTerm);
      if (!options.onSaved) router.push(TermsMaintenanceHref);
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
    handleStatusChange: (status: TermsMaintenanceFormValues["status"]) => updateField("status", status),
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

function getActionMode(pathname: string): TermsMaintenanceActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
