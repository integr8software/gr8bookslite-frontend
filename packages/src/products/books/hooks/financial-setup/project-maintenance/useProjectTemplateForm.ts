"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  ProjectTemplateInitialFormValues,
  createProjectTemplateFormValues,
} from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectTemplateData";
import { useProjectTemplateMutations } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectTemplates";
import type {
  ProjectTemplate,
  ProjectTemplateFormErrors,
  ProjectTemplateFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";
import { validateProjectTemplateForm } from "@gr8books/frontend/products/books/validations/financial-setup/project-maintenance/ProjectTemplateValidation";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";

export function useProjectTemplateForm({
  existing,
  isOpen,
  onSaved,
  template,
}: {
  existing: ProjectTemplate[];
  isOpen: boolean;
  onSaved: () => void;
  template?: ProjectTemplate;
}) {
  const { save } = useProjectTemplateMutations();
  const [initialValues] = useState<ProjectTemplateFormValues>(() =>
    template ? createProjectTemplateFormValues(template) : ProjectTemplateInitialFormValues,
  );
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<ProjectTemplateFormErrors>({});
  const isSubmittingRef = useRef(false);
  const draft = useModuleDraft({
    enabled: isOpen,
    initialValues,
    key: createModuleDraftKey({ mode: template ? "edit" : "add", moduleId: "project-template", recordId: template?.id }),
    setValues,
    values,
  });

  function updateField<TField extends keyof ProjectTemplateFormValues>(field: TField, value: ProjectTemplateFormValues[TField]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validateBeforeSubmit() {
    const nextErrors = validateProjectTemplateForm(values, existing, template?.id);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) return true;
    toast.error("Please review the highlighted fields and enter valid information.");
    return false;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmittingRef.current) return;
    if (template && JSON.stringify(values) === JSON.stringify(initialValues)) {
      toast.error("No changes to save.");
      return;
    }
    if (!validateBeforeSubmit()) return;

    isSubmittingRef.current = true;
    try {
      await save.mutateAsync({ id: template?.id, values });
      draft.clearDraft();
      onSaved();
    } catch {
      // The mutation shows the error. Keep the form open for correction.
    } finally {
      isSubmittingRef.current = false;
    }
  }

  return {
    discardDraft: draft.discardDraft,
    errors,
    handleBudgetChange: (value: string) => updateField("projectBudget", value.replace(/,/g, "")),
    handleInputChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      updateField(event.target.name as keyof ProjectTemplateFormValues, event.target.value),
    handleStatusChange: (status: ProjectTemplateFormValues["status"]) => updateField("status", status),
    handleSubmit,
    isSaving: save.isPending,
    saveDraft: draft.saveDraft,
    validateBeforeSubmit,
    values,
  };
}
