"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { CreditDebitMaintenanceQueryKeys } from "@gr8books/frontend/products/books/constants/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceConstants";
import { DebitMemoHref } from "@gr8books/frontend/products/books/constants/general-journal/debit-memo/DebitMemoConstants";
import {
  createDebitMemoAccountingEntry,
  createDebitMemoFormValues,
  createDebitMemoFromForm,
  getDebitMemoAccountingTotals,
  renumberDebitMemoAccountingEntries,
  updateDebitMemoFromForm,
} from "@gr8books/frontend/products/books/data/general-journal/debit-memo/DebitMemoData";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/financial-maintenance/project-maintenance/ProjectMaintenanceLookupData";
import {
  useAccountsPayableVoucherPartyOptions,
  useAccountsPayableVoucherResponsibilityCenterOptions,
} from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import {
  useDebitMemoDetail,
  useDebitMemoNumberSuggestion,
  useDebitMemoStore,
} from "@gr8books/frontend/products/books/hooks/general-journal/debit-memo/useDebitMemo";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { fetchCreditDebitMaintenance } from "@gr8books/frontend/products/books/services/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceApi";
import type { AccountsPayableVoucherLookupParty } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type {
  ModuleDataEntryClearAction,
} from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import type {
  DebitMemoAccountingEntryField,
  DebitMemoActionMode,
  DebitMemoFormErrors,
  DebitMemoFormValues,
} from "@gr8books/frontend/products/books/types/general-journal/debit-memo/DebitMemoTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { isActiveStatus } from "@gr8books/frontend/shared/utils/status.util";
import { validateDebitMemoForm } from "@gr8books/frontend/products/books/validations/general-journal/debit-memo/DebitMemoValidation";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";

