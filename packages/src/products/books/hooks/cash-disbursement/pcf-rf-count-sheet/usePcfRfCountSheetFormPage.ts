"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetHref,
  PcfRfCountSheetStatusLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import {
  computePcfRfCountSheetTotals,
  createDefaultPcfRfCountSheetValues,
  createPcfRfCountSheetFormValues,
  isPcfRfCountSheetEditable,
  isPcfRfFundType,
  mergeDenominationRows,
  sumPcfRfAmounts,
  updateDenominationQuantity,
} from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import {
  fetchPcfRfCountSheetById,
  fetchPcfRfCountSheetDuplicates,
  fetchPcfRfCustodianDefault,
  fetchPcfRfCustodianOptions,
  fetchPcfRfDenominations,
  fetchPcfRfOutstandingVouchers,
  fetchPcfRfSuggestedSheetNumber,
  fetchPcfRfUnreleasedChecks,
  savePcfRfCountSheet,
} from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { ResponsibilityCenterLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";
import type {
  PcfRfCountSheetCustodianOption,
  PcfRfCountSheetFormErrors,
  PcfRfCountSheetFormValues,
  PcfRfCountSheetFundType,
  PcfRfCountSheetPrintData,
  PcfRfCountSheetRecord,
  PcfRfCountSheetSaveStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { validatePcfRfCountSheetForm } from "@gr8books/frontend/products/books/validations/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";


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
  const custodianOptionsQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.custodianOptions(activeCompanyId),
    queryFn: fetchPcfRfCustodianOptions,
    enabled: activeCompanyId !== null,
  });
  const custodianDefaultQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.custodianDefault(activeCompanyId),
    queryFn: fetchPcfRfCustodianDefault,
    enabled: activeCompanyId !== null && !isEdit,
    retry: false,
  });

  const [values, setValues] = useState<PcfRfCountSheetFormValues>(() => createDefaultPcfRfCountSheetValues(initialFundType));
  const [loadedRecord, setLoadedRecord] = useState<PcfRfCountSheetRecord | null>(null);
  const [errors, setErrors] = useState<PcfRfCountSheetFormErrors>({});
  const [isManualNumbering, setIsManualNumbering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [custodianTouched, setCustodianTouched] = useState(false);
  const [isDuplicateConfirmOpen, setIsDuplicateConfirmOpen] = useState(false);
  const [responsibilityCenterSearch, setResponsibilityCenterSearch] = useState("");
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);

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

  // Responsibility Center: the shared lookup; Add appears only for users who may create centers.
  const trimmedResponsibilityCenterSearch = responsibilityCenterSearch.trim();
  // Searches are always fresh; the unfiltered list keeps the lookup's default stale time (an explicit undefined would reset it to 0).
  const responsibilityCenterQuery = useResponsibilityCenterLookup(
    trimmedResponsibilityCenterSearch ? { search: trimmedResponsibilityCenterSearch } : {},
    trimmedResponsibilityCenterSearch ? { staleTime: 0 } : undefined,
  );
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const canAddResponsibilityCenter = responsibilityCenterStore.permissions.canCreate;
  /** Active centers, plus the sheet's own center if it is no longer offered (for example, deactivated). */
  const responsibilityCenterOptions = useMemo<ResponsibilityCenterLookupOption[]>(() => {
    const options = [...(responsibilityCenterQuery.data ?? [])];
    if (values.responsibilityCenterCode && !options.some((option) => option.value === values.responsibilityCenterCode)) {
      options.unshift({
        centerId: values.responsibilityCenterId,
        code: values.responsibilityCenterCode,
        name: values.responsibilityCenterName || values.responsibilityCenterCode,
        label: values.responsibilityCenterCode,
        value: values.responsibilityCenterCode,
        description: "",
      });
    }
    return options;
  }, [responsibilityCenterQuery.data, values.responsibilityCenterCode, values.responsibilityCenterId, values.responsibilityCenterName]);

  // Denomination rows follow the reference table; saved quantities are kept.
  const referenceDenominations = useMemo(
    () => (denominationsQuery.data?.denominations ?? []).map((row) => ({ value: row.value, kind: row.kind, label: row.label })),
    [denominationsQuery.data],
  );
  useEffect(() => {
    if (!denominationsQuery.data || (isEdit && !loadedRecord)) return;
    setValues((current) => ({ ...current, denominations: mergeDenominationRows(referenceDenominations, current.denominations) }));
  }, [denominationsQuery.data, isEdit, loadedRecord, referenceDenominations]);

  // Add: the custodian defaults to the employee party linked to the logged-in user; the user may change it.
  useEffect(() => {
    const defaultCustodian = custodianDefaultQuery.data;
    if (isEdit || custodianTouched || !defaultCustodian) return;
    setValues((current) => (current.custodianPartyId ? current : {
            ...current,
            custodianPartyId: defaultCustodian.value,
            custodianCodeSnapshot: defaultCustodian.label,
            custodianNameSnapshot: defaultCustodian.name,
          }));
  }, [custodianDefaultQuery.data, custodianTouched, isEdit]);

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

  // An editable sheet always shows the live pull; the server pulls again on save.
  const custodianPartyId = values.custodianPartyId;
  const isLive = !isReadOnlyRecord && Boolean(custodianPartyId);
  const unreleasedChecksQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.unreleasedChecks(custodianPartyId),
    queryFn: () => fetchPcfRfUnreleasedChecks(custodianPartyId),
    enabled: isLive,
    refetchOnWindowFocus: true,
  });
  const outstandingVouchersQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.outstandingVouchers(values.fundType, custodianPartyId),
    queryFn: () => fetchPcfRfOutstandingVouchers(values.fundType, custodianPartyId),
    enabled: isLive,
    refetchOnWindowFocus: true,
  });
  const checks = useMemo(() => (isLive ? (unreleasedChecksQuery.data?.records ?? []) : []), [isLive, unreleasedChecksQuery.data]);
  const vouchers = useMemo(() => (isLive ? (outstandingVouchersQuery.data?.records ?? []) : []), [isLive, outstandingVouchersQuery.data]);

  // Warning only: another submitted count of the same fund type and custodian on the same date.
  const duplicatesQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.duplicates(values.fundType, custodianPartyId, values.countDate, values.id),
    queryFn: () => fetchPcfRfCountSheetDuplicates(values.fundType, custodianPartyId, values.countDate, values.id),
    enabled: Boolean(custodianPartyId && values.countDate) && !isReadOnlyRecord,
  });
  const duplicates = useMemo(() => duplicatesQuery.data ?? [], [duplicatesQuery.data]);

  const totals = useMemo(
    () =>
      computePcfRfCountSheetTotals({
        denominations: values.denominations,
        unreleasedChecks: sumPcfRfAmounts(checks),
        outstandingVouchers: sumPcfRfAmounts(vouchers),
        authorizedFundAmount: values.authorizedFundAmount,
      }),
    [checks, values.authorizedFundAmount, values.denominations, vouchers],
  );

  const custodianOptions = useMemo<PcfRfCountSheetCustodianOption[]>(() => {
    const options = custodianOptionsQuery.data ?? [];
    if (values.custodianPartyId && !options.some((option) => option.value === values.custodianPartyId)) {
      return [{ value: values.custodianPartyId, name: values.custodianNameSnapshot || "Selected custodian", label: values.custodianCodeSnapshot }, ...options];
    }
    return options;
  }, [custodianOptionsQuery.data, values.custodianCodeSnapshot, values.custodianNameSnapshot, values.custodianPartyId]);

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

  const setResponsibilityCenter = useCallback(
    (code: string) => {
      const option = responsibilityCenterOptions.find((item) => item.value === code);
      setValues((current) => ({
        ...current,
        responsibilityCenterId: option ? String(option.centerId) : "",
        responsibilityCenterCode: option ? option.code : "",
        responsibilityCenterName: option ? option.name : "",
      }));
    },
    [responsibilityCenterOptions],
  );

  /** A center added from the drawer is selected right away; the lookup refreshes from the drawer's own invalidation. */
  const applySavedResponsibilityCenter = useCallback((center: ResponsibilityCenter) => {
    setValues((current) => ({
      ...current,
      responsibilityCenterId: center.id,
      responsibilityCenterCode: center.code,
      responsibilityCenterName: center.name,
    }));
    setIsResponsibilityCenterDrawerOpen(false);
  }, []);

  const setCustodian = useCallback(
    (partyId: string) => {
      const option = custodianOptions.find((item) => item.value === partyId);
      setCustodianTouched(true);
      setValues((current) => ({ ...current, custodianPartyId: partyId, custodianCodeSnapshot: option?.label ?? "", custodianNameSnapshot: option?.name ?? "" }));
      setErrors((current) => ({ ...current, custodianPartyId: undefined }));
    },
    [custodianOptions],
  );

  const setQuantity = useCallback((index: number, quantity: number) => {
    setValues((current) => ({ ...current, denominations: updateDenominationQuantity(current.denominations, index, quantity) }));
  }, []);

  const refreshSources = useCallback(() => {
    if (!isLive) return;
    void unreleasedChecksQuery.refetch();
    void outstandingVouchersQuery.refetch();
  }, [isLive, outstandingVouchersQuery, unreleasedChecksQuery]);

  const persist = useCallback(
    async (status: PcfRfCountSheetSaveStatus) => {
      setIsSubmitting(true);
      try {
        const saved = await savePcfRfCountSheet(values, status, activeBranchId);
        // Mark the module stale without waiting for this form's live pulls, and refetch the list and the saved record
        // in the background even when their pages are not mounted (Next can keep a visited page alive without remounting).
        void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all, refetchType: "none" });
        void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.lists, refetchType: "all" });
        void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.record(saved.id), refetchType: "all" });
        // Same wording as the other cash disbursement documents.
        const label = `${PcfRfCountSheetFundTypeLabels[saved.fundType]} Count Sheet`;
        toast.success(
          saved.status === "FOR_APPROVAL"
            ? `${label} submitted for approval.`
            : `${label} ${isEdit ? "updated" : "created"} successfully.`,
        );
        router.push(saved.status === "DRAFT" ? PcfRfCountSheetHref : `${PcfRfCountSheetHref}/view/${saved.id}`);
      } catch (cause) {
        toast.error(getApiErrorMessage(cause, "Could not save the PCF/RF Count Sheet."));
      } finally {
        setIsSubmitting(false);
      }
    },
    [activeBranchId, isEdit, queryClient, router, values],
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
      if (status === "FOR_APPROVAL" && duplicates.length) {
        setIsDuplicateConfirmOpen(true);
        return;
      }
      await persist(status);
    },
    [duplicates.length, isManualNumbering, isReadOnlyRecord, isSubmitting, persist, values],
  );

  const confirmDuplicateSubmit = useCallback(async () => {
    setIsDuplicateConfirmOpen(false);
    await persist("FOR_APPROVAL");
  }, [persist]);

  const printData = useMemo<PcfRfCountSheetPrintData>(
    () => ({
      ...(({ attachments: _attachments, ...rest }) => rest)(values),
      ...totals,
      status: loadedRecord?.status ?? values.status,
      checks,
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
    custodianOptions,
    responsibilityCenterOptions,
    duplicates,
    isEdit,
    isReadOnlyRecord,
    isLive,
    isManualNumbering,
    isSubmitting,
    isRecordLoading: isEdit && recordQuery.isLoading,
    recordError: recordQuery.error ? getApiErrorMessage(recordQuery.error, "Could not load the PCF/RF Count Sheet.") : null,
    isDenominationFallback: denominationsQuery.isError,
    isCustodianOptionsLoading: custodianOptionsQuery.isLoading,
    responsibilityCenter: {
      emptyMessage: responsibilityCenterQuery.isLoading ? "Loading Responsibility Center options..." : "No Responsibility Center options found.",
      addAction: canAddResponsibilityCenter ? { label: "Add Responsibility Center", onClick: () => setIsResponsibilityCenterDrawerOpen(true) } : undefined,
      isDrawerOpen: isResponsibilityCenterDrawerOpen,
      closeDrawer: () => setIsResponsibilityCenterDrawerOpen(false),
      onOpen: () => void responsibilityCenterQuery.refetch(),
      onSearchChange: setResponsibilityCenterSearch,
    },
    canChangeFundType: !values.id,
    hasNoLinkedCustodian: !isEdit && custodianDefaultQuery.isSuccess && !custodianDefaultQuery.data,
    sources: {
      isFetching: unreleasedChecksQuery.isFetching || outstandingVouchersQuery.isFetching,
      checksError: unreleasedChecksQuery.error ? getApiErrorMessage(unreleasedChecksQuery.error, "Could not load unreleased checks.") : null,
      vouchersError: outstandingVouchersQuery.error ? getApiErrorMessage(outstandingVouchersQuery.error, "Could not load outstanding vouchers.") : null,
      lastSyncedAt: Math.max(unreleasedChecksQuery.dataUpdatedAt, outstandingVouchersQuery.dataUpdatedAt) || null,
    },
    isPreviewOpen,
    isDuplicateConfirmOpen,
    printData,
    setField,
    setFundType,
    setResponsibilityCenter,
    applySavedResponsibilityCenter,
    setCustodian,
    setQuantity,
    refreshSources,
    save,
    confirmDuplicateSubmit,
    cancelDuplicateSubmit: () => setIsDuplicateConfirmOpen(false),
    openPreview: () => setIsPreviewOpen(true),
    closePreview: () => setIsPreviewOpen(false),
    goBack: () => router.push(PcfRfCountSheetHref),
  };
}
