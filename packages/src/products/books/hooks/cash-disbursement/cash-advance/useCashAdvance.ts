"use client";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { applyCashAdvanceTransactionPrefill } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import { useSearchParams } from "next/navigation";
import { applyCashAdvanceAssistantPrefill } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceAssistantPrefillData";
import { TakeAiAssistantCashAdvancePrefill } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";

import { applyCashAdvanceTypeAccount } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceAccountData";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchJournalVouchers } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { recordOwnApprovalAfterSave } from "@gr8books/frontend/products/books/hooks/approval-management/recordOwnApprovalAfterSave";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import {
  createCashAdvanceJournalReferenceRow,
  findCashAdvanceReimbursementJournal,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ReceiptText } from "lucide-react";
import {
  createBlankCashAdvanceAccountingEntry,
  createCashAdvanceFormValues,
  createCashAdvanceFormValuesFromRecord,
  formatCashAdvanceAmount,
  syncCashAdvanceRemarks,
  withCashAdvanceRemarksFallback,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import {
  getModuleStatusMetricIcon,
  getModuleStatusMetricIconClassName,
} from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import type { ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatPartOfTotalPercentage } from "@gr8books/frontend/shared/utils/percentage.util";
import {
  CashAdvanceActionModes,
  CashAdvanceAllStatusFilter,
  CashAdvanceDefaultColumnOrder,
  CashAdvanceDefaultColumnVisibility,
  CashAdvanceDefaultSorting,
  CashAdvanceOverviewColumnWidths,
  CashAdvanceStatusFilters,
  CashAdvanceStatuses,
  CashAdvanceTablePreferencesModuleKey,
  CashAdvanceTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";

import type { CashAdvanceStatus } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type {
  CashAdvanceAccountingEntry,
  CashAdvanceActionMode,
  CashAdvanceEmployeeOption,
  CashAdvanceFormErrors,
  CashAdvanceFormValues,
  CashAdvanceRecord,
  CashAdvanceStoreState,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import {
  getCashAdvanceLimitFieldError,
  getCashAdvanceLimitSubmissionError,
  getCashAdvanceLimitWarning,
  validateCashAdvanceForm,
} from "@gr8books/frontend/products/books/validations/cash-disbursement/cash-advance/CashAdvanceValidation";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import {
  createCashAdvanceApi,
  deleteCashAdvanceApi,
  fetchCashAdvanceById,
  fetchCashAdvanceEmployeeBalances,
  CashAdvanceLimitErrorCodes,
  getCashAdvanceLimitError,
  fetchCashAdvanceList,
  fetchCashAdvancePartyOptions,
  fetchNextCashAdvanceTransactionNo,
  updateCashAdvanceApi,
  updateCashAdvanceStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { closeCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { useBankMasterfileStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { buildCashAdvanceLimitSummary } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceLimitData";
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";

const EmptyCashAdvances: CashAdvanceRecord[] = [];

export function useCashAdvanceReimbursementReference(
  referenceText: string,
  summary: SettlementSummary | null | undefined,
  enabled: boolean,
) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const journalNo =
    referenceText
      .split(/[;,]/)
      .map((reference) => reference.trim())
      .find((reference) => /^JV:/i.test(reference))
      ?.slice(3)
      .trim() ?? "";
  const linkedJournal = enabled ? findCashAdvanceReimbursementJournal(summary, journalNo) : undefined;
  const journalQuery = useQuery({
    queryKey: [...JournalVoucherQueryKeys.lists(companyId, branchUnitId), "reimbursement-reference", journalNo],
    enabled: enabled && companyId !== null && Boolean(journalNo) && !linkedJournal,
    queryFn: async () => {
      const { records } = await fetchJournalVouchers({ branchUnitId, search: journalNo, status: "Posted", limit: 100 });
      const matches = records.filter((record) => record.transactionNo.trim().toUpperCase() === journalNo.toUpperCase());
      if (matches.length !== 1) return null;
      const record = matches[0];
      return { id: record.id, number: record.transactionNo, documentDate: record.documentDate, amount: record.totalDebit ?? null };
    },
  });
  const journal = linkedJournal ?? journalQuery.data;
  const row = journal
    ? createCashAdvanceJournalReferenceRow(journal)
    : journalNo
      ? { moduleRefNo: journalNo, sourceModule: "Journal Voucher" }
      : undefined;
  return {
    row: enabled ? row : undefined,
    isLoading: journalQuery.isLoading,
    isError: journalQuery.isError,
    refetch: journalQuery.refetch,
  };
}

export function useCashAdvanceClosure(recordId: string | undefined, onClosed?: () => Promise<void>) {
  const queryClient = useQueryClient();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const closeMutation = useMutation({
    mutationFn: closeCashAdvanceSettlement,
    onSuccess: async () => {
      setIsConfirmOpen(false);
      toast.success("Cash Advance closed.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.all() }),
        queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.cashAdvancePartyOptions() }),
        queryClient.invalidateQueries({ queryKey: WorkspaceAuditLogQueryKeys.records() }),
        onClosed?.(),
      ]).catch(() => toast.error("Cash Advance closed, but the screen could not refresh. Reload to see the updated balances."));
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not close the Cash Advance."));
    },
  });

  return {
    isConfirmOpen,
    isPending: closeMutation.isPending,
    requestClose: () => setIsConfirmOpen(true),
    cancelClose: () => {
      if (!closeMutation.isPending) setIsConfirmOpen(false);
    },
    confirmClose: () => {
      if (recordId && !closeMutation.isPending) closeMutation.mutate(recordId);
    },
  };
}

export function useCashAdvanceStore<TSelected = CashAdvanceStoreState>(selector?: (state: CashAdvanceStoreState) => TSelected) {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const queryKey = CashAdvanceQueryKeys.records(activeCompanyId);
  const entriesQuery = useQuery({
    queryKey,
    queryFn: async () => {
      try {
        const response = await fetchCashAdvanceList();
        return response.data ?? [];
      } catch (caughtError) {
        toast.error(getApiErrorMessage(caughtError, "Could not load Cash Advance records."));
        return [];
      }
    },
    enabled: activeCompanyId !== null,
  });
  const entries = entriesQuery.data ?? EmptyCashAdvances;

  const refreshRecords = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
  }, [queryClient]);

  const updateStatusMutation = useMutation({
    mutationFn: ({ record, status, reason }: { record: CashAdvanceRecord; status: CashAdvanceStatus; reason?: string }) =>
      updateCashAdvanceStatusApi(record.id, status, reason),
    onSuccess: (updatedRecord, { status }) => {
      queryClient.setQueryData<CashAdvanceRecord[]>(queryKey, (current = []) =>
        current.map((record) => (record.id === updatedRecord.id ? updatedRecord : record)),
      );
      refreshRecords();
      toast.success(`Cash Advance Marked as ${updatedRecord.status ?? status}.`);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not update the Cash Advance status."));
    },
  });

  const deleteEntryMutation = useMutation({
    mutationFn: (record: CashAdvanceRecord) => deleteCashAdvanceApi(record.id),
    onSuccess: (_, record) => {
      queryClient.setQueryData<CashAdvanceRecord[]>(queryKey, (current = []) => current.filter((item) => item.id !== record.id));
      refreshRecords();
      toast.success("Cash Advance Draft Deleted.");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not delete Cash Advance draft."));
    },
  });

  const updateEntryStatus = useCallback(
    (record: CashAdvanceRecord, status: CashAdvanceStatus, reason?: string) => updateStatusMutation.mutate({ record, status, reason }),
    [updateStatusMutation],
  );

  const deleteEntry = useCallback((record: CashAdvanceRecord) => deleteEntryMutation.mutate(record), [deleteEntryMutation]);

  const state = useMemo<CashAdvanceStoreState>(
    () => ({
      deleteEntry,
      entries,
      isLoading: entriesQuery.isLoading,
      lastSyncedAt: entriesQuery.dataUpdatedAt,
      refreshRecords,
      updateEntryStatus,
    }),
    [deleteEntry, entries, entriesQuery.dataUpdatedAt, entriesQuery.isLoading, refreshRecords, updateEntryStatus],
  );

  return selector ? selector(state) : (state as TSelected);
}

