"use client";
import { FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { recordOwnApprovalAfterSave } from "@gr8books/frontend/products/books/hooks/approval-management/recordOwnApprovalAfterSave";

import { RevolvingFundReplenishmentActionModes, RevolvingFundReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  applyRevolvingFundToReplenishmentForm,
  calculateRevolvingFundReplenishmentTotals,
  createRevolvingFundReplenishmentAccountingRows,
  createBlankRevolvingFundReplenishmentEntry,
  createRevolvingFundReplenishmentFormValues,
  formatRevolvingFundReplenishmentAmount,
  formatRevolvingFundReplenishmentExchangeRate,
  getRevolvingFundReplenishmentPartyResponsibilityCenter,
  normalizeRevolvingFundReplenishmentCashAccountTitle,
} from "@gr8books/frontend/products/books/data/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentData";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import type {
  RevolvingFundReplenishmentActionMode,
  RevolvingFundReplenishmentActionTab,
  RevolvingFundReplenishmentEntry,
  RevolvingFundReplenishmentFormErrors,
  RevolvingFundReplenishmentFormValues,
  RevolvingFundReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { validateRevolvingFundReplenishmentForm } from "@gr8books/frontend/products/books/validations/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentValidation";
import {
  createRevolvingFundReplenishmentApi,
  fetchNextRevolvingFundReplenishmentNo,
  fetchRevolvingFundReplenishmentById,
  updateRevolvingFundReplenishmentApi,
  updateRevolvingFundReplenishmentStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
import { RevolvingFundReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";
import { fetchRevolvingFundCopyFromCandidates } from "@gr8books/frontend/products/books/services/cash-disbursement/revolving-fund/RevolvingFundApi";
import { RevolvingFundQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/revolving-fund/RevolvingFundQueryKeys";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import {
  buildCashDisbursementCopyRecordSet,
  findPaymentVoucherCopyCandidates,
  PaymentVoucherCopyPrefixes,
  validatePaymentVoucherCopySelection,
} from "@gr8books/frontend/products/books/data/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentCopyFromData";
import { generateDocumentRangeRemarks } from "@gr8books/frontend/shared/utils/document-range.util";
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundOptions";

const ModuleScopeRfr = "RFR";

export function useRevolvingFundReplenishmentActionPage(options: { mode: RevolvingFundReplenishmentActionMode; onSaved?: () => void }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hasApprovalSetup = useHasActiveApprovalWorkflow(ModuleScopeRfr);
  const transactionCurrency = useTransactionCurrency();
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const { mode } = options;
  const [sourceRfId, setSourceRfId] = useState("");
  const [sourceRfNo, setSourceRfNo] = useState("");
  const autoCopiedRfIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (mode !== RevolvingFundReplenishmentActionModes.Add) return;
    const source = new URLSearchParams(window.location.search);
    setSourceRfId(source.get("sourceRfId") ?? "");
    setSourceRfNo(source.get("sourceRfNo") ?? (source.get("assistantSourceCode") === "RF" ? source.get("assistantSourceNo") ?? "" : ""));
  }, [mode, searchParams]);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode("RFR", activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const isReadonly = mode === RevolvingFundReplenishmentActionModes.View;

  const recordQuery = useQuery({
    queryKey: RevolvingFundReplenishmentQueryKeys.record(params.recordId),
    queryFn: () => fetchRevolvingFundReplenishmentById(params.recordId!),
    enabled: Boolean(params.recordId) && mode !== RevolvingFundReplenishmentActionModes.Add,
  });

  const record = recordQuery.data;
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);

  const [values, setValues] = useState<RevolvingFundReplenishmentFormValues>(() =>
    createRevolvingFundReplenishmentFormValues(record, "", transactionCurrency.baseCurrencyCode, taxCodes),
  );
  const [errors, setErrors] = useState<RevolvingFundReplenishmentFormErrors>({});
  const [activeTab, setActiveTab] = useState<RevolvingFundReplenishmentActionTab>("details");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const hasEditedCurrencyRef = useRef(false);
  const [initialValues, setInitialValues] = useState(values);
  const rawIsDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const isDirty =
    mode === RevolvingFundReplenishmentActionModes.Add ? hasModuleDraftChanges(values, initialValues, ["transactionNo"]) : rawIsDirty;

  async function refreshNextTransactionNo() {
    try {
      const nextNo = await fetchNextRevolvingFundReplenishmentNo(activeBranchId ?? undefined);

      if (nextNo) {
        setValues((current) => ({ ...current, transactionNo: nextNo }));
        setInitialValues((current) => ({ ...current, transactionNo: nextNo }));
      }
    } catch {
      // Keep the current add form if the number endpoint is temporarily unavailable.
    }
  }

  useEffect(() => {
    if (record) {
      const formVals = createRevolvingFundReplenishmentFormValues(record, record.transactionNo, record.currency || "PHP", taxCodes);
      queueMicrotask(() => {
        setValues(formVals);
        setInitialValues(formVals);
      });
    }
  }, [record, taxCodes]);

  useEffect(() => {
    if (mode === RevolvingFundReplenishmentActionModes.Add) {
      queueMicrotask(() => void refreshNextTransactionNo());
    }
  }, [activeBranchId, mode]);

  const draft = useModuleDraft({
    // Source-driven Add pages (copied from a RF) never persist a draft.
    enabled: !isReadonly && !(mode === RevolvingFundReplenishmentActionModes.Add &&
      typeof window !== "undefined" && (new URLSearchParams(window.location.search).has("sourceRfId") || new URLSearchParams(window.location.search).get("assistantSourceCode") === "RF")),
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-disbursement:revolving-fund-replenishment", recordId: params.recordId }),
    setValues,
    values,
  });

  // The custodian (party) comes from the selected or copied fund, never from the signed-in user.

  const totals = useMemo(() => calculateRevolvingFundReplenishmentTotals(values.entries), [values.entries]);
  const accountingEntries = useMemo(() => createRevolvingFundReplenishmentAccountingRows(values.entries), [values.entries]);
  const revolvingFundCandidatesQuery = useQuery({
    queryKey: [
      ...RevolvingFundQueryKeys.all,
      "copy-from",
      "revolving-fund-replenishment",
      activeCompanyId,
      activeBranchId,
      values.fundId,
      sourceRfId,
      sourceRfNo,
    ],
    queryFn: () =>
      fetchRevolvingFundCopyFromCandidates({
        branchUnitId: activeBranchId,
        // Only released vouchers of the replenishment's fund can be copied.
        fundId: values.fundId || undefined,
        search: sourceRfNo || undefined,
      }),
    enabled: activeCompanyId !== null && mode === RevolvingFundReplenishmentActionModes.Add && Boolean(sourceRfNo),
  });
  const revolvingFundCandidates = useMemo(() => revolvingFundCandidatesQuery.data ?? [], [revolvingFundCandidatesQuery.data]);
  const { funds: replenishableFunds } = useFundOptions(
    { classification: "REVOLVING_FUND", branchUnitId: activeBranchId, statuses: ["ACTIVE", "FOR_CLOSURE"] },
    mode === RevolvingFundReplenishmentActionModes.Add,
  );
  const copiedRevolvingFundReferences = useMemo(
    () => new Set(values.entries.map((entry) => entry.revolvingFundNo.trim()).filter(Boolean)),
    [values.entries],
  );
  const copyFromRecords = useMemo(
    () =>
      buildCashDisbursementCopyRecordSet({
        candidates: revolvingFundCandidates,
        copiedReferences: copiedRevolvingFundReferences,
        getAmount: (candidate) => candidate.availableAmount,
        prefix: PaymentVoucherCopyPrefixes.RevolvingFund,
        source: "Revolving Fund",
      }).sort((left, right) => left.sourceNo.localeCompare(right.sourceNo, undefined, { numeric: true, sensitivity: "base" })),
    [copiedRevolvingFundReferences, revolvingFundCandidates],
  );

  useEffect(() => {
    if (mode !== RevolvingFundReplenishmentActionModes.Add || !transactionCurrency.isBaseCurrencyResolved || hasEditedCurrencyRef.current)
      return;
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

  function updateField<TKey extends keyof RevolvingFundReplenishmentFormValues>(field: TKey, value: RevolvingFundReplenishmentFormValues[TKey]) {
    if (isReadonly) return;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  const responsibilityCentersQuery = useResponsibilityCenterLookup();

  function selectParty(
    code: string,
    name: string,
    party?: { defaultResponsibilityCenterId?: string; defaultResponsibilityCenterName?: string; partyId?: string; id?: string },
  ) {
    if (isReadonly) return;
    const center = getRevolvingFundReplenishmentPartyResponsibilityCenter(party, responsibilityCentersQuery.data ?? []);
    setValues((current) => ({
      ...current,
      partyCode: code,
      partyId: party?.partyId ?? party?.id ?? "",
      partyName: name,
      ...center,
    }));
    setErrors((current) => ({ ...current, partyName: undefined }));
  }

  useEffect(() => {
    const center = responsibilityCentersQuery.data?.find(
      (option) =>
        option.centerId === values.responsibilityCenterCode &&
        (!values.responsibilityCenter || option.name === values.responsibilityCenter),
    );
    if (center && center.code !== values.responsibilityCenterCode && !isReadonly) {
      setValues((current) => ({ ...current, responsibilityCenterCode: center.code, responsibilityCenter: center.name }));
    }
  }, [isReadonly, responsibilityCentersQuery.data, values.responsibilityCenter, values.responsibilityCenterCode]);

  function calculateEntry(entry: RevolvingFundReplenishmentEntry): RevolvingFundReplenishmentEntry {
    return entry;
  }

  function updateEntry(rowId: string, updates: Partial<RevolvingFundReplenishmentEntry>) {
    if (isReadonly) return;
    updateEntries(values.entries.map((entry) => (entry.id === rowId ? calculateEntry({ ...entry, ...updates }) : entry)));
  }

  function updateEntries(entries: RevolvingFundReplenishmentEntry[]) {
    if (isReadonly) return;
    setValues((current) => ({
      ...current,
      entries,
      ...(mode === RevolvingFundReplenishmentActionModes.Add
        ? { remarks: generateDocumentRangeRemarks(entries.map((entry) => entry.revolvingFundNo)) }
        : {}),
    }));
    setErrors((current) => ({ ...current, entries: undefined }));
  }

  async function updateCurrency(currencyCode: string) {
    hasEditedCurrencyRef.current = true;
    updateField("currency", currencyCode);
    setErrors((current) => ({ ...current, currency: undefined, exchangeRate: undefined }));

    try {
      const exchangeRate = await transactionCurrency.loadExchangeRate(currencyCode);
      if (exchangeRate != null) {
        updateField("exchangeRate", formatLoadedExchangeRate(exchangeRate));
      }
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not load exchange rate."));
    }
  }

  function addEntry() {
    if (isReadonly) return;
    updateField("entries", [...values.entries, createBlankRevolvingFundReplenishmentEntry(values.remarks)]);
  }

  function addEntries(count: number) {
    updateEntries([...values.entries, ...Array.from({ length: count }, () => createBlankRevolvingFundReplenishmentEntry(values.remarks))]);
  }

  function duplicateEntry(rowId: string) {
    const target = values.entries.find((e) => e.id === rowId);
    if (target) {
      updateEntries([...values.entries, { ...target, id: `entry-${Date.now()}` }]);
    }
  }

  function insertEntry(rowId: string, position: "above" | "below" = "below") {
    const index = values.entries.findIndex((e) => e.id === rowId);
    if (index === -1) return;
    const next = [...values.entries];
    next.splice(position === "above" ? index : index + 1, 0, createBlankRevolvingFundReplenishmentEntry(values.remarks));
    updateEntries(next);
  }

  function moveEntry(fromRowId: string, toRowId: string) {
    const fromIndex = values.entries.findIndex((e) => e.id === fromRowId);
    const toIndex = values.entries.findIndex((e) => e.id === toRowId);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const next = [...values.entries];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    updateEntries(next);
  }

  function removeEntry(rowId: string) {
    if (isReadonly) return;
    if (values.entries.length <= 1) {
      updateEntries([createBlankRevolvingFundReplenishmentEntry(values.remarks)]);
      return;
    }
    updateEntries(values.entries.filter((entry) => entry.id !== rowId));
  }

  const saveMutation = useMutation({
    mutationFn: async ({ submitValues }: { submitValues: RevolvingFundReplenishmentFormValues; navigate: boolean }) => {
      const savedRecord = mode === RevolvingFundReplenishmentActionModes.Add ? await createRevolvingFundReplenishmentApi(submitValues) : await updateRevolvingFundReplenishmentApi(params.recordId!, submitValues);
      // The saving user who is the current approver records that approval now.
      return recordOwnApprovalAfterSave(savedRecord, "RFR", fetchRevolvingFundReplenishmentById, activeBranchId);
    },
    onSuccess: (savedRecord, { navigate }) => {
      queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all });
      draft.suspend();
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) });
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactionHistory(ModuleScopeRfr, savedRecord.id) });
      queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.auditTrail(savedRecord.id) });
      const isSavedStatus = savedRecord?.status === RevolvingFundReplenishmentStatuses.Approved;
      const actionVerb = mode === RevolvingFundReplenishmentActionModes.Add
        ? (isSavedStatus ? "saved" : "submitted")
        : "updated";
      toast.success(`Revolving Fund Replenishment ${actionVerb} successfully.`);
      if (!navigate) return;
      if (options.onSaved) {
        options.onSaved();
      } else {
        router.push("/books/cash-disbursement/revolving-fund-replenishment");
      }
    },
    onError: (err: unknown) => {
      const msg = getApiErrorMessage(err, "Failed to save Revolving Fund Replenishment.");
      toast.error(msg);
    },
  });

  async function submit(status?: RevolvingFundReplenishmentStatus) {
    const nextValues = status ? { ...values, status } : values;
    const nextErrors = nextValues.status === "Draft" ? {} : validateRevolvingFundReplenishmentForm(nextValues);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please Fill Up the Required Fields!");
      return false;
    }

    try {
      await saveMutation.mutateAsync({ submitValues: nextValues, navigate: true });
      return true;
    } catch {
      return false;
    }
  }

  async function saveForWorkflow(status: RevolvingFundReplenishmentStatus) {
    if (isReadonly) return record;
    const submitValues = { ...values, status };
    const validationErrors = status === RevolvingFundReplenishmentStatuses.Draft ? {} : validateRevolvingFundReplenishmentForm(submitValues);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please Fill Up the Required Fields!");
      return undefined;
    }
    try {
      return await saveMutation.mutateAsync({ submitValues, navigate: false });
    } catch {
      return undefined;
    }
  }

  const updateStatusMutation = useMutation({
    mutationFn: async ({ status, reason }: { status: RevolvingFundReplenishmentStatus; reason?: string }) => {
      return await updateRevolvingFundReplenishmentStatusApi(params.recordId!, status, reason);
    },
    onSuccess: (updatedRecord, { status }) => {
      queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) });
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactionHistory("RFR", params.recordId) });
      queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.auditTrail(params.recordId) });
      queryClient.setQueryData(RevolvingFundReplenishmentQueryKeys.record(params.recordId), updatedRecord);
      setValues((current) => ({ ...current, status: updatedRecord?.status ?? status }));
      setInitialValues((current) => ({ ...current, status: updatedRecord?.status ?? status }));
      toast.success(`Revolving Fund Replenishment marked as ${updatedRecord?.status ?? status}.`);
    },
    onError: (error: unknown) => {
      const serverMessage =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message === "string"
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(serverMessage ?? (getApiErrorMessage(error, "Failed to update Revolving Fund Replenishment status.")));
    },
  });

  async function handleUpdateStatus(status: RevolvingFundReplenishmentStatus, reason?: string): Promise<boolean> {
    if (!params.recordId) return false;
    try {
      await updateStatusMutation.mutateAsync({ status, reason });
      return true;
    } catch {
      return false;
    }
  }

  async function resetAddValuesWithNextTransactionNo() {
    const nextValues = createRevolvingFundReplenishmentFormValues(undefined, "", transactionCurrency.baseCurrencyCode, taxCodes);

    try {
      const nextNo = await fetchNextRevolvingFundReplenishmentNo(activeBranchId ?? undefined);

      if (nextNo) {
        nextValues.transactionNo = nextNo;
      }
    } catch {
      // Keep the blank add form if the number endpoint is temporarily unavailable.
    }

    setValues(nextValues);
    setInitialValues(nextValues);
  }

  function discardDraft() {
    draft.clearDraft();

    if (mode === RevolvingFundReplenishmentActionModes.Add) {
      void resetAddValuesWithNextTransactionNo();
      return;
    }

    draft.discardDraft();
  }

  function copyFromRevolvingFund(recordIds: string[]) {
    if (isReadonly || recordIds.length === 0) {
      return;
    }

    const selectedVouchers = findPaymentVoucherCopyCandidates(
      revolvingFundCandidates,
      PaymentVoucherCopyPrefixes.RevolvingFund,
      recordIds,
    ).sort((left, right) =>
      left.transactionNo.localeCompare(right.transactionNo, undefined, { numeric: true, sensitivity: "base" }),
    );
    const selectedSources = selectedVouchers;
    if (selectedSources.length === 0) {
      toast.error("No valid Revolving Fund records selected.");
      return;
    }

    const selectionError = validatePaymentVoucherCopySelection({
      allowMixedParties: true,
      copiedReferences: copiedRevolvingFundReferences,
      duplicateMessage: "The selected Revolving Fund record has already been added.",
      mixedCurrencyMessage: (currency) => `All selected Revolving Fund records must have the same Currency ("${currency}").`,
      mixedPartyMessage: (partyName) => `All selected Revolving Fund records must belong to the same Party ("${partyName}").`,
      prefix: PaymentVoucherCopyPrefixes.RevolvingFund,
      records: selectedSources,
    });
    if (selectionError) {
      toast.error(selectionError);
      return;
    }
    // A replenishment restores one fund (decision 2026-11-28).
    const sourceFundId = selectedSources[0].fundId ?? "";
    if (selectedSources.some((source) => (source.fundId ?? "") !== sourceFundId)) {
      toast.error("All selected Revolving Fund records must belong to the same Revolving Fund.");
      return;
    }
    if (values.fundId && sourceFundId && sourceFundId !== values.fundId) {
      toast.error("The selected Revolving Fund records belong to a different Revolving Fund.");
      return;
    }
    const sourceFund = values.fundId ? null : replenishableFunds.find((fund) => fund.id === sourceFundId);

    const copiedEntries = selectedVouchers.map((record) => {
      const availableAmount = Number(record.availableAmount ?? record.disburseAmount ?? record.amount ?? 0);
      const voucherDetails = record.details?.map((detail) => {
        const detailGrossAmount = Number(detail.availableGrossAmount ?? detail.grossAmount ?? (detail as { amount?: number | string }).amount ?? 0);
        const detailCashReleased = Number(detail.availableAmount ?? detail.disburseAmount ?? detailGrossAmount);
        const disbursementTypeName = detail.disbursementType || detail.disbursementType || "";
        return {
          vatTypeId: detail.vatTypeId == null ? null : String(detail.vatTypeId),
          ewtId: detail.ewtId == null ? null : String(detail.ewtId),
          amount: String(detailGrossAmount),
          date: detail.date || record.documentDate,
          disbursementType: disbursementTypeName,
          disbursementTypeId: detail.disbursementTypeId || "",
          disbursementAccountId: detail.disbursementAccountId || "",
          disburseAmount: String(detailCashReleased),
          ewtAmount: String(detail.ewtAmount ?? 0),
          ewtCode: detail.ewtCode || "",
          atcTreatment: detail.atcTreatment ?? (detail.ewtCode ? "Inclusive" : "None"),
          ewtPercent: String(detail.ewtPercent ?? 0),
          netAmount: String(Number(detail.netAmount ?? detailGrossAmount)),
          particulars: detail.particulars || detail.remarks || (disbursementTypeName ? `Replenishment for ${disbursementTypeName}` : record.remarks || `Replenishment for ${record.transactionNo}`),
          responsibilityCenterCode: detail.responsibilityCenterCode || record.responsibilityCenterCode || "",
          responsibilityCenterName: detail.responsibilityCenter || record.responsibilityCenter || "",
          supplierCode: detail.supplierCode || "",
          supplierPartyId: detail.supplierPartyId || "",
          supplierName: detail.supplierName || "",
          vatAmount: String(detail.vatAmount ?? 0),
          vatPercent: String(detail.vatPercent ?? 0),
          vatType: detail.vatType || "",
        };
      });

      return createCopiedRevolvingFundReplenishmentEntry({
        amount: String(Number(record.availableGrossAmount ?? record.amount ?? 0)),
        disburseAmount: String(availableAmount),
        employeeCode: record.partyCode || "",
        custodianPartyId: record.partyId || "",
        employee: record.partyName || "",
        revolvingFundDate: record.documentDate,
        revolvingFundNo: record.transactionNo,
        particulars: record.remarks || `Replenishment for ${record.transactionNo}`,
        remarks: record.remarks || "",
        responsibilityCenter: record.responsibilityCenter || "",
        responsibilityCenterCode: record.responsibilityCenterCode || "",
        responsibilityCenterName: record.responsibilityCenter || "",
        supplierCode: record.partyCode || "",
        supplierName: record.partyName || "",
        voucherDetails,
      });
    });
    const firstSource = selectedSources[0];

    setValues((current) => {
      const existingEntries = current.entries.filter((entry) => isRevolvingFundReplenishmentEntryPopulated(entry));
      const nextEntries = existingEntries.length > 0 ? [...existingEntries, ...copiedEntries] : copiedEntries;

      return {
        ...current,
        accountCode: current.accountCode || "",
        accountTitle: normalizeRevolvingFundReplenishmentCashAccountTitle(current.accountTitle),
        currency: firstSource.currency || current.currency || "PHP",
        entries: nextEntries,
        exchangeRate: String(firstSource.exchangeRate || current.exchangeRate || "1.00"),
        projectCode: current.projectCode || firstSource.projectCode || "",
        projectId: current.projectId || firstSource.projectId || "",
        projectName: current.projectName || firstSource.projectName || "",
        partyId: current.partyId || firstSource.partyId || "",
        remarks: generateDocumentRangeRemarks(nextEntries.map((entry) => entry.revolvingFundNo)),
        responsibilityCenter: current.responsibilityCenter,
        responsibilityCenterCode: current.responsibilityCenterCode,
        // Fill the fund the same way picking it in Fund Name does.
        ...(sourceFund
          ? {
              fundId: sourceFund.id,
              fundCode: sourceFund.fundCode,
              fundName: sourceFund.fundName,
              partyCode: sourceFund.custodian.code,
              partyName: sourceFund.custodian.name,
              responsibilityCenter: sourceFund.responsibilityCenter.name,
              responsibilityCenterCode: sourceFund.responsibilityCenter.code,
            }
          : {}),
      };
    });
    setErrors((current) => ({ ...current, entries: undefined, ...(sourceFund ? { fundId: undefined, partyName: undefined } : {}) }));
    toast.success(`Copied ${selectedSources.length} Revolving Fund record${selectedSources.length > 1 ? "s" : ""}.`);
  }

  useEffect(() => {
    if (mode !== RevolvingFundReplenishmentActionModes.Add || !sourceRfNo || !revolvingFundCandidatesQuery.isSuccess) return;
    const source = revolvingFundCandidates.find((candidate) => (!sourceRfId || candidate.id === sourceRfId) && candidate.transactionNo.toLowerCase() === sourceRfNo.toLowerCase());
    const sourceKey = sourceRfId || sourceRfNo;
    if (autoCopiedRfIdRef.current === sourceKey) return;
    autoCopiedRfIdRef.current = sourceKey;
    if (!source) {
      toast.error(`${sourceRfNo} has nothing to replenish. Only approved Revolving Fund vouchers whose cash is released and not yet fully replenished can be copied: release its cash first, or check whether another replenishment already covers it.`);
      return;
    }
    copyFromRevolvingFund([`${PaymentVoucherCopyPrefixes.RevolvingFund}:${source.id}`]);
  }, [mode, sourceRfId, sourceRfNo, revolvingFundCandidatesQuery.isSuccess, revolvingFundCandidates]);

  useCashProcessAssistantPrefill("RFR", mode === RevolvingFundReplenishmentActionModes.Add, setValues);
  return {
    activeTab,
    accountingEntries,
    duplicateEntry,
    insertEntry,
    moveEntry,
    addEntries,
    addEntry,
    applyVoucherRecord: (voucher: Parameters<typeof applyRevolvingFundToReplenishmentForm>[1]) => {
      const nextValues = applyRevolvingFundToReplenishmentForm(values, voucher);
      setValues(nextValues);
    },
    closePreview: () => setIsPreviewOpen(false),
    copyFromRecords,
    revolvingFundCopyFromRecords: copyFromRecords,
    isCopyFromLoading: revolvingFundCandidatesQuery.isFetching,
    refreshCopyFromRecords: () => revolvingFundCandidatesQuery.refetch(),
    copyFromRevolvingFund: copyFromRevolvingFund,
    currencyOptions: transactionCurrency.currencyOptions,
    discardDraft,
    draft,
    errors,
    handleUpdateStatus,
    hasApprovalSetup,
    hasDiscardableChanges: isDirty,
    isDirty,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    isLoading: recordQuery.isLoading,
    isPreviewOpen,
    isReadonly,
    isTransactionNumberReadonly: isReadonly || !isTransactionNumberManual,
    isRecordMissing: mode !== RevolvingFundReplenishmentActionModes.Add && !recordQuery.isLoading && !record,
    isRecordLoading: mode !== RevolvingFundReplenishmentActionModes.Add && recordQuery.isLoading,
    isSubmitting: saveMutation.isPending || updateStatusMutation.isPending,
    mode,
    openPreview: () => setIsPreviewOpen(true),
    record,
    removeEntry,
    save: submit,
    saveForWorkflow,
    saveDraft: draft.saveDraft,
    sourceRfId,
    sourceRfNo,
    selectParty,
    setActiveTab,
    setIsPreviewOpen,
    submit,
    totals: {
      ...totals,
      formattedAmount: formatRevolvingFundReplenishmentAmount(totals.totalAmount),
      formattedNetAmount: formatRevolvingFundReplenishmentAmount(totals.netAmount),
      formattedVatAmount: formatRevolvingFundReplenishmentAmount(totals.vatAmount),
      formattedEwtAmount: formatRevolvingFundReplenishmentAmount(totals.ewtAmount),
      formattedDisburseAmount: formatRevolvingFundReplenishmentAmount(totals.disburseAmount),
    },
    updateCurrency,
    updateEntries,
    updateEntry,
    updateField,
    updateStatus: handleUpdateStatus,
    validate: (status?: RevolvingFundReplenishmentStatus) => {
      const nextValues = status ? { ...values, status } : values;
      const errs = nextValues.status === "Draft" ? {} : validateRevolvingFundReplenishmentForm(nextValues);
      setErrors(errs);
      return Object.keys(errs).length === 0;
    },
    values,
  };
}

function isRevolvingFundReplenishmentEntryPopulated(entry: RevolvingFundReplenishmentEntry) {
  return Boolean(
    entry.revolvingFundNo.trim() ||
    entry.employee?.trim() ||
    entry.employeeCode?.trim() ||
    entry.supplierName?.trim() ||
    entry.amount.trim(),
  );
}

function createCopiedRevolvingFundReplenishmentEntry(overrides: Partial<RevolvingFundReplenishmentEntry>) {
  return {
    ...createBlankRevolvingFundReplenishmentEntry(),
    ...overrides,
  };
}