export function useDebitMemoFormPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const mode = getActionMode(pathname);
  const store = useDebitMemoStore();
  const detailQuery = useDebitMemoDetail(params.recordId);
  const numberSuggestionQuery = useDebitMemoNumberSuggestion(mode === "add");
  const existingRecord = detailQuery.data ?? store.findRecord(params.recordId);
  const isReadonly = mode === "view" || existingRecord?.status === "Posted";
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode("DM", activeBranchId);
  const [values, setValues] = useState<DebitMemoFormValues>(() =>
    createDebitMemoFormValues(existingRecord),
  );
  const [errors, setErrors] = useState<DebitMemoFormErrors>({});
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [pendingSaveValues, setPendingSaveValues] =
    useState<DebitMemoFormValues | null>(null);
  const accountingTotals = useMemo(
    () => getDebitMemoAccountingTotals(values.accountingEntries),
    [values.accountingEntries],
  );
  const needsRecord = mode !== "add";

  const partyOptionsQuery = useAccountsPayableVoucherPartyOptions();
  const partyRecords = useMemo(
    () => partyOptionsQuery.data ?? [],
    [partyOptionsQuery.data],
  );
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => createPartyOptions(partyRecords, values.partyCode, values.partyName),
    [values.partyCode, values.partyName, partyRecords],
  );

  const rcQuery = useAccountsPayableVoucherResponsibilityCenterOptions();
  const rcRecords = useMemo(() => rcQuery.data ?? [], [rcQuery.data]);
  const rcOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const list: AppAdvancedDropdownOption[] = rcRecords
      .filter((rc) => isActiveStatus(rc.status))
      .map((rc) => ({
        label: rc.code,
        name: rc.name,
        value: rc.code,
        description: [rc.financialType, rc.classificationName].filter(Boolean).join(" · "),
      }));

    if (values.rcCode && !list.some((opt) => opt.value === values.rcCode)) {
      list.unshift({
        label: values.rcCode,
        name: values.rcName || values.rcCode,
        value: values.rcCode,
      });
    }

    return list;
  }, [values.rcCode, values.rcName, rcRecords]);

  const projectQuery = useProjectMaintenanceLookup();
  const projectRecords = useMemo(() => projectQuery.data ?? [], [projectQuery.data]);
  const projectOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    return createProjectNameLookupOptions({
      currentProjectCode: values.projectCode,
      currentProjectName: values.projectName,
      options: projectRecords,
    });
  }, [values.projectCode, values.projectName, projectRecords]);

  const memoTypesQuery = useQuery({
    queryKey: CreditDebitMaintenanceQueryKeys.byKind("Debit"),
    queryFn: fetchCreditDebitMaintenance,
    staleTime: 5 * 60 * 1000,
  });

  const memoTypeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const records = memoTypesQuery.data?.records ?? [];
    const debitRecords = records.filter(
      (r) => r.memoKind === "Debit" && r.status === "Active",
    );
    const defaultTypes = [
      "Purchase Return",
      "Purchase Discount",
      "Supplier Price Adjustment",
      "Short Quantity Adjustment",
      "Damaged / Defective Goods",
      "Cancelled Order",
      "Service Billing Adjustment",
      "Other Supplier Debit",
    ];
    const items: AppAdvancedDropdownOption[] =
      debitRecords.length > 0
        ? debitRecords.map((r) => ({
            label: r.memoType,
            name: r.memoType,
            value: r.memoType,
            description: r.purpose,
          }))
        : defaultTypes.map((t) => ({ label: t, name: t, value: t }));

    if (
      values.debitMemoType &&
      !items.some((o) => o.value === values.debitMemoType)
    ) {
      items.unshift({
        label: values.debitMemoType,
        name: values.debitMemoType,
        value: values.debitMemoType,
      });
    }

    return items;
  }, [memoTypesQuery.data, values.debitMemoType]);

  const partyDropdownEmptyMessage = getPartyDropdownEmptyMessage(partyOptionsQuery);

  function handleSelectParty(code: string) {
    const party = partyRecords.find((r) => r.partyCodeNo === code);
    const option = partyOptions.find((o) => o.value === code);
    const fallbackName = option?.name ?? "";
    const partyName = party ? party.name : fallbackName;

    updateHeaderField("partyCode", code);
    updateHeaderField("partyName", partyName);
    if (party) {
      updateHeaderField("address", formatPartyAddress(party));
      updateHeaderField(
        "contactPerson",
        party.contactPerson || (isIndividualParty(party) ? partyName : ""),
      );
      updateHeaderField("contactNo", party.contactNo ?? "");
    }
  }

  function handleSelectRc(code: string) {
    const rc = rcRecords.find((r) => r.code === code);
    const option = rcOptions.find((o) => o.value === code);
    updateHeaderField("rcCode", code);
    updateHeaderField("rcName", rc?.name ?? option?.name ?? code);
  }

  function handleSelectProject(projectNameOrCode: string) {
    const project = projectRecords.find(
      (p) =>
        p.projectName.toLowerCase() === projectNameOrCode.toLowerCase() ||
        p.projectCode.toLowerCase() === projectNameOrCode.toLowerCase(),
    );
    const option = projectOptions.find((o) => o.value === projectNameOrCode);
    updateHeaderField(
      "projectName",
      project?.projectName ?? option?.name ?? projectNameOrCode,
    );
    updateHeaderField(
      "projectCode",
      project?.projectCode ?? option?.label ?? "",
    );
    updateHeaderField(
      "projectId",
      project?.id ? String(project.id) : null,
    );
  }

  const hasAppliedNumberSuggestionRef = useRef(false);
  // "Create Debit Memo" from a Sales Invoice opens /add?source=sales-invoice&siNo=...&partyCode=...
  const searchParams = useSearchParams();
  const sourceInvoiceNo = mode === "add" && searchParams.get("source") === "sales-invoice" ? searchParams.get("siNo")?.trim() ?? "" : "";
  const sourcePartyCode = sourceInvoiceNo ? searchParams.get("partyCode")?.trim() ?? "" : "";
  const hasAppliedSalesInvoiceSourceRef = useRef(false);
  const hydratedRecordIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!existingRecord || hydratedRecordIdRef.current === existingRecord.id) {
      return;
    }

    hydratedRecordIdRef.current = existingRecord.id;
    setValues(createDebitMemoFormValues(existingRecord));
    setErrors({});
  }, [existingRecord]);

  useEffect(() => {
    const suggestedTransactionNo = numberSuggestionQuery.data?.transactionNo;
    if (mode !== "add" || !suggestedTransactionNo || hasAppliedNumberSuggestionRef.current) {
      return;
    }

    hasAppliedNumberSuggestionRef.current = true;
    setValues((current) => (current.transactionNo ? current : { ...current, transactionNo: suggestedTransactionNo }));
  }, [mode, numberSuggestionQuery.data?.transactionNo]);

  useEffect(() => {
    if (!sourceInvoiceNo || hasAppliedSalesInvoiceSourceRef.current) return;
    // Wait for the party list so the address and contact fill in with the customer.
    if (sourcePartyCode && partyOptionsQuery.isLoading) return;
    hasAppliedSalesInvoiceSourceRef.current = true;
    setValues((current) => ({ ...current, referenceNo: sourceInvoiceNo }));
    if (sourcePartyCode) handleSelectParty(sourcePartyCode);
    // handleSelectParty is recreated each render; this runs once per source.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partyOptionsQuery.isLoading, sourceInvoiceNo, sourcePartyCode]);

  function handleInputChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const field = event.target.name as keyof DebitMemoFormValues;
    const value =
      field === "exchangeRate" || field === "amount"
        ? Number(event.target.value || 0)
        : event.target.value;

    updateHeaderField(field, value as DebitMemoFormValues[typeof field]);
  }

  function updateHeaderField<TKey extends keyof DebitMemoFormValues>(
    field: TKey,
    value: DebitMemoFormValues[TKey],
  ) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      [field]: value,
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateAccountingEntry(
    entryId: string,
    field: DebitMemoAccountingEntryField,
    value: string | number,
  ) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      accountingEntries: current.accountingEntries.map((entry) =>
        entry.id === entryId
          ? normalizeAccountingEntryUpdate(entry, field, value)
          : entry,
      ),
    }));
    setErrors((current) => ({
      ...current,
      balance: undefined,
      accountingEntryErrors: {
        ...current.accountingEntryErrors,
        [entryId]: {
          ...current.accountingEntryErrors?.[entryId],
          [field]: undefined,
        },
      },
    }));
  }

  function addAccountingEntries(count = 1) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      accountingEntries: [
        ...current.accountingEntries,
        ...Array.from({ length: count }, (_, index) =>
          createDebitMemoAccountingEntry(current.accountingEntries.length + index + 1, {
            partyCode: current.partyCode,
            partyName: current.partyName,
            particulars: current.remarks,
            refNo: current.referenceNo,
          }),
        ),
      ],
    }));
  }

  function removeAccountingEntry(entryId: string) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextEntries = current.accountingEntries.filter(
        (entry) => entry.id !== entryId,
      );

      return {
        ...current,
        accountingEntries: renumberDebitMemoAccountingEntries(
          nextEntries.length > 0
            ? nextEntries
            : [createDebitMemoAccountingEntry(1)],
        ),
      };
    });
  }

  function insertAccountingEntry(entryId: string, position: "above" | "below") {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const rowIndex = current.accountingEntries.findIndex(
        (entry) => entry.id === entryId,
      );
      const insertIndex =
        rowIndex === -1
          ? current.accountingEntries.length
          : rowIndex + (position === "below" ? 1 : 0);
      const nextEntries = [...current.accountingEntries];

      nextEntries.splice(
        insertIndex,
        0,
        createDebitMemoAccountingEntry(insertIndex + 1, {
          partyCode: current.partyCode,
          partyName: current.partyName,
          particulars: current.remarks,
          refNo: current.referenceNo,
        }),
      );

      return {
        ...current,
        accountingEntries: renumberDebitMemoAccountingEntries(nextEntries),
      };
    });
  }

  function duplicateAccountingEntry(entryId: string) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const rowIndex = current.accountingEntries.findIndex(
        (entry) => entry.id === entryId,
      );
      const sourceEntry = current.accountingEntries[rowIndex];

      if (!sourceEntry) {
        return current;
      }

      const nextEntries = [...current.accountingEntries];

      nextEntries.splice(rowIndex + 1, 0, {
        ...sourceEntry,
        id: `dm-entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      });

      return {
        ...current,
        accountingEntries: renumberDebitMemoAccountingEntries(nextEntries),
      };
    });
  }

  function moveAccountingEntry(fromEntryId: string, toEntryId: string) {
    if (isReadonly || fromEntryId === toEntryId) {
      return;
    }

    setValues((current) => {
      const fromIndex = current.accountingEntries.findIndex(
        (entry) => entry.id === fromEntryId,
      );
      const toIndex = current.accountingEntries.findIndex(
        (entry) => entry.id === toEntryId,
      );

      if (fromIndex === -1 || toIndex === -1) {
        return current;
      }

      const nextEntries = [...current.accountingEntries];
      const [movedEntry] = nextEntries.splice(fromIndex, 1);

      nextEntries.splice(toIndex, 0, movedEntry);

      return {
        ...current,
        accountingEntries: renumberDebitMemoAccountingEntries(nextEntries),
      };
    });
  }

  function clearAccountingEntries(action: ModuleDataEntryClearAction) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextEntries =
        action === "all"
          ? []
          : current.accountingEntries.filter(
              (entry) => !shouldClearAccountingEntry(entry, action),
            );

      return {
        ...current,
        accountingEntries: renumberDebitMemoAccountingEntries(
          nextEntries.length > 0 ? nextEntries : [createDebitMemoAccountingEntry(1)],
        ),
      };
    });
    setErrors((current) => ({
      ...current,
      accountingEntries: undefined,
      balance: undefined,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isReadonly) {
      return;
    }

    const nextErrors = validateDebitMemoForm(values);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields before saving.");
      return;
    }

    setPendingSaveValues(values);
    setIsSaveDialogOpen(true);
  }

  async function handleConfirmSaveVoucher() {
    if (!pendingSaveValues) {
      setIsSaveDialogOpen(false);
      return;
    }

    try {
      if (mode === "edit" && existingRecord) {
        await store.updateRecord(updateDebitMemoFromForm(existingRecord, pendingSaveValues));
      } else {
        await store.addRecord(createDebitMemoFromForm(pendingSaveValues));
      }

      router.push(DebitMemoHref);
    } finally {
      setIsSaveDialogOpen(false);
      setPendingSaveValues(null);
    }
  }

  async function handleConfirmCancelVoucher() {
    if (!existingRecord) {
      setIsCancelDialogOpen(false);
      return;
    }

    await store.updateStatus(existingRecord.id, "Cancelled");
    toast.success("Debit Memo cancelled.");
    setIsCancelDialogOpen(false);
    router.push(DebitMemoHref);
  }

  return {
    accountingTotals,
    addAccountingEntries,
    clearAccountingEntries,
    duplicateAccountingEntry,
    errors,
    existingRecord,
    handleCancelSaveVoucher: () => {
      setIsSaveDialogOpen(false);
      setPendingSaveValues(null);
    },
    handleConfirmCancelVoucher,
    handleConfirmSaveVoucher,
    handleInputChange,
    handleSelectParty,
    handleSelectProject,
    handleSelectRc,
    handleSubmit,
    insertAccountingEntry,
    isAccountingEntriesReadonly: isReadonly,
    isCancelDialogOpen,
    isMutating: false,
    isReadonly,
    isTransactionNumberReadonly: isReadonly || !isTransactionNumberManual,
    isSaveDialogOpen,
    memoTypeOptions,
    mode,
    moveAccountingEntry,
    needsRecord,
    partyDropdownEmptyMessage,
    partyOptions,
    projectOptions,
    rcOptions,
    removeAccountingEntry,
    setIsCancelDialogOpen,
    updateAccountingEntry,
    updateHeaderField,
    values,
  };
}

function shouldClearAccountingEntry(
  entry: DebitMemoFormValues["accountingEntries"][number],
  action: Exclude<ModuleDataEntryClearAction, "all">,
) {
  if (action === "with-data") {
    return accountingEntryHasData(entry);
  }

  if (action === "incomplete") {
    return accountingEntryHasData(entry) && !accountingEntryIsComplete(entry);
  }

  return !accountingEntryHasData(entry);
}

function accountingEntryHasData(
  entry: DebitMemoFormValues["accountingEntries"][number],
) {
  return (
    entry.accountCode.trim() !== "" ||
    entry.accountTitle.trim() !== "" ||
    entry.particulars.trim() !== "" ||
    entry.vatType.trim() !== "" ||
    entry.atcCode.trim() !== "" ||
    entry.partyCode.trim() !== "" ||
    entry.partyName.trim() !== "" ||
    entry.responsibilityCenter.trim() !== "" ||
    entry.refNo.trim() !== "" ||
    Number(entry.debit || 0) > 0 ||
    Number(entry.credit || 0) > 0
  );
}

function accountingEntryIsComplete(
  entry: DebitMemoFormValues["accountingEntries"][number],
) {
  const hasDebit = Number(entry.debit || 0) > 0;
  const hasCredit = Number(entry.credit || 0) > 0;

  return (
    entry.accountCode.trim() !== "" &&
    entry.accountTitle.trim() !== "" &&
    (hasDebit || hasCredit) &&
    !(hasDebit && hasCredit)
  );
}

function getActionMode(pathname: string): DebitMemoActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}

function normalizeAccountingEntryUpdate<
  TField extends DebitMemoAccountingEntryField,
>(
  entry: DebitMemoFormValues["accountingEntries"][number],
  field: TField,
  value: string | number,
) {
  const nextValue =
    field === "debit" || field === "credit" ? Number(value || 0) : value;

  return {
    ...entry,
    [field]: nextValue,
  };
}

function createPartyOptions(
  partyRecords: AccountsPayableVoucherLookupParty[],
  currentPartyCode: string,
  currentPartyName: string,
): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = partyRecords
    .filter((party) => isActiveStatus(party.status))
    .map((party) => ({
      description: party.partyTypes.join(", "),
      label: party.partyCodeNo,
      name: party.name || party.partyCodeNo,
      value: party.partyCodeNo,
    }));

  if (
    currentPartyCode.trim() &&
    !options.some((option) => option.value === currentPartyCode)
  ) {
    options.push({
      description: "Current voucher value",
      label: currentPartyCode,
      name: currentPartyName || currentPartyCode,
      value: currentPartyCode,
    });
  }

  return options;
}

function formatPartyAddress(record: AccountsPayableVoucherLookupParty) {
  const address = getPrimaryPartyAddress(record);

  return [
    address.addressLine1,
    address.addressLine2,
    address.barangay,
    address.cityMunicipality,
    address.province,
    address.region,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

function getPrimaryPartyAddress(record: AccountsPayableVoucherLookupParty) {
  return (
    record.addresses?.find((address) => address.isDefault) ??
    record.addresses?.[0] ??
    record.address ?? {
      addressLine1: "",
      addressLine2: "",
      barangay: "",
      cityMunicipality: "",
      province: "",
      region: "",
    }
  );
}

function isIndividualParty(record: AccountsPayableVoucherLookupParty | null) {
  return record?.classification?.trim()?.toUpperCase() === "INDIVIDUAL";
}

function getPartyDropdownEmptyMessage(query: {
  isError: boolean;
  isFetching: boolean;
  isLoading: boolean;
}) {
  if (query.isLoading || query.isFetching) {
    return "Loading parties...";
  }

  if (query.isError) {
    return "Could not load parties.";
  }

  return "No active parties found.";
}
