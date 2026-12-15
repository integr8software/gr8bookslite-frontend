"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import {
  ServicesInitialFormValues,
  createServicesFormValues,
  updateServicesFromForm,
} from "@gr8books/frontend/products/books/data/financial-setup/services/ServicesData";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useServicesStore } from "@gr8books/frontend/products/books/hooks/financial-setup/services/useServices";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { FetchNextChartAccountCode } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { ChartOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import { fetchDisbursementTypeExpenseParentOptions } from "@gr8books/frontend/products/books/services/financial-setup/disbursement-types/DisbursementTypeApi";
import { DisbursementTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/disbursement-types/DisbursementTypeQueryKeys";
import type {
  Services,
  ServicesAccountSetupMode,
  ServicesFormErrors,
  ServicesFormPageOptions,
  ServicesFormValues,
  ServicesStatus,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { validateServicesForm } from "@gr8books/frontend/products/books/validations/financial-setup/services/ServicesValidation";

export function useServicesFormPage(options: ServicesFormPageOptions = {}) {
  const {
    addService,
    accountOptions,
    isAccountOptionsLoading,
    isNextAccountCodeLoading,
    nextAccountCode,
    permissions,
    refreshSetup,
    services,
    updateService,
  } = useServicesStore(undefined, { refetchOnMount: false });
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const companyId = authProfileQuery.data?.activeCompanyId ?? null;
  const expenseParentOptionsQuery = useQuery({
    queryKey: DisbursementTypeQueryKeys.expenseParentOptions(companyId, "disbursement"),
    queryFn: () => fetchDisbursementTypeExpenseParentOptions("disbursement"),
    enabled: Boolean(companyId),
    retry: false,
  });
  const mode = options.mode ?? "add";
  const existingService = options.existingService;
  const isReadonly = mode === "view";
  const initialValues = existingService ? createServicesFormValues(existingService) : ServicesInitialFormValues;
  const initialValuesRef = useRef<ServicesFormValues>(initialValues);
  const [values, setValues] = useState<ServicesFormValues>(initialValues);
  const [errors, setErrors] = useState<ServicesFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  const draft = useModuleDraft({
    enabled: (options.isOpen ?? true) && !isReadonly,
    initialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: "financial-setup:services",
      recordId: existingService?.id,
    }),
    setValues,
    values,
  });

  const isPurchaseAuto = values.serviceType === "Purchase of Service" && values.accountSetupMode === "Auto";
  const expenseNextAccountCodeQuery = useQuery({
    queryKey: ChartOfAccountsQueryKeys.nextAccountCode(companyId, values.expenseParentCoaId, "SPECIFIC"),
    queryFn: () =>
      FetchNextChartAccountCode({
        accountLevel: "SPECIFIC",
        parentAccountId: values.expenseParentCoaId,
      }),
    enabled: Boolean(companyId && isPurchaseAuto && values.expenseParentCoaId),
    retry: false,
  });

  function updateField<Key extends keyof ServicesFormValues>(field: Key, value: ServicesFormValues[Key]) {
    if (isReadonly) return;

    setValues((current) => ({
      ...current,
      [field]: value,
      ...(field === "accountSetupMode" && value === "Auto" ? { revenueCoaId: "" } : {}),
      ...(field === "accountSetupMode" && value === "Existing" ? { expenseParentCoaId: "" } : {}),
      ...(field === "serviceType" && value !== "Purchase of Service" ? { expenseParentCoaId: "" } : {}),
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleExpenseParentChange(value: string | string[]) {
    const parentId = Array.isArray(value) ? (value[0] ?? "") : value;
    updateField("expenseParentCoaId", parentId);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const field = event.target.name as keyof ServicesFormValues;

    updateField(field, event.target.value as never);
  }

  function validateBeforeSubmit() {
    const nextErrors = validateServicesForm(values, {
      excludedServiceId: existingService?.id,
      services,
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please review the highlighted fields and enter valid information.");
      return false;
    }

    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isReadonly || isSubmittingRef.current) return;

    const isDirty = JSON.stringify(values) !== JSON.stringify(initialValuesRef.current);
    if (mode === "edit" && !isDirty) {
      toast.error("No changes to save.");
      return;
    }

    const releaseSubmitLock = acquireModuleActionLock(
      `financial-setup:services:submit:${mode}:${existingService?.id ?? values.serviceName ?? "new"}`,
    );

    if (!releaseSubmitLock) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    if (!validateBeforeSubmit()) {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return;
    }

    void saveService(releaseSubmitLock);
  }

  async function saveService(releaseSubmitLock: () => void) {
    try {
      let savedService: Services;
      if (mode === "edit" && existingService) {
        savedService = await updateService(updateServicesFromForm(existingService, values));
      } else if (mode === "edit") {
        toast.error("Could not find the service to update.");
        isSubmittingRef.current = false;
        setIsSubmitting(false);
        releaseSubmitLock();
        return;
      } else {
        savedService = await addService(values);
        setValues(ServicesInitialFormValues);
        setErrors({});
        refreshSetup();
      }

      draft.clearDraft();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      options.onSaved?.(savedService);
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
    accountOptions,
    errors,
    existingService,
    expenseNextAccountCode: expenseNextAccountCodeQuery.data,
    expenseParentOptions: expenseParentOptionsQuery.data ?? [],
    handleExpenseParentChange,
    handleFieldChange: updateField,
    handleInputChange,
    handleSubmit,
    isAccountOptionsLoading,
    isExpenseNextAccountCodeLoading: expenseNextAccountCodeQuery.isFetching,
    isLoadingExpenseParentOptions: expenseParentOptionsQuery.isLoading,
    isNextAccountCodeLoading,
    isReadonly,
    isSubmitting,
    mode,
    nextAccountCode,
    permissions,
    refreshExpenseParentOptions: expenseParentOptionsQuery.refetch,
    refreshSetup,
    setAccountSetupMode: (value: ServicesAccountSetupMode) => updateField("accountSetupMode", value),
    setRevenueAccount: (value: string) => updateField("revenueCoaId", value),
    setStatus: (value: ServicesStatus) => updateField("status", value),
    validateBeforeSubmit,
    values,
  };
}
