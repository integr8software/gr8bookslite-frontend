import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  ResponsibilityCenterInitialFormValues,
  createResponsibilityCenterFormValues,
  createResponsibilityCenterFromForm,
  updateResponsibilityCenterFromForm,
} from "@gr8books/frontend/products/books/data/financial-setup/responsibility-centers/ResponsibilityCenterData";
import { ResponsibilityCenterStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/responsibility-centers/ResponsibilityCenterConstants";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenter";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { fetchResponsibilityCenterCodeSuggestion } from "@gr8books/frontend/products/books/services/financial-setup/responsibility-centers/ResponsibilityCenterApi";
import type {
  ResponsibilityCenterClassification,
  ResponsibilityCenterFormErrors,
  ResponsibilityCenterFormPageOptions,
  ResponsibilityCenterFormValues,
  ResponsibilityCenterTypeOption,
} from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import { validateResponsibilityCenterForm } from "@gr8books/frontend/products/books/validations/financial-setup/responsibility-centers/ResponsibilityCenterValidation";

export function useResponsibilityCenterFormPage({
  center,
  initialValues,
  isOpen = true,
  mode,
  onSaved,
}: ResponsibilityCenterFormPageOptions) {
  const store = useResponsibilityCenterStore(undefined, { refetchOnMount: false });
  const isReadonly = mode === "view";
  const defaultInitialValues = center
    ? createResponsibilityCenterFormValues(center)
    : (initialValues ?? ResponsibilityCenterInitialFormValues);
  const initialValuesRef = useRef<ResponsibilityCenterFormValues>(defaultInitialValues);
  const [errors, setErrors] = useState<ResponsibilityCenterFormErrors>({});
  const [values, setValues] = useState<ResponsibilityCenterFormValues>(defaultInitialValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const [hasManualCode, setHasManualCode] = useState(Boolean(center?.code));

  const draft = useModuleDraft({
    enabled: isOpen && !isReadonly,
    initialValues: defaultInitialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: "financial-setup:responsibility-centers",
      recordId: center?.id,
    }),
    setValues,
    values,
  });

  const descendantIds = useMemo(() => collectDescendantIds(store.centers, center?.id), [store.centers, center?.id]);
  // Add needs an active parent; a move (edit) may pick an inactive one and is warned on save.
  const parentOptions = useMemo(
    () =>
      store.centers.filter(
        ({ id, status }) => id !== center?.id && !descendantIds.has(id) && (mode === "edit" || status === ResponsibilityCenterStatuses.Active),
      ),
    [store.centers, center?.id, descendantIds, mode],
  );
  const inactiveParentWarning = useMemo(() => {
    const parent = store.centers.find(({ id }) => id === values.parentId);
    if (mode !== "edit" || !center || center.status !== ResponsibilityCenterStatuses.Active || !parent || parent.status === ResponsibilityCenterStatuses.Active) return null;
    if (values.parentId === (center.parentId ?? "")) return null;
    const activeChildren = store.centers.filter(({ id, status }) => descendantIds.has(id) && status === ResponsibilityCenterStatuses.Active).length;
    const children = activeChildren ? ` and its ${activeChildren} active sub-center${activeChildren === 1 ? "" : "s"}` : "";
    return `Moving ${center.name} under the inactive ${parent.name} will set ${center.name}${children} to Inactive.`;
  }, [store.centers, values.parentId, mode, center, descendantIds]);
  const typeOptions = useMemo(
    () => store.types
      .filter((type) => type.classificationId === values.classificationId)
      .map((type) => ({
        ...type,
        name: type.name === "Project" ? "Section" : type.name === "Warehouse" ? "Unit" : type.name,
      }))
      .filter((type, index, options) => options.findIndex((option) => option.name === type.name) === index),
    [store.types, values.classificationId],
  );
  const nameLabel = values.classificationId && values.financialType ? `${values.financialType} Name` : "Name";
  const codePlaceholder = useMemo(() => {
    const selectedType = store.types.find(({ id }) => id === values.typeId);

    if (!selectedType) {
      return "Select classification and type first";
    }

    return `${selectedType.classificationCode}-${selectedType.codePrefix}-001`;
  }, [store.types, values.typeId]);

  useEffect(() => {
    if (!values.typeId || hasManualCode || mode !== "add") {
      return;
    }

    let isMounted = true;

    fetchResponsibilityCenterCodeSuggestion(values.typeId)
      .then((code) => {
        if (!isMounted) return;
        setValues((current) => (current.typeId === values.typeId && !current.code ? { ...current, code } : current));
      })
      .catch(() => {
        // Code remains manually editable if suggestion fails.
      });

    return () => {
      isMounted = false;
    };
  }, [hasManualCode, mode, values.typeId]);

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const field = event.target.name as keyof ResponsibilityCenterFormValues;
    const value =
      event.target instanceof HTMLInputElement && event.target.type === "checkbox"
        ? event.target.checked
        : field === "code"
          ? event.target.value.toUpperCase()
          : event.target.value;

    if (isReadonly) {
      return;
    }

    if (field === "classificationId" || field === "typeId") {
      setHasManualCode(false);
    }

    if (field === "code") {
      setHasManualCode(String(value).trim().length > 0);
    }

    setValues((current) => ({
      ...current,
      [field]: value,
      ...(field === "classificationId" ? createClassificationDefaults(String(value), store.classifications) : {}),
      ...(field === "typeId" ? createTypeDefaults(String(value), store.types) : {}),
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleFieldChange<TKey extends keyof ResponsibilityCenterFormValues>(field: TKey, value: ResponsibilityCenterFormValues[TKey]) {
    if (isReadonly) {
      return;
    }

    if (field === "classificationId" || field === "typeId") {
      setHasManualCode(false);
    }

    setValues((current) => ({
      ...current,
      [field]: value,
      ...(field === "classificationId" ? createClassificationDefaults(String(value), store.classifications) : {}),
      ...(field === "typeId" ? createTypeDefaults(String(value), store.types) : {}),
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validateBeforeSubmit() {
    const nextErrors = validateResponsibilityCenterForm(values, store.centers, center?.id);

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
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
      `financial-setup:responsibility-centers:submit:${mode}:${center?.id ?? values.code ?? "new"}`,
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
      const savedCenter =
        mode === "edit" && center
          ? await store.updateCenter(updateResponsibilityCenterFromForm(center, values))
          : await store.addCenter(createResponsibilityCenterFromForm(values));

      draft.clearDraft();
      if (mode === "add") {
        setValues(defaultInitialValues);
        setErrors({});
        setHasManualCode(false);
      }
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      onSaved?.(savedCenter);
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
    classifications: store.classifications,
    isReadonly,
    isSubmitting: isSubmitting || store.isMutating,
    nameLabel,
    codePlaceholder,
    parentOptions,
    inactiveParentWarning,
    typeOptions,
    values,
    handleFieldChange,
    handleInputChange,
    handleSubmit,
    validateBeforeSubmit,
  };
}

function collectDescendantIds(centers: { id: string; parentId?: string }[], rootId?: string) {
  const ids = new Set<string>();
  if (!rootId) return ids;
  const queue = [rootId];
  while (queue.length) {
    const parentId = queue.shift();
    for (const child of centers) {
      if (child.parentId === parentId && !ids.has(child.id)) {
        ids.add(child.id);
        queue.push(child.id);
      }
    }
  }
  return ids;
}

function createClassificationDefaults(classificationId: string, classifications: ResponsibilityCenterClassification[]) {
  const classification = classifications.find(({ id }) => id === classificationId);

  return {
    typeId: "",
    category: "Department" as const,
    financialType: classification?.name ?? ("Cost Center" as const),
    parentId: "",
    code: "",
  };
}

function createTypeDefaults(typeId: string, types: ResponsibilityCenterTypeOption[]) {
  const type = types.find((typeOption) => typeOption.id === typeId);

  if (!type) {
    return {};
  }

  return {
    financialType: type.classificationName,
    code: "",
  };
}