export function useCashAdvanceActionForm(mode: CashAdvanceActionMode, recordId?: string, onSaved?: (record: CashAdvanceRecord) => void) {
  const queryClient = useQueryClient();
  const transactionCurrency = useTransactionCurrency();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode("CA", activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const hasApprovalSetup = useHasActiveApprovalWorkflow("CA");
  const accessToken = useAppStore((state) => state.accessToken);
  const profileQuery = useAuthProfileQuery({ accessToken, enabled: mode === CashAdvanceActionModes.Add });
  const paymentTypes = usePaymentTypeStore((state) => state.paymentTypes);
  const banks = useBankMasterfileStore((state) => state.banks);
  const partyOptionsQuery = useQuery({
    queryKey: PartyManagementQueryKeys.cashAdvancePartyOptions(),
    queryFn: fetchCashAdvancePartyOptions,
    enabled: mode !== CashAdvanceActionModes.View,
  });
  const [loadedRecord, setLoadedRecord] = useState<CashAdvanceRecord | null>(null);
  const [values, setValues] = useState<CashAdvanceFormValues>(() => createCashAdvanceFormValues(transactionCurrency.baseCurrencyCode));
  const hasEditedCurrencyRef = useRef(false);
  const isSubmittingRef = useRef(false);
  const [isLoading, setIsLoading] = useState(mode !== CashAdvanceActionModes.Add && Boolean(recordId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<CashAdvanceFormErrors>({});
  const [initialValues, setInitialValues] = useState(values);
  const defaultPartyAppliedRef = useRef(false);
  const rawIsDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const isDirty = mode === CashAdvanceActionModes.Add ? hasModuleDraftChanges(values, initialValues, ["transNo"]) : rawIsDirty;
  // Employee and Cash Advance Type balances come from the backend (same rules as the submission check):
  // pending requests count in full; posted ones count unreleased commitment plus unsettled released balance.
  const recipientCode = values.partyCode.trim();
  const balancePartyCodes = useMemo(() => (recipientCode ? [recipientCode] : []), [recipientCode]);
  const employeeBalancesQuery = useQuery({
    queryKey: CashAdvanceQueryKeys.employeeBalances(
      activeCompanyId,
      activeBranchId,
      values.cashAdvanceTypeId ?? "",
      balancePartyCodes,
      recordId,
    ),
    queryFn: () =>
      fetchCashAdvanceEmployeeBalances({
        partyCodes: balancePartyCodes,
        cashAdvanceTypeId: values.cashAdvanceTypeId,
        branchUnitId: activeBranchId,
        excludeId: mode === CashAdvanceActionModes.Add ? undefined : recordId,
      }),
    enabled: mode !== CashAdvanceActionModes.View && balancePartyCodes.length > 0,
  });
  const limitBalances = employeeBalancesQuery.data?.find((row) => row.partyCode === recipientCode) ?? null;
  const limitSummary = useMemo(
    () => (limitBalances ? buildCashAdvanceLimitSummary(limitBalances, values.amount, values.exchangeRate) : null),
    [limitBalances, values.amount, values.exchangeRate],
  );
  const formatLimitMoney = useCallback(
    (value: number) => formatCurrency(value, limitSummary?.currencyCode ?? "PHP"),
    [limitSummary?.currencyCode],
  );
  const limitWarning = getCashAdvanceLimitWarning(limitSummary, formatLimitMoney);
  // Set when the submitter confirms the over-limit warning; consumed by the next save attempt.
  const overLimitAcknowledgedRef = useRef(false);
  const [limitAcknowledgement, setLimitAcknowledgement] = useState<{ message: string; confirm: () => Promise<unknown> } | null>(null);
  const searchParams = useSearchParams();
  const isAssistantHandoff = searchParams.get("assistant") === "1";
  const draft = useModuleDraft({
    // An assistant handoff is source-driven like Copy From: the user's own Add draft is neither restored over
    // the chat's values nor overwritten by them.
    enabled: mode !== CashAdvanceActionModes.View && !(mode === CashAdvanceActionModes.Add && isAssistantHandoff),
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-disbursement:cash-advance", recordId }),
    setValues,
    values,
  });

  const defaultParty = useMemo(() => {
    const activeParty = profileQuery.data?.activeCompanyId === activeCompanyId ? profileQuery.data?.activeParty : null;
    const employees = partyOptionsQuery.data?.filter((party) => party.partyTypes?.some((type) => type.toLowerCase() === "employee")) ?? [];
    if (activeParty) {
      const matchedParty = employees.find((party) => party.partyId === activeParty.partyId);
      if (matchedParty?.partyName.trim().toLowerCase() === profileQuery.data?.user.name.trim().toLowerCase()) return matchedParty;
    }
    if (!profileQuery.data?.user.name) return null;
    const emailMatches = employees.filter(
      (party) => party.email?.trim().toLowerCase() === profileQuery.data.user.email.trim().toLowerCase(),
    );
    const matchingParties = emailMatches.length
      ? emailMatches
      : employees.filter((party) => party.partyName.trim().toLowerCase() === profileQuery.data.user.name.trim().toLowerCase());
    return matchingParties.length === 1 &&
      matchingParties[0].partyName.trim().toLowerCase() === profileQuery.data.user.name.trim().toLowerCase()
      ? matchingParties[0]
      : null;
  }, [activeCompanyId, profileQuery.data, partyOptionsQuery.data]);

  const currentUserName = profileQuery.data?.user.name.trim() ?? "";
  useEffect(() => {
    if (mode !== CashAdvanceActionModes.Add || !currentUserName) return;
    const applyRequestor = (current: CashAdvanceFormValues) =>
      current.requestorName.trim() ? current : { ...current, requestorName: currentUserName };
    setValues(applyRequestor);
    setInitialValues(applyRequestor);
  }, [currentUserName, mode]);

  // The signed-in employee is the default Requestor and, until changed, the Advance Recipient.
  function applyDefaultParty(current: CashAdvanceFormValues) {
    if (
      !defaultParty ||
      current.requestorName.trim().toLowerCase() !== defaultParty.partyName.trim().toLowerCase() ||
      current.requestorCode ||
      current.partyCode
    )
      return current;
    return {
      ...current,
      requestorCode: defaultParty.partyCode,
      partyCode: defaultParty.partyCode,
      partyName: defaultParty.partyName,
      cashAdvanceBalance: defaultParty.availableCashAdvance,
      cashAdvanceLimit: defaultParty.cashAdvanceLimit,
      responsibilityCenter: current.responsibilityCenter || defaultParty.defaultResponsibilityCenterName,
    };
  }

  useEffect(() => {
    if (mode !== CashAdvanceActionModes.Add || defaultPartyAppliedRef.current || !defaultParty) return;
    defaultPartyAppliedRef.current = true;
    setValues(applyDefaultParty);
    setInitialValues(applyDefaultParty);
  }, [mode, defaultParty]);

  const refreshNextTransactionNo = useCallback(async () => {
    try {
      const nextTransNo = await fetchNextCashAdvanceTransactionNo(activeBranchId ?? undefined);

      if (nextTransNo) {
        setValues((current) => ({ ...current, transNo: nextTransNo }));
        setInitialValues((current) => ({ ...current, transNo: nextTransNo }));
      }
    } catch {
      // Keep the current add form if the number endpoint is temporarily unavailable.
    }
  }, [activeBranchId]);

  useEffect(() => {
    if (mode !== CashAdvanceActionModes.Add) {
      return;
    }

    queueMicrotask(() => void refreshNextTransactionNo());
  }, [mode, refreshNextTransactionNo]);

  useEffect(() => {
    if (mode === CashAdvanceActionModes.Add) {
      return;
    }

    if (!recordId) {
      return;
    }

    let isMounted = true;
    queueMicrotask(() => {
      if (!isMounted) {
        return;
      }

      setIsLoading(true);
      fetchCashAdvanceById(recordId)
        .then((record) => {
          if (!isMounted) {
            return;
          }

          const nextValues = createCashAdvanceFormValuesFromRecord(record);
          setLoadedRecord(record);
          setValues(nextValues);
          setInitialValues(nextValues);
        })
        .catch(() => {
          if (isMounted) {
            setLoadedRecord(null);
          }
        })
        .finally(() => {
          if (isMounted) {
            setIsLoading(false);
          }
        });
    });

    return () => {
      isMounted = false;
    };
  }, [mode, recordId]);

  useEffect(() => {
    if (mode !== CashAdvanceActionModes.Add || !transactionCurrency.isBaseCurrencyResolved || hasEditedCurrencyRef.current) {
      return;
    }

    setValues((current) => ({
      ...current,
      currency: transactionCurrency.baseCurrencyCode,
      exchangeRate: "1.00",
    }));
    setInitialValues((current) => ({
      ...current,
      currency: transactionCurrency.baseCurrencyCode,
      exchangeRate: "1.00",
    }));
  }, [mode, transactionCurrency.baseCurrencyCode, transactionCurrency.isBaseCurrencyResolved]);

  function updateField<Key extends keyof CashAdvanceFormValues>(key: Key, value: CashAdvanceFormValues[Key]) {
    setValues((current) => (key === "remarks" ? syncCashAdvanceRemarks(current, String(value)) : { ...current, [key]: value }));
    if (key in errors) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
  }

  function selectRequestor(party: {
    partyName: string;
    partyCode?: string;
    partyTypes?: string[];
    availableCashAdvance?: string;
    cashAdvanceLimit?: string;
    defaultResponsibilityCenterName?: string;
    defaultPaymentTypeId?: string;
    defaultPaymentTypeName?: string;
    defaultBankAccountId?: string;
    defaultBank?: string;
    defaultBankAccountNo?: string;
  }) {
    const paymentType = paymentTypes.find(
      (record) => record.id === party.defaultPaymentTypeId || record.paymentType === party.defaultPaymentTypeName,
    );
    const paymentMethod = paymentType?.paymentType ?? party.defaultPaymentTypeName ?? "";
    const usesBank = paymentType?.type === "Check" || paymentType?.type === "Debit Memo" || paymentType?.type === "Bank Transfer";
    const bank = usesBank ? banks.find((record) => record.id === party.defaultBankAccountId) : undefined;
    const isBankTransfer = paymentType?.type === "Bank Transfer";
    setValues((current) => {
      const findEmployee = (code?: string) =>
        partyOptionsQuery.data?.find(
          (option) => option.partyCode === code && option.partyTypes?.some((type) => type.toLowerCase() === "employee"),
        );
      const nextEmployee =
        findEmployee(party.partyCode) ??
        (party.partyCode && party.partyTypes?.some((type) => type.toLowerCase() === "employee")
          ? {
              ...party,
              partyCode: party.partyCode,
              availableCashAdvance: party.availableCashAdvance ?? "",
              cashAdvanceLimit: party.cashAdvanceLimit ?? "",
              defaultResponsibilityCenterName: party.defaultResponsibilityCenterName ?? "",
            }
          : undefined);
      // The recipient follows the requestor until someone else is picked as the Advance Recipient.
      const recipientFollowsRequestor = !current.partyCode || current.partyCode === current.requestorCode;
      const previousEmployee = findEmployee(current.partyCode);
      const recipient =
        recipientFollowsRequestor && nextEmployee
          ? {
              partyCode: nextEmployee.partyCode,
              partyName: nextEmployee.partyName,
              cashAdvanceBalance: nextEmployee.availableCashAdvance,
              cashAdvanceLimit: nextEmployee.cashAdvanceLimit,
              responsibilityCenter:
                !current.responsibilityCenter || current.responsibilityCenter === previousEmployee?.defaultResponsibilityCenterName
                  ? nextEmployee.defaultResponsibilityCenterName
                  : current.responsibilityCenter,
            }
          : {};
      return {
        ...current,
        ...recipient,
        requestorName: party.partyName,
        requestorCode: party.partyCode ?? "",
        paymentMethod,
        fromBankId: bank?.id ?? "",
        fromAccountNo: bank?.accountNumber ?? "",
        toBank: isBankTransfer ? (party.defaultBank ?? "") : "",
        toAccountNo: isBankTransfer ? (party.defaultBankAccountNo ?? "") : "",
      };
    });
    setErrors((current) => ({ ...current, requestorName: undefined }));
  }

  function selectRecipient(employee: CashAdvanceEmployeeOption | null, previous?: CashAdvanceEmployeeOption) {
    setValues((current) => {
      const keepCenter = current.responsibilityCenter && current.responsibilityCenter !== previous?.defaultResponsibilityCenterName;
      return {
        ...current,
        partyCode: employee?.partyCode ?? "",
        partyName: employee?.partyName ?? "",
        // Replaced by the backend balance once it loads.
        cashAdvanceBalance: employee?.cashAdvanceBalance ?? "",
        cashAdvanceLimit: employee?.cashAdvanceLimit ?? "",
        responsibilityCenter: keepCenter ? current.responsibilityCenter : (employee?.defaultResponsibilityCenterName ?? ""),
      };
    });
    setErrors((current) => ({ ...current, partyCode: undefined, partyName: undefined }));
  }

  /** A party created from the Advance Recipient drawer. */
  function setRecipient(
    recipient: Pick<CashAdvanceFormValues, "partyCode" | "partyName" | "cashAdvanceBalance" | "cashAdvanceLimit" | "responsibilityCenter">,
  ) {
    setValues((current) => ({
      ...current,
      ...recipient,
      responsibilityCenter: current.responsibilityCenter || recipient.responsibilityCenter,
    }));
    setErrors((current) => ({ ...current, partyCode: undefined, partyName: undefined }));
  }

  function updateAutomaticDueDate(dueDate: string) {
    const applyDueDate = (current: CashAdvanceFormValues) =>
      current.liquidationDueDate === dueDate ? current : { ...current, liquidationDueDate: dueDate };
    setValues(applyDueDate);
    if (mode === CashAdvanceActionModes.Add && !isDirty) setInitialValues(applyDueDate);
  }

  function syncAccountFromDisbursementType(disbursementTypeId: string, accountCode: string, accountTitle: string) {
    const applyAccount = (current: CashAdvanceFormValues) =>
      applyCashAdvanceTypeAccount(current, { disbursementTypeId, accountCode, accountTitle });
    setValues(applyAccount);
    if (mode === CashAdvanceActionModes.Add && !isDirty) setInitialValues(applyAccount);
  }

  function updateAccountingEntries(accountingEntries: CashAdvanceAccountingEntry[]) {
    setValues((current) => ({
      ...current,
      accountingEntries: (accountingEntries.length ? accountingEntries : [createBlankCashAdvanceAccountingEntry()]).map((entry) =>
        entry.particulars?.trim() ? entry : withCashAdvanceRemarksFallback(entry, current.remarks),
      ),
    }));
  }

  function addAccountingEntries(count = 1) {
    updateAccountingEntries([...values.accountingEntries, ...Array.from({ length: count }, () => createBlankCashAdvanceAccountingEntry())]);
  }

  async function updateCurrency(currencyCode: string) {
    hasEditedCurrencyRef.current = true;
    updateField("currency", currencyCode);

    try {
      const exchangeRate = await transactionCurrency.loadExchangeRate(currencyCode);

      if (exchangeRate != null) {
        updateField("exchangeRate", formatLoadedExchangeRate(exchangeRate));
      }
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not load the exchange rate for the selected currency."));
    }
  }

  async function submitEntry(status: CashAdvanceStatus = CashAdvanceStatuses.ForApproval) {
    return Boolean(await saveEntry(status));
  }

  async function saveForWorkflow(status: CashAdvanceStatus) {
    return saveEntry(status, false);
  }

  async function saveEntry(status: CashAdvanceStatus, notifySaved = true, acknowledged = false) {
    if (mode === CashAdvanceActionModes.View || isSubmittingRef.current) return false;
    if (mode === CashAdvanceActionModes.Edit && !isDirty && status === loadedRecord?.status) {
      if (!notifySaved) return loadedRecord;
      toast.error("No changes to save.");
      return false;
    }
    const releaseSubmitLock = acquireModuleActionLock(`cash-disbursement:cash-advance:submit:${mode}:${recordId ?? values.transNo}`);
    if (!releaseSubmitLock) return false;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    const nextValues = { ...values, status };
    const shouldValidate = status !== CashAdvanceStatuses.Draft;
    const nextErrors = shouldValidate ? validateCashAdvanceForm(nextValues) : {};

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please Fill Up the Required Fields!");
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return false;
    }
    const limitError = shouldValidate ? getCashAdvanceLimitSubmissionError(limitSummary, formatLimitMoney) : null;
    if (limitError) {
      setErrors({ amount: getCashAdvanceLimitFieldError(limitSummary) ?? limitError });
      toast.error(limitError);
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return false;
    }

    setErrors({});
    const overLimitAcknowledged = acknowledged || overLimitAcknowledgedRef.current;
    overLimitAcknowledgedRef.current = false;

    try {
      const apiOptions = { branchUnitId: activeBranchId ?? undefined, overLimitAcknowledged };
      // The saving user who is the current approver records that approval now.
      const nextRecord = await recordOwnApprovalAfterSave(
        loadedRecord && (mode === CashAdvanceActionModes.Edit || !notifySaved)
          ? await updateCashAdvanceApi(loadedRecord.id, nextValues, apiOptions)
          : await createCashAdvanceApi(nextValues, apiOptions),
        "CA", fetchCashAdvanceById, activeBranchId,
      );
      const refreshedValues = createCashAdvanceFormValuesFromRecord(nextRecord);
      setLoadedRecord(nextRecord);
      setValues(refreshedValues);
      setInitialValues(refreshedValues);
      // A workflow save keeps an Add page open on the saved record; stop autosaving so later
      // edits are not stored under the shared Add key.
      if (mode === CashAdvanceActionModes.Add) draft.suspend();
      else draft.clearDraft();
      queryClient.setQueryData<CashAdvanceRecord[]>(CashAdvanceQueryKeys.records(activeCompanyId), (current = []) => [
        nextRecord,
        ...current.filter((record) => record.id !== nextRecord.id),
      ]);
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      toast.success(
        status === CashAdvanceStatuses.Draft
          ? "Cash Advance Saved as Draft."
          : nextRecord.limitEvaluation?.flagged
            ? "Cash Advance submitted with a limit exception and flagged for approval."
            : mode === CashAdvanceActionModes.Edit
              ? "Cash Advance Updated."
              : "Cash Advance Saved.",
      );
      if (notifySaved) onSaved?.(nextRecord);
      return nextRecord;
    } catch (error: unknown) {
      if (handleLimitError(error, () => saveEntry(status, notifySaved, true))) return false;
      toast.error(getApiErrorMessage(error, "Could not save the Cash Advance. Please try again."));
      return false;
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
    }
  }

  /** Limit rejections from the backend: blocking ones mark the amount; a warning asks the submitter to confirm and retry. */
  function handleLimitError(error: unknown, retryAcknowledged: () => Promise<unknown>) {
    const limitError = getCashAdvanceLimitError(error);
    if (!limitError) return false;
    void employeeBalancesQuery.refetch();
    if (limitError.code === CashAdvanceLimitErrorCodes.acknowledgementRequired) {
      setLimitAcknowledgement({ message: limitError.message, confirm: retryAcknowledged });
      return true;
    }
    setErrors({ amount: limitError.message });
    toast.error(limitError.message);
    return true;
  }

  function acknowledgeOverLimit() {
    overLimitAcknowledgedRef.current = true;
  }

  async function confirmLimitAcknowledgement() {
    const pending = limitAcknowledgement;
    setLimitAcknowledgement(null);
    await pending?.confirm();
  }

  async function updateEntryStatus(status: CashAdvanceStatus, reason?: string, acknowledged = false) {
    if (!loadedRecord) {
      return;
    }
    const releaseActionLock = acquireModuleActionLock(`cash-disbursement:cash-advance:status:${loadedRecord.id}:${status}`);
    if (!releaseActionLock) return;

    try {
      const nextRecord = await updateCashAdvanceStatusApi(loadedRecord.id, status, reason, acknowledged);
      const nextValues = createCashAdvanceFormValuesFromRecord(nextRecord);
      setLoadedRecord(nextRecord);
      setValues(nextValues);
      setInitialValues(nextValues);
      toast.success(
        nextRecord.limitEvaluation?.flagged
          ? "Cash Advance submitted with a limit exception and flagged for approval."
          : `Cash Advance Marked as ${nextRecord.status ?? status}.`,
      );
    } catch (error: unknown) {
      if (handleLimitError(error, () => updateEntryStatus(status, reason, true))) return;
      toast.error(getApiErrorMessage(error, "Could not update the Cash Advance. Please try again."));
    } finally {
      releaseActionLock();
    }
  }

  async function reloadRecord() {
    if (!loadedRecord) return;
    const nextRecord = await fetchCashAdvanceById(loadedRecord.id);
    const nextValues = createCashAdvanceFormValuesFromRecord(nextRecord);
    setLoadedRecord(nextRecord);
    setValues(nextValues);
    setInitialValues(nextValues);
  }

  function validateEntry(status: CashAdvanceStatus = CashAdvanceStatuses.ForApproval): boolean {
    if (mode === CashAdvanceActionModes.View || isSubmittingRef.current) return false;
    if (mode === CashAdvanceActionModes.Edit && !isDirty && status === loadedRecord?.status) {
      toast.error("No changes to save.");
      return false;
    }
    const nextValues = { ...values, status };
    const shouldValidate = status !== CashAdvanceStatuses.Draft;
    const nextErrors = shouldValidate ? validateCashAdvanceForm(nextValues) : {};

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please Fill Up the Required Fields!");
      return false;
    }
    const limitError = shouldValidate ? getCashAdvanceLimitSubmissionError(limitSummary, formatLimitMoney) : null;
    if (limitError) {
      setErrors({ amount: getCashAdvanceLimitFieldError(limitSummary) ?? limitError });
      toast.error(limitError);
      return false;
    }
    return true;
  }

  function resetAddValuesWithNextTransactionNo() {
    const nextValues = applyDefaultParty({
      ...createCashAdvanceFormValues(transactionCurrency.baseCurrencyCode),
      requestorName: currentUserName,
    });
    setValues(nextValues);
    setInitialValues(nextValues);
    setErrors({});
    void refreshNextTransactionNo();
  }

  function discardDraft() {
    draft.clearDraft();

    if (mode === CashAdvanceActionModes.Add) {
      void resetAddValuesWithNextTransactionNo();
      return;
    }

    draft.discardDraft();
  }

  useCashProcessAssistantPrefill("CA", mode === CashAdvanceActionModes.Add, setValues, applyCashAdvanceTransactionPrefill);
  // Guided chat handoff (`?assistant=1`): recipient, type, amount, purpose, Project and Responsibility Center.
  const assistantRequestId = searchParams.get("assistantRequest");
  useEffect(() => {
    if (mode !== CashAdvanceActionModes.Add || !isAssistantHandoff) return;
    const prefill = TakeAiAssistantCashAdvancePrefill();
    if (prefill) setValues((current) => applyCashAdvanceAssistantPrefill(current, prefill));
  }, [mode, isAssistantHandoff, assistantRequestId]);
  return {
    isTransactionNumberManual,
    limitSummary,
    limitWarning,
    // A new employee/type key has no data yet, so stale values are never shown as current.
    isLimitSummaryLoading: employeeBalancesQuery.isLoading,
    isLimitSummaryError: employeeBalancesQuery.isError,
    acknowledgeOverLimit,
    limitAcknowledgement: limitAcknowledgement?.message ?? null,
    confirmLimitAcknowledgement,
    dismissLimitAcknowledgement: () => setLimitAcknowledgement(null),
    reloadRecord,
    discardDraft,
    errors,
    hasApprovalSetup,
    hasDiscardableChanges: isDirty,
    saveDraft: draft.saveDraft,
    currencyOptions: transactionCurrency.currencyOptions,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    isLoading,
    isSubmitting,
    isRecordMissing: mode !== CashAdvanceActionModes.Add && !isLoading && !loadedRecord,
    record: loadedRecord,
    submitEntry,
    saveForWorkflow,
    addAccountingEntries,
    updateAccountingEntries,
    syncAccountFromDisbursementType,
    updateEntryStatus,
    updateField,
    selectRequestor,
    selectRecipient,
    setRecipient,
    updateAutomaticDueDate,
    updateCurrency,
    validateEntry,
    values,
  };
}

export function useCashAdvanceTable(records: CashAdvanceRecord[]) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [query, setQueryState] = useState("");
  const [amountRange, setAmountRangeState] = useState<AmountRangeValue>({
    from: "",
    to: "",
  });
  const [dateRange, setDateRangeState] = useState<DateRangeValue>({
    from: "",
    to: "",
  });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: CashAdvanceDefaultColumnOrder,
    defaultColumnVisibility: CashAdvanceDefaultColumnVisibility,
    defaultSorting: CashAdvanceDefaultSorting,
    moduleKey: CashAdvanceTablePreferencesModuleKey,
    storageKey: CashAdvanceTablePreferencesStorageKey,
  });
  const [statusFilter, setStatusFilterState] = useState<(typeof CashAdvanceStatusFilters)[number]>(CashAdvanceAllStatusFilter);
  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return records.filter((record) => {
      const matchesStatus = statusFilter === CashAdvanceAllStatusFilter || record.status === statusFilter;
      const matchesDateRange =
        (!dateRange.from || record.documentDate >= dateRange.from) && (!dateRange.to || record.documentDate <= dateRange.to);
      const matchesAmountRange =
        (!amountRange.from || record.amount >= Number(amountRange.from)) && (!amountRange.to || record.amount <= Number(amountRange.to));
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [
          record.transNo,
          record.partyCode,
          record.partyName,
          record.accountCode,
          record.accountTitle,
          record.costCenter,
          record.currency,
          record.exchangeRate,
          record.formValues?.currency,
          record.formValues?.exchangeRate,
          record.remarks,
          record.createdBy,
          record.updatedBy,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesStatus && matchesDateRange && matchesAmountRange && matchesQuery;
    });
  }, [amountRange, dateRange, query, records, statusFilter]);
  const columns = useMemo<ColumnDef<CashAdvanceRecord>[]>(
    () => [
      {
        accessorKey: "transNo",
        id: "transNo",
        header: "CA No.",
        size: CashAdvanceOverviewColumnWidths.transactionNumber,
        meta: { label: "CA No." },
      },
      {
        accessorKey: "documentDate",
        id: "documentDate",
        header: "Document Date",
        size: CashAdvanceOverviewColumnWidths.documentDate,
        meta: { label: "Document Date" },
      },
      {
        accessorKey: "partyName",
        id: "partyName",
        header: "Requestor Name",
        size: CashAdvanceOverviewColumnWidths.partyName,
        meta: { label: "Requestor Name" },
      },
      {
        accessorFn: (record) => record.currency ?? record.formValues?.currency ?? "PHP",
        id: "currency",
        header: "Currency",
        size: CashAdvanceOverviewColumnWidths.currency,
        meta: { label: "Currency" },
      },
      {
        accessorFn: (record) => record.exchangeRate ?? record.formValues?.exchangeRate ?? "1.00",
        id: "exchangeRate",
        header: "Exchange Rate",
        size: CashAdvanceOverviewColumnWidths.exchangeRate,
        meta: { label: "Exchange Rate" },
      },
      {
        accessorKey: "amount",
        id: "amount",
        header: "Total Amount",
        size: CashAdvanceOverviewColumnWidths.amount,
        meta: { label: "Total Amount" },
      },
      {
        accessorKey: "remarks",
        id: "remarks",
        header: "Remarks",
        size: CashAdvanceOverviewColumnWidths.remarks,
        meta: { label: "Remarks" },
      },
      {
        accessorKey: "createdBy",
        id: "createdBy",
        header: "Created By",
        size: CashAdvanceOverviewColumnWidths.auditUser,
        meta: { label: "Created By" },
      },
      {
        accessorKey: "createdAt",
        id: "createdAt",
        header: "Date Created",
        size: CashAdvanceOverviewColumnWidths.auditDate,
        sortingFn: "datetime",
        meta: { label: "Date Created" },
      },
      {
        accessorKey: "updatedBy",
        id: "updatedBy",
        header: "Updated By",
        size: CashAdvanceOverviewColumnWidths.auditUser,
        meta: { label: "Updated By" },
      },
      {
        accessorKey: "updatedAt",
        id: "updatedAt",
        header: "Date Modified",
        size: CashAdvanceOverviewColumnWidths.auditDate,
        sortingFn: "datetime",
        meta: { label: "Date Modified" },
      },
      {
        accessorKey: "status",
        id: "status",
        header: "Status",
        size: CashAdvanceOverviewColumnWidths.status,
        meta: { className: "text-center", label: "Status" },
      },
      {
        id: "actions",
        enableSorting: false,
        enableHiding: false,
        header: "Actions",
        size: CashAdvanceOverviewColumnWidths.actions,
        meta: { className: "text-center", label: "Actions" },
      },
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    columns,
    data: filteredRows,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      columnOrder: CashAdvanceDefaultColumnOrder,
      columnVisibility: CashAdvanceDefaultColumnVisibility,
      sorting: CashAdvanceDefaultSorting,
    },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    state: { columnOrder, columnVisibility, pagination, sorting },
  });

  function setAmountRange(value: AmountRangeValue) {
    setAmountRangeState(value);
    table.setPageIndex(0);
  }

  function setDateRange(value: DateRangeValue) {
    setDateRangeState(value);
    table.setPageIndex(0);
  }

  function setQuery(value: string) {
    setQueryState(value);
    table.setPageIndex(0);
  }

  const setStatusFilter = useCallback(
    (value: (typeof CashAdvanceStatusFilters)[number]) => {
      setStatusFilterState(value);
      table.setPageIndex(0);
    },
    [table],
  );

  function resetFilters() {
    setAmountRangeState({ from: "", to: "" });
    setDateRangeState({ from: "", to: "" });
    setQueryState("");
    setStatusFilterState(CashAdvanceAllStatusFilter);
    table.setPageIndex(0);
  }

  const statisticCards = useMemo<ModuleStatisticCardItem[]>(() => {
    const savedCount = records.filter((record) => record.status === CashAdvanceStatuses.Saved).length;
    const forApprovalCount = records.filter((record) => record.status === CashAdvanceStatuses.ForApproval).length;
    const draftCount = records.filter((record) => record.status === CashAdvanceStatuses.Draft).length;
    const disapprovedCount = records.filter((record) => record.status === CashAdvanceStatuses.Disapproved).length;
    const cancelledCount = records.filter((record) => record.status === CashAdvanceStatuses.Cancelled).length;

    return [
      {
        label: "Total Entries",
        value: records.length,
        summary: "All time",
        icon: ReceiptText,
        tone: "violet",
        isActive: statusFilter === CashAdvanceAllStatusFilter,
        onClick: () => setStatusFilter(CashAdvanceAllStatusFilter),
      },
      {
        label: CashAdvanceStatuses.Saved,
        value: savedCount,
        summary: formatPartOfTotalPercentage(savedCount, records.length),
        icon: getModuleStatusMetricIcon(CashAdvanceStatuses.Saved),
        iconClassName: getModuleStatusMetricIconClassName(CashAdvanceStatuses.Saved),
        tone: "emerald",
        isActive: statusFilter === CashAdvanceStatuses.Saved,
        onClick: () => setStatusFilter(CashAdvanceStatuses.Saved),
      },
      {
        label: CashAdvanceStatuses.ForApproval,
        value: forApprovalCount,
        summary: formatPartOfTotalPercentage(forApprovalCount, records.length),
        icon: getModuleStatusMetricIcon(CashAdvanceStatuses.ForApproval),
        iconClassName: getModuleStatusMetricIconClassName(CashAdvanceStatuses.ForApproval),
        tone: "amber",
        isActive: statusFilter === CashAdvanceStatuses.ForApproval,
        onClick: () => setStatusFilter(CashAdvanceStatuses.ForApproval),
      },
      {
        label: CashAdvanceStatuses.Draft,
        value: draftCount,
        summary: formatPartOfTotalPercentage(draftCount, records.length),
        icon: getModuleStatusMetricIcon(CashAdvanceStatuses.Draft),
        iconClassName: getModuleStatusMetricIconClassName(CashAdvanceStatuses.Draft),
        tone: "blue",
        isActive: statusFilter === CashAdvanceStatuses.Draft,
        onClick: () => setStatusFilter(CashAdvanceStatuses.Draft),
      },
      {
        label: CashAdvanceStatuses.Disapproved,
        value: disapprovedCount,
        summary: formatPartOfTotalPercentage(disapprovedCount, records.length),
        icon: getModuleStatusMetricIcon(CashAdvanceStatuses.Disapproved),
        iconClassName: getModuleStatusMetricIconClassName(CashAdvanceStatuses.Disapproved),
        tone: "red",
        isActive: statusFilter === CashAdvanceStatuses.Disapproved,
        onClick: () => setStatusFilter(CashAdvanceStatuses.Disapproved),
      },
      {
        label: CashAdvanceStatuses.Cancelled,
        value: cancelledCount,
        summary: formatPartOfTotalPercentage(cancelledCount, records.length),
        icon: getModuleStatusMetricIcon(CashAdvanceStatuses.Cancelled),
        iconClassName: getModuleStatusMetricIconClassName(CashAdvanceStatuses.Cancelled),
        tone: "slate",
        isActive: statusFilter === CashAdvanceStatuses.Cancelled,
        onClick: () => setStatusFilter(CashAdvanceStatuses.Cancelled),
      },
    ];
  }, [records, setStatusFilter, statusFilter]);

  return {
    amountRange,
    dateRange,
    query,
    resetFilters,
    setAmountRange,
    setDateRange,
    setQuery,
    setStatusFilter,
    statisticCards,
    statusFilter,
    table,
  };
}
