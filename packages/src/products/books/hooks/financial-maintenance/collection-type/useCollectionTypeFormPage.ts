"use client";

import { type ChangeEvent, type FormEvent, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import { useCollectionTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionType";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import { ApiClientError } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { PostingAccountLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartOfAccountsLookupTypes";
import type {
  CollectionType,
  CollectionTypeFormErrors,
  CollectionTypeFormPageOptions,
  CollectionTypeFormValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";
import { validateCollectionTypeForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/collection-type/CollectionTypeValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const EmptyCollectionTypeFormValues: CollectionTypeFormValues = {
  type: "COLLECTION",
  collectionTypeName: "",
  description: "",
  status: "Active",
  accountSetupMode: "Existing",
  revenueCoaId: "",
  expenseParentCoaId: "",
};

export function useCollectionTypeFormPage({
  existingCollectionType,
  isOpen = true,
  kind = "collection",
  mode,
  onSaved,
}: CollectionTypeFormPageOptions) {
  const { addCollectionType, isMutating, updateCollectionType } = useCollectionTypeStore(undefined, {
    kind,
    refetchOnMount: false,
  });
  const postingAccountsQuery = usePostingAccountLookup();
  const accountOptions = useMemo(() => createPostingAccountOptions(postingAccountsQuery.data ?? []), [postingAccountsQuery.data]);
  const initialValues: CollectionTypeFormValues = existingCollectionType
    ? {
        type: existingCollectionType.type,
        collectionTypeName: existingCollectionType.collectionTypeName,
        description: existingCollectionType.description,
        status: existingCollectionType.status,
        accountSetupMode: existingCollectionType.accountSetupMode ?? "Existing",
        revenueCoaId: existingCollectionType.revenueCoaId ?? "",
        expenseParentCoaId: existingCollectionType.expenseParentCoaId ?? "",
      }
    : {
        ...EmptyCollectionTypeFormValues,
        type: kind === "collection" ? "COLLECTION" : "EXPENSE",
      };
  const initialValuesRef = useRef<CollectionTypeFormValues>(initialValues);
  const [values, setValues] = useState<CollectionTypeFormValues>(initialValues);
  const [errors, setErrors] = useState<CollectionTypeFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const isReadonly = mode === "view";

  const draft = useModuleDraft({
    enabled: isOpen && !isReadonly,
    initialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: `financial-maintenance:${kind === "collection" ? "collection-type" : "disbursement-type"}`,
      recordId: existingCollectionType?.id,
    }),
    setValues,
    values,
  });

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === "type" && value !== "EXPENSE" ? { expenseParentCoaId: "" } : {}),
      ...(name === "accountSetupMode" && value === "Auto" ? { revenueCoaId: "" } : {}),
    }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleExpenseParentChange(value: string | string[]) {
    setValues((current) => ({
      ...current,
      expenseParentCoaId: Array.isArray(value) ? (value[0] ?? "") : value,
    }));
    setErrors((current) => ({ ...current, expenseParentCoaId: undefined }));
  }

  function handleStatusChange(status: CollectionTypeFormValues["status"]) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({ ...current, status }));
    setErrors((current) => ({ ...current, status: undefined }));
  }

  function handleAccountSetupModeChange(value: CollectionTypeFormValues["accountSetupMode"]) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      accountSetupMode: value,
      ...(value === "Auto" ? { revenueCoaId: "" } : {}),
    }));
    setErrors((current) => ({ ...current, accountSetupMode: undefined, revenueCoaId: undefined }));
  }

  function handleRevenueAccountChange(value: string) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      revenueCoaId: value,
    }));
    setErrors((current) => ({ ...current, revenueCoaId: undefined }));
  }

  function validate() {
    const nextErrors = validateCollectionTypeForm(values);

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function validateBeforeSubmit() {
    return validate();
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
      `financial-maintenance:collection-type:submit:${mode}:${existingCollectionType?.id ?? values.collectionTypeName ?? "new"}`,
    );

    if (!releaseSubmitLock) {
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    if (!validate()) {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return;
    }

    try {
      let savedRecord: CollectionType | undefined;
      if (mode === "edit" && existingCollectionType) {
        savedRecord = await updateCollectionType({ ...existingCollectionType, ...values });
      } else {
        savedRecord = await addCollectionType(values);
        setValues(EmptyCollectionTypeFormValues);
        setErrors({});
      }
      draft.clearDraft();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      onSaved?.(savedRecord);
    } catch (error) {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();

      if (error instanceof ApiClientError && error.message.toLowerCase().includes("default account name")) {
        setErrors((current) => ({
          ...current,
          collectionTypeName: error.message,
        }));
        return;
      }

      setErrors((current) => ({
        ...current,
        collectionTypeName: getApiErrorMessage(error, "Could not save collection type."),
      }));
    }
  }

  return {
    clearDraft: draft.clearDraft,
    discardDraft: draft.discardDraft,
    saveDraft: draft.saveDraft,
    accountOptions,
    errors,
    expenseParentOptions: [],
    handleAccountSetupModeChange,
    handleInputChange,
    handleRevenueAccountChange,
    handleStatusChange,
    handleExpenseParentChange,
    handleSubmit,
    isLoadingExpenseParentOptions: false,
    isReadonly,
    isSubmitting: isSubmitting || isMutating,
    refreshExpenseParentOptions: async () => undefined,
    validateBeforeSubmit,
    values,
  };
}

function createPostingAccountOptions(accounts: PostingAccountLookupOption[]): ModuleChartAccount[] {
  return accounts.map((account) => ({
    accountCategory: "SPECIFIC",
    accountName: account.accountTitle,
    accountNumber: account.accountCode,
    accountType: String(account.accountType ?? ""),
    description: account.description || account.accountTitle,
    id: account.accountId || (account as unknown as { id?: string }).id || "",
    normalBalance: account.accountNature === "CREDIT" ? "Credit" : "Debit",
    statementGroup: "",
    statementSection: "",
    status: String(account.status ?? "").toLowerCase() === "inactive" ? "Inactive" : "Active",
  }));
}
