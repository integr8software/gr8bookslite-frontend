"use client";
import { ApproveOwnApprovalStep } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { PcfRfCountSheetModuleCode } from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { PcfRfCountSheetResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { useEmployeeLookup } from "@gr8books/frontend/products/books/hooks/parties/usePartyLookup";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundOptions";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetHref,
  PcfRfCountSheetStatusLabels,
  PcfRfTurnoverCountPurpose,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import {
  computePcfRfCountSheetTotals,
  createDefaultPcfRfCountSheetValues,
  createPcfRfCountSheetFormValues,
  isPcfRfCountSheetEditable,
  isPcfRfFundType,
  mergeDenominationRows,
  sumPcfRfAmounts,
  updateDenominationQuantity,
} from "@gr8books/frontend/products/books/data/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetData";
import {
  fetchPcfRfCountSheetById,
  fetchPcfRfCountSheetDuplicates,
  fetchPcfRfCountSheetSources,
  fetchPcfRfDenominations,
  fetchPcfRfSuggestedSheetNumber,
  savePcfRfCountSheet,
} from "@gr8books/frontend/products/books/services/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import type { FundReference } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import type {
  PcfRfCountSheetFormErrors,
  PcfRfCountPurpose,
  PcfRfCountSheetFormValues,
  PcfRfCountSheetFundType,
  PcfRfCountSheetPrintData,
  PcfRfCountSheetRecord,
  PcfRfCountSheetSaveStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { validatePcfRfCountSheetForm } from "@gr8books/frontend/products/books/validations/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";


const CountPurposes = ["REGULAR", "SURPRISE", PcfRfTurnoverCountPurpose, "CLOSURE"] as const satisfies readonly PcfRfCountPurpose[];

export function usePcfRfCountSheetFormPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const { recordId } = useParams<{ recordId?: string }>();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const isEdit = Boolean(recordId);
  const requestedFundType = searchParams.get("fundType");
  const initialFundType = isPcfRfFundType(requestedFundType) ? requestedFundType : "PETTY_CASH";

  const recordQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.record(recordId ?? "new"),
    queryFn: () => fetchPcfRfCountSheetById(recordId!),
    enabled: isEdit,
    retry: false,
  });
  const denominationsQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.denominations(activeCompanyId),
    queryFn: () => fetchPcfRfDenominations(),
    enabled: activeCompanyId !== null,
    staleTime: 10 * 60 * 1000,
  });
  const [values, setValues] = useState<PcfRfCountSheetFormValues>(() => createDefaultPcfRfCountSheetValues(initialFundType));
  const [loadedRecord, setLoadedRecord] = useState<PcfRfCountSheetRecord | null>(null);
  const [errors, setErrors] = useState<PcfRfCountSheetFormErrors>({});
  const [isManualNumbering, setIsManualNumbering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isDuplicateConfirmOpen, setIsDuplicateConfirmOpen] = useState(false);
  const [isSubmitConfirmOpen, setIsSubmitConfirmOpen] = useState(false);

  // Edit: load the saved sheet once.
  if (recordQuery.data && loadedRecord?.id !== recordQuery.data.id) {
    setLoadedRecord(recordQuery.data);
    setValues(createPcfRfCountSheetFormValues(recordQuery.data));
  }

  // Only Draft and Disapproved sheets can be edited; anything else opens read-only.
  const isReadOnlyRecord = Boolean(loadedRecord && !isPcfRfCountSheetEditable(loadedRecord.status));
  useEffect(() => {
    if (!loadedRecord || !isReadOnlyRecord) return;
    toast.error(`${PcfRfCountSheetStatusLabels[loadedRecord.status]} count sheets cannot be edited.`);
    router.replace(`${PcfRfCountSheetHref}/view/${loadedRecord.id}`);
  }, [isReadOnlyRecord, loadedRecord, router]);

  // Denomination rows follow the reference table; saved quantities are kept.
  const referenceDenominations = useMemo(
    () => (denominationsQuery.data?.denominations ?? []).map((row) => ({ value: row.value, kind: row.kind, label: row.label })),
    [denominationsQuery.data],
  );
  useEffect(() => {
    if (!denominationsQuery.data || (isEdit && !loadedRecord)) return;
    setValues((current) => ({ ...current, denominations: mergeDenominationRows(referenceDenominations, current.denominations) }));
  }, [denominationsQuery.data, isEdit, loadedRecord, referenceDenominations]);

  // Each fund type has its own sequence per branch, so the suggestion follows the selected type and the active branch.
  const sheetNumberQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.sheetNumber(activeCompanyId, activeBranchId, values.fundType),
    queryFn: () => fetchPcfRfSuggestedSheetNumber(values.fundType, activeBranchId ?? undefined),
    enabled: activeCompanyId !== null && (!isEdit || Boolean(loadedRecord)),
    retry: false,
  });
  const suggestedSheetNo = sheetNumberQuery.data?.sheetNo;
  useEffect(() => {
    const suggestion = sheetNumberQuery.data;
    if (!suggestion) return;
    setIsManualNumbering(suggestion.inputMode === "MANUAL");
    if (isEdit) return;
    // Manual numbering: the user types the number, and a refetch keeps what was typed. The server rejects a temporary
    // number on submit, so none is pre-filled; drafts still get their own temporary number from the server.
    setValues((current) => {
      const sheetNo = suggestion.inputMode === "MANUAL" ? (current.sheetNo.includes("TMP-") ? "" : current.sheetNo) : (suggestion.sheetNo ?? "");
      return sheetNo === current.sheetNo ? current : { ...current, sheetNo };
    });
  }, [isEdit, sheetNumberQuery.data, suggestedSheetNo]);

  // An editable sheet always shows the live pull at the Date and Time of Count; the server pulls again on save.
  const isLive = !isReadOnlyRecord && Boolean(values.fundId && values.countDate && values.countTime);
  const sourcesQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.sources(values.fundId, values.countDate, values.countTime),
    queryFn: () => fetchPcfRfCountSheetSources(values.fundId, values.countDate, values.countTime),
    enabled: isLive,
    refetchOnWindowFocus: true,
  });
  const onHandKeys = useMemo(() => new Set(values.onHandCheckKeys.map((key) => key.toUpperCase())), [values.onHandCheckKeys]);
  const checks = useMemo(
    () =>
      isLive
        ? (sourcesQuery.data?.checks ?? []).map((check) => ({ ...check, isOnHand: check.status === "RELEASED" && onHandKeys.has((check.key ?? "").toUpperCase()) }))
        : [],
    [isLive, onHandKeys, sourcesQuery.data],
  );
  const vouchers = useMemo(() => (isLive ? (sourcesQuery.data?.vouchers ?? []) : []), [isLive, sourcesQuery.data]);
  const settlementAdjustmentAmount = isLive ? (sourcesQuery.data?.settlementAdjustmentAmount ?? 0) : (values.settlementAdjustmentAmount ?? 0);
  const authorizedFundAmount = isLive ? (sourcesQuery.data?.authorizedAmount ?? 0) : values.authorizedFundAmount;

  // Warning only: another submitted count of the same fund on the same date (a custodian can hold several funds).
  const duplicatesQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.duplicates(values.fundType, values.fundId, values.countDate, values.id),
    queryFn: () => fetchPcfRfCountSheetDuplicates(values.fundType, values.fundId, values.countDate, values.id),
    enabled: Boolean(values.fundId && values.countDate) && !isReadOnlyRecord,
  });
  const duplicates = useMemo(() => duplicatesQuery.data ?? [], [duplicatesQuery.data]);

  const totals = useMemo(
    () =>
      computePcfRfCountSheetTotals({
        denominations: values.denominations,
        unreleasedChecks: sumPcfRfAmounts(checks.filter((check) => check.status !== "RELEASED")),
        outstandingVouchers: sumPcfRfAmounts(vouchers),
        checksOnHand: sumPcfRfAmounts(checks.filter((check) => check.isOnHand)),
        authorizedFundAmount,
        settlementAdjustmentAmount,
      }),
    [authorizedFundAmount, settlementAdjustmentAmount, checks, values.denominations, vouchers],
  );

  const setField = useCallback(<K extends keyof PcfRfCountSheetFormValues>(field: K, value: PcfRfCountSheetFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (field in current ? { ...current, [field]: undefined } : current));
  }, []);

  /** The fund type can change until the sheet is first saved; its number then comes from the other sequence. */
  const setFundType = useCallback(
    (fundType: PcfRfCountSheetFundType) => {
      if (values.id) return;
      setValues((current) => (current.fundType === fundType ? current : { ...current, fundType, sheetNo: "" }));
      setErrors((current) => ({ ...current, fundType: undefined }));
    },
    [values.id],
  );

  /** The counted fund gives the custodian and responsibility center (read-only); checks on hand are cleared. */
  const setFund = useCallback((fund: FundReference | null) => {
    setValues((current) => ({
      ...current,
      fundId: fund?.id ?? "",
      fundCode: fund?.fundCode ?? "",
      fundName: fund?.fundName ?? "",
      onHandCheckKeys: [],
      custodianPartyId: fund?.custodian.id ?? "",
      custodianCodeSnapshot: fund?.custodian.code ?? "",
      custodianNameSnapshot: fund?.custodian.name ?? "",
      responsibilityCenterId: fund?.responsibilityCenter.id ?? "",
      responsibilityCenterCode: fund?.responsibilityCenter.code ?? "",
      responsibilityCenterName: fund?.responsibilityCenter.name ?? "",
    }));
    setErrors((current) => ({ ...current, fundId: undefined }));
  }, []);

  // Opened from the AI Assistant: the fund (and, for a closing fund, the Closure purpose) preselected once.
  const requestedFundId = isEdit ? "" : searchParams.get("fundId") ?? "";
  const requestedCountPurpose = searchParams.get("countPurpose");
  const appliedFundIdRef = useRef("");
  const { funds: requestedFunds, isLoading: isRequestedFundLoading } = useFundOptions(
    { classification: initialFundType, statuses: ["ACTIVE", "SUSPENDED", "FOR_CLOSURE"] },
    Boolean(requestedFundId),
  );
  useEffect(() => {
    if (!requestedFundId || isRequestedFundLoading || appliedFundIdRef.current === requestedFundId) return;
    appliedFundIdRef.current = requestedFundId;
    const fund = requestedFunds.find((candidate) => candidate.id === requestedFundId);
    if (!fund) {
      toast.error("This fund can no longer be counted.");
      return;
    }
    setFund(fund);
    if (requestedCountPurpose && (CountPurposes as readonly string[]).includes(requestedCountPurpose)) {
      setValues((current) => ({ ...current, countPurpose: requestedCountPurpose as PcfRfCountPurpose }));
    }
  }, [requestedFundId, requestedCountPurpose, isRequestedFundLoading, requestedFunds, setFund]);

  // Turnover: the incoming custodian is an active employee other than the fund custodian (the server enforces both).
  const employees = useEmployeeLookup({}, { enabled: values.countPurpose === PcfRfTurnoverCountPurpose && !isReadOnlyRecord });
  const incomingCustodianOptions = useMemo(() => {
    const options = (employees.data ?? [])
      .filter((option) => option.partyId !== values.custodianPartyId && option.status?.toUpperCase() === "ACTIVE")
      .map((option) => ({ value: option.partyId, name: option.partyName, label: option.partyCode }));
    const saved = values.incomingCustodianPartyId;
    return saved && !options.some((option) => option.value === saved) ? [{ value: saved, name: values.incomingCustodianName || "Selected" }, ...options] : options;
  }, [employees.data, values.custodianPartyId, values.incomingCustodianPartyId, values.incomingCustodianName]);
  const setIncomingCustodian = useCallback(
    (partyId: string) => {
      const option = employees.data?.find((item) => item.partyId === partyId);
      setValues((current) => ({ ...current, incomingCustodianPartyId: partyId, incomingCustodianName: option?.partyName ?? "" }));
      setErrors((current) => ({ ...current, incomingCustodianPartyId: undefined }));
    },
    [employees.data],
  );
  // Opened from the AI Assistant for a Turnover: the incoming custodian chosen in the chat, applied once.
  const requestedIncomingCustodianId = isEdit ? "" : searchParams.get("incomingCustodianPartyId") ?? "";
  const appliedIncomingCustodianRef = useRef(false);
  useEffect(() => {
    if (!requestedIncomingCustodianId || appliedIncomingCustodianRef.current || values.countPurpose !== PcfRfTurnoverCountPurpose || !employees.data) return;
    appliedIncomingCustodianRef.current = true;
    const employee = employees.data.find((item) => item.partyId === requestedIncomingCustodianId && item.status?.toUpperCase() === "ACTIVE");
    if (!employee || employee.partyId === values.custodianPartyId) {
      toast.error("The incoming custodian from the AI Assistant can no longer be chosen. Select one.");
      return;
    }
    setIncomingCustodian(employee.partyId);
  }, [requestedIncomingCustodianId, values.countPurpose, values.custodianPartyId, employees.data, setIncomingCustodian]);

  /** Marks a released check as found on hand (it then counts toward the fund). */
  const toggleCheckOnHand = useCallback((key: string) => {
    setValues((current) => {
      const has = current.onHandCheckKeys.some((item) => item.toUpperCase() === key.toUpperCase());
      // A changed selection needs a fresh confirmation that the checks are physically held.
      return {
        ...current,
        onHandChecksConfirmed: false,
        onHandCheckKeys: has ? current.onHandCheckKeys.filter((item) => item.toUpperCase() !== key.toUpperCase()) : [...current.onHandCheckKeys, key],
      };
    });
  }, []);

  const setQuantity = useCallback((index: number, quantity: number) => {
    setValues((current) => ({ ...current, denominations: updateDenominationQuantity(current.denominations, index, quantity) }));
  }, []);

  const refreshSources = useCallback(() => {
    if (!isLive) return;
    void sourcesQuery.refetch();
  }, [isLive, sourcesQuery]);

  const persist = useCallback(
    async (status: PcfRfCountSheetSaveStatus) => {
      setIsSubmitting(true);
      try {
        let saved = await savePcfRfCountSheet(values, status, activeBranchId);
        if (saved.status === PcfRfCountSheetResponseDtoStatus.FOR_APPROVAL) {
          // The saving user who is the current approver records that approval now.
          const ownApproval = await ApproveOwnApprovalStep({
            moduleCode: PcfRfCountSheetModuleCode, referenceId: saved.id, amount: authorizedFundAmount, branchUnitId: activeBranchId,
          });
          if (ownApproval.error) toast.error(getApiErrorMessage(ownApproval.error, "Saved for approval, but your approval could not be recorded."));
          if (ownApproval.approved) saved = await fetchPcfRfCountSheetById(saved.id);
        }
        // Mark the module stale without waiting for this form's live pulls, and refetch the list and the saved record
        // in the background even when their pages are not mounted (Next can keep a visited page alive without remounting).
        void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all, refetchType: "none" });
        void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.lists, refetchType: "all" });
        void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.record(saved.id), refetchType: "all" });
        // Same wording as the other cash disbursement documents.
        const label = `${PcfRfCountSheetFundTypeLabels[saved.fundType]} Count Sheet`;
        toast.success(
          saved.status === PcfRfCountSheetResponseDtoStatus.FOR_APPROVAL
            ? `${label} submitted for approval.`
            : `${label} ${isEdit ? "updated" : "created"} successfully.`,
        );
        router.push(saved.status === PcfRfCountSheetResponseDtoStatus.DRAFT ? PcfRfCountSheetHref : `${PcfRfCountSheetHref}/view/${saved.id}`);
      } catch (cause) {
        toast.error(getApiErrorMessage(cause, "Could not save the PCF/RF Count Sheet."));
      } finally {
        setIsSubmitting(false);
      }
    },
    [activeBranchId, authorizedFundAmount, isEdit, queryClient, router, values],
  );

  const save = useCallback(
    async (status: PcfRfCountSheetSaveStatus) => {
      if (isSubmitting || isReadOnlyRecord) return;
      const validation = validatePcfRfCountSheetForm(values, status, { isManualNumbering });
      if (!validation.success) {
        setErrors(validation.errors);
        toast.error(validation.message);
        return;
      }
      // Submitting a second count for the same fund and date is allowed, after a confirmation.
      if (status === PcfRfCountSheetResponseDtoStatus.FOR_APPROVAL && duplicates.length) {
        setIsDuplicateConfirmOpen(true);
        return;
      }
      // Submitting asks for confirmation with the approval outcome first.
      if (status === PcfRfCountSheetResponseDtoStatus.FOR_APPROVAL) {
        setIsSubmitConfirmOpen(true);
        return;
      }
      await persist(status);
    },
    [duplicates.length, isManualNumbering, isReadOnlyRecord, isSubmitting, persist, values],
  );

  const confirmDuplicateSubmit = useCallback(async () => {
    setIsDuplicateConfirmOpen(false);
    await persist(PcfRfCountSheetResponseDtoStatus.FOR_APPROVAL);
  }, [persist]);

  const printData = useMemo<PcfRfCountSheetPrintData>(
    () => ({
      ...(({ attachments: _attachments, ...rest }) => rest)(values),
      ...totals,
      checks,
      status: loadedRecord?.status ?? values.status,
      vouchers,
      preparedBy: loadedRecord?.createdBy ?? null,
      preparedAt: loadedRecord?.createdAt ?? null,
      approvedBy: loadedRecord?.approvedBy ?? null,
      approvedAt: loadedRecord?.approvedAt ?? null,
    }),
    [checks, loadedRecord, totals, values, vouchers],
  );

  return {
    values,
    errors,
    totals,
    checks,
    vouchers,
    duplicates,
    isEdit,
    isReadOnlyRecord,
    isLive,
    isManualNumbering,
    isSubmitting,
    isRecordLoading: isEdit && recordQuery.isLoading,
    recordError: recordQuery.error ? getApiErrorMessage(recordQuery.error, "Could not load the PCF/RF Count Sheet.") : null,
    isDenominationFallback: denominationsQuery.isError,
    canChangeFundType: !values.id,
    sources: {
      isFetching: sourcesQuery.isFetching,
      checksError: sourcesQuery.error ? getApiErrorMessage(sourcesQuery.error, "Could not load the fund's checks.") : null,
      vouchersError: sourcesQuery.error ? getApiErrorMessage(sourcesQuery.error, "Could not load outstanding vouchers.") : null,
      lastSyncedAt: sourcesQuery.dataUpdatedAt || null,
    },
    isPreviewOpen,
    isDuplicateConfirmOpen,
    printData,
    setField,
    setFundType,
    setFund,
    incomingCustodianOptions,
    setIncomingCustodian,
    toggleCheckOnHand,
    setQuantity,
    refreshSources,
    save,
    confirmDuplicateSubmit,
    cancelDuplicateSubmit: () => setIsDuplicateConfirmOpen(false),
    isSubmitConfirmOpen,
    authorizedFundAmount,
    cancelSubmit: () => setIsSubmitConfirmOpen(false),
    confirmSubmit: async () => {
      setIsSubmitConfirmOpen(false);
      await persist(PcfRfCountSheetResponseDtoStatus.FOR_APPROVAL);
    },
    openPreview: () => setIsPreviewOpen(true),
    closePreview: () => setIsPreviewOpen(false),
    goBack: () => router.push(PcfRfCountSheetHref),
  };
}
