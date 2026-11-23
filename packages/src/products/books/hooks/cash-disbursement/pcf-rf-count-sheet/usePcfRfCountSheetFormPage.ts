"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  PcfRfCountSheetHref,
  PcfRfCountSheetStatusLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import {
  applyPcfRfFund,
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
  fetchPcfRfFundOptions,
  fetchPcfRfOutstandingVouchers,
  fetchPcfRfSuggestedSheetNumber,
  fetchPcfRfUnreleasedChecks,
  savePcfRfCountSheet,
} from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import type {
  PcfRfCountSheetCustodianOption,
  PcfRfCountSheetFormErrors,
  PcfRfCountSheetFormValues,
  PcfRfCountSheetPrintData,
  PcfRfCountSheetRecord,
  PcfRfCountSheetSaveStatus,
  PcfRfFund,
} from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { validatePcfRfCountSheetForm } from "@gr8books/frontend/products/books/validations/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetValidation";

const errorMessage = (cause: unknown, fallback: string) => (cause instanceof Error ? cause.message : fallback);

export function usePcfRfCountSheetFormPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const { recordId } = useParams<{ recordId?: string }>();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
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

  const fundOptionsQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.fundOptions(activeCompanyId, values.fundType),
    queryFn: () => fetchPcfRfFundOptions(values.fundType),
    enabled: activeCompanyId !== null,
  });
  /** Active funds of this type, plus the sheet's own fund if it has since been deactivated. */
  const fundOptions = useMemo<PcfRfFund[]>(() => {
    const funds = fundOptionsQuery.data ?? [];
    if (values.fundId && !funds.some((fund) => fund.id === values.fundId)) {
      return [
        {
          id: values.fundId,
          fundType: values.fundType,
          fundCode: values.fundCode,
          fundName: values.pettyCashFundName,
          custodianPartyId: null,
          custodianName: "",
          authorizedAmount: values.authorizedFundAmount,
          location: values.location,
          branchUnitId: null,
          isActive: false,
          remarks: "",
          createdAt: "",
          updatedAt: null,
        },
        ...funds,
      ];
    }
    return funds;
  }, [fundOptionsQuery.data, values.authorizedFundAmount, values.fundCode, values.fundId, values.fundType, values.location, values.pettyCashFundName]);

  // Add: when exactly one active fund exists for the type, select it.
  useEffect(() => {
    const funds = fundOptionsQuery.data;
    if (isEdit || values.fundId || !funds || funds.length !== 1) return;
    setValues((current) => (current.fundId ? current : applyPcfRfFund(current, funds[0])));
    if (funds[0].custodianPartyId) setCustodianTouched(true);
  }, [fundOptionsQuery.data, isEdit, values.fundId]);

  // Denomination rows follow the reference table; saved quantities are kept.
  const referenceDenominations = useMemo(
    () => (denominationsQuery.data?.denominations ?? []).map((row) => ({ value: row.value, kind: row.kind, label: row.label })),
    [denominationsQuery.data],
  );
  useEffect(() => {
    if (!denominationsQuery.data || (isEdit && !loadedRecord)) return;
    setValues((current) => ({ ...current, denominations: mergeDenominationRows(referenceDenominations, current.denominations) }));
  }, [denominationsQuery.data, isEdit, loadedRecord, referenceDenominations]);

  // Add: without a fund custodian, the custodian defaults to the employee party linked to the logged-in user.
  useEffect(() => {
    const defaultCustodian = custodianDefaultQuery.data;
    if (isEdit || custodianTouched || !defaultCustodian) return;
    setValues((current) => (current.custodianPartyId ? current : { ...current, custodianPartyId: defaultCustodian.value, custodianName: defaultCustodian.name }));
  }, [custodianDefaultQuery.data, custodianTouched, isEdit]);

  useEffect(() => {
    let active = true;
    fetchPcfRfSuggestedSheetNumber()
      .then((result) => {
        if (!active) return;
        setIsManualNumbering(result.inputMode === "MANUAL");
        if (!isEdit && result.sheetNo) setValues((current) => ({ ...current, sheetNo: current.sheetNo || result.sheetNo }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isEdit]);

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

  // Warning only: another submitted count of the same fund on the same date.
  const duplicatesQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.duplicates(values.fundId, values.countDate, values.id),
    queryFn: () => fetchPcfRfCountSheetDuplicates(values.fundId, values.countDate, values.id),
    enabled: Boolean(values.fundId && values.countDate) && !isReadOnlyRecord,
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
      return [{ value: values.custodianPartyId, name: values.custodianName || "Selected custodian", label: "" }, ...options];
    }
    return options;
  }, [custodianOptionsQuery.data, values.custodianName, values.custodianPartyId]);

  const setField = useCallback(<K extends keyof PcfRfCountSheetFormValues>(field: K, value: PcfRfCountSheetFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (field in current ? { ...current, [field]: undefined } : current));
  }, []);

  const setFund = useCallback(
    (fundId: string) => {
      const fund = fundOptions.find((option) => option.id === fundId);
      if (!fund) return;
      if (fund.custodianPartyId) setCustodianTouched(true);
      setValues((current) => applyPcfRfFund(current, fund));
      setErrors((current) => ({ ...current, fundId: undefined, custodianPartyId: fund.custodianPartyId ? undefined : current.custodianPartyId }));
    },
    [fundOptions],
  );

  const setCustodian = useCallback(
    (partyId: string) => {
      const option = custodianOptions.find((item) => item.value === partyId);
      setCustodianTouched(true);
      setValues((current) => ({ ...current, custodianPartyId: partyId, custodianName: option?.name ?? "" }));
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
        const saved = await savePcfRfCountSheet(values, status);
        await queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all });
        toast.success(
          saved.status === "FOR_APPROVAL"
            ? `${saved.sheetNo} submitted for approval.`
            : saved.status === "SAVED"
              ? `${saved.sheetNo} submitted.`
              : `${saved.sheetNo} saved as draft.`,
        );
        router.push(saved.status === "DRAFT" ? PcfRfCountSheetHref : `${PcfRfCountSheetHref}/view/${saved.id}`);
      } catch (cause) {
        toast.error(errorMessage(cause, "Could not save the PCF/RF Count Sheet."));
      } finally {
        setIsSubmitting(false);
      }
    },
    [queryClient, router, values],
  );

  const save = useCallback(
    async (status: PcfRfCountSheetSaveStatus) => {
      if (isSubmitting || isReadOnlyRecord) return;
      const validation = validatePcfRfCountSheetForm(values);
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
    [duplicates.length, isReadOnlyRecord, isSubmitting, persist, values],
  );

  const confirmDuplicateSubmit = useCallback(async () => {
    setIsDuplicateConfirmOpen(false);
    await persist("FOR_APPROVAL");
  }, [persist]);

  const printData = useMemo<PcfRfCountSheetPrintData>(
    () => ({
      ...values,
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
    fundOptions,
    duplicates,
    isEdit,
    isReadOnlyRecord,
    isLive,
    isManualNumbering,
    isSubmitting,
    isRecordLoading: isEdit && recordQuery.isLoading,
    recordError: recordQuery.error ? errorMessage(recordQuery.error, "Could not load the PCF/RF Count Sheet.") : null,
    isDenominationFallback: denominationsQuery.isError,
    isCustodianOptionsLoading: custodianOptionsQuery.isLoading,
    isFundOptionsLoading: fundOptionsQuery.isLoading,
    fundOptionsError: fundOptionsQuery.error ? errorMessage(fundOptionsQuery.error, "Could not load PCF/RF funds.") : null,
    hasNoFunds: fundOptionsQuery.isSuccess && fundOptions.length === 0,
    hasNoLinkedCustodian: !isEdit && custodianDefaultQuery.isSuccess && !custodianDefaultQuery.data,
    sources: {
      isFetching: unreleasedChecksQuery.isFetching || outstandingVouchersQuery.isFetching,
      checksError: unreleasedChecksQuery.error ? errorMessage(unreleasedChecksQuery.error, "Could not load unreleased checks.") : null,
      vouchersError: outstandingVouchersQuery.error ? errorMessage(outstandingVouchersQuery.error, "Could not load outstanding vouchers.") : null,
      lastSyncedAt: Math.max(unreleasedChecksQuery.dataUpdatedAt, outstandingVouchersQuery.dataUpdatedAt) || null,
    },
    isPreviewOpen,
    isDuplicateConfirmOpen,
    printData,
    setField,
    setFund,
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
