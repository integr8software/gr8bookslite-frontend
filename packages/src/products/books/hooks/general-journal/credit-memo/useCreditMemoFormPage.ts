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
import { CreditMemoHref } from "@gr8books/frontend/products/books/constants/general-journal/credit-memo/CreditMemoConstants";
import {
  createCreditMemoAccountingEntry,
  createCreditMemoFormValues,
  createCreditMemoFromForm,
  getCreditMemoAccountingTotals,
  renumberCreditMemoAccountingEntries,
  updateCreditMemoFromForm,
} from "@gr8books/frontend/products/books/data/general-journal/credit-memo/CreditMemoData";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/financial-maintenance/project-maintenance/ProjectMaintenanceLookupData";
import {
  useAccountsPayableVoucherPartyOptions,
  useAccountsPayableVoucherResponsibilityCenterOptions,
} from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import {
  useCreditMemoDetail,
  useCreditMemoNumberSuggestion,
  useCreditMemoStore,
} from "@gr8books/frontend/products/books/hooks/general-journal/credit-memo/useCreditMemo";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { fetchCreditDebitMaintenance } from "@gr8books/frontend/products/books/services/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceApi";
import type { AccountsPayableVoucherLookupParty } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type {
  ModuleDataEntryClearAction,
} from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import type {
  CreditMemoAccountingEntryField,
  CreditMemoActionMode,
  CreditMemoFormErrors,
  CreditMemoFormValues,
} from "@gr8books/frontend/products/books/types/general-journal/credit-memo/CreditMemoTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { isActiveStatus } from "@gr8books/frontend/shared/utils/status.util";
import { validateCreditMemoForm } from "@gr8books/frontend/products/books/validations/general-journal/credit-memo/CreditMemoValidation";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";

export function useCreditMemoFormPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const mode = getActionMode(pathname);
  const store = useCreditMemoStore();
  const detailQuery = useCreditMemoDetail(params.recordId);
  const numberSuggestionQuery = useCreditMemoNumberSuggestion(mode === "add");
  const existingRecord = detailQuery.data ?? store.findRecord(params.recordId);
  const isReadonly = mode === "view" || existingRecord?.status === "Posted";
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode("CM", activeBranchId);
  const [values, setValues] = useState<CreditMemoFormValues>(() =>
    createCreditMemoFormValues(existingRecord),
  );
  const [errors, setErrors] = useState<CreditMemoFormErrors>({});
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [pendingSaveValues, setPendingSaveValues] =
    useState<CreditMemoFormValues | null>(null);
  const accountingTotals = useMemo(
    () => getCreditMemoAccountingTotals(values.accountingEntries),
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
    queryKey: CreditDebitMaintenanceQueryKeys.byKind("Credit"),
    queryFn: fetchCreditDebitMaintenance,
    staleTime: 5 * 60 * 1000,
  });

  const memoTypeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const records = memoTypesQuery.data?.records ?? [];
    const creditRecords = records.filter(
      (r) => r.memoKind === "Credit" && r.status === "Active",
    );
    const defaultTypes = [
      "Sales Return",
      "Sales Discount",
      "Price Adjustment",
      "Overbilling Adjustment",
      "Damaged / Defective Goods",
      "Short Shipment",
      "Service Adjustment",
      "Other Customer Credit",
    ];
    const items: AppAdvancedDropdownOption[] =
      creditRecords.length > 0
        ? creditRecords.map((r) => ({
            label: r.memoType,
            name: r.memoType,
            value: r.memoType,
            description: r.purpose,
          }))
        : defaultTypes.map((t) => ({ label: t, name: t, value: t }));

    if (
      values.creditMemoType &&
      !items.some((o) => o.value === values.creditMemoType)
    ) {
      items.unshift({
        label: values.creditMemoType,
        name: values.creditMemoType,
        value: values.creditMemoType,
      });
    }

    return items;
  }, [memoTypesQuery.data, values.creditMemoType]);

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
  // "Create Credit Memo" from a Sales Invoice opens /add?source=sales-invoice&siNo=...&partyCode=...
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
    setValues(createCreditMemoFormValues(existingRecord));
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
    const field = event.target.name as keyof CreditMemoFormValues;
    const value =
      field === "exchangeRate" || field === "amount"
        ? Number(event.target.value || 0)
        : event.target.value;

    updateHeaderField(field, value as CreditMemoFormValues[typeof field]);
  }

  function updateHeaderField<TKey extends keyof CreditMemoFormValues>(
    field: TKey,
    value: CreditMemoFormValues[TKey],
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
    field: CreditMemoAccountingEntryField,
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
          createCreditMemoAccountingEntry(current.accountingEntries.length + index + 1, {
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
        accountingEntries: renumberCreditMemoAccountingEntries(
          nextEntries.length > 0
            ? nextEntries
            : [createCreditMemoAccountingEntry(1)],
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
        createCreditMemoAccountingEntry(insertIndex + 1, {
          partyCode: current.partyCode,
          partyName: current.partyName,
          particulars: current.remarks,
          refNo: current.referenceNo,
        }),
      );

      return {
        ...current,
        accountingEntries: renumberCreditMemoAccountingEntries(nextEntries),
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
        id: `cm-entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      });

      return {
        ...current,
        accountingEntries: renumberCreditMemoAccountingEntries(nextEntries),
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
        accountingEntries: renumberCreditMemoAccountingEntries(nextEntries),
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
        accountingEntries: renumberCreditMemoAccountingEntries(
          nextEntries.length > 0 ? nextEntries : [createCreditMemoAccountingEntry(1)],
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

    const nextErrors = validateCreditMemoForm(values);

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
        await store.updateRecord(updateCreditMemoFromForm(existingRecord, pendingSaveValues));
      } else {
        await store.addRecord(createCreditMemoFromForm(pendingSaveValues));
      }

      router.push(CreditMemoHref);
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
    toast.success("Credit memo cancelled.");
    setIsCancelDialogOpen(false);
    router.push(CreditMemoHref);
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
  entry: CreditMemoFormValues["accountingEntries"][number],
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
  entry: CreditMemoFormValues["accountingEntries"][number],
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
  entry: CreditMemoFormValues["accountingEntries"][number],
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

function getActionMode(pathname: string): CreditMemoActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}

function normalizeAccountingEntryUpdate<
  TField extends CreditMemoAccountingEntryField,
>(
  entry: CreditMemoFormValues["accountingEntries"][number],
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
