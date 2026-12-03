"use client";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { recordOwnApprovalAfterSave } from "@gr8books/frontend/products/books/hooks/approval-management/recordOwnApprovalAfterSave";

import { PettyCashReplenishmentActionModes, PettyCashReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import {
  applyPettyCashVoucherToReplenishmentForm,
  calculatePettyCashReplenishmentTotals,
  createPettyCashReplenishmentAccountingRows,
  createBlankPettyCashReplenishmentEntry,
  createPettyCashReplenishmentFormValues,
  formatPettyCashReplenishmentAmount,
  formatPettyCashReplenishmentExchangeRate,
  normalizePettyCashReplenishmentCashAccountTitle,
  getPettyCashReplenishmentPartyResponsibilityCenter,
} from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import type {
  PettyCashReplenishmentActionMode,
  PettyCashReplenishmentEntry,
  PettyCashReplenishmentFormErrors,
  PettyCashReplenishmentFormValues,
  PettyCashReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { validatePettyCashReplenishmentForm } from "@gr8books/frontend/products/books/validations/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentValidation";
import {
  createPettyCashReplenishmentApi,
  fetchNextPettyCashReplenishmentNo,
  fetchPettyCashReplenishmentById,
  updatePettyCashReplenishmentApi,
  updatePettyCashReplenishmentStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentApi";
import { PettyCashReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentQueryKeys";
import { fetchPettyCashVoucherCopyFromCandidates } from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-voucher/PettyCashVoucherApi";
import { PettyCashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-voucher/PettyCashVoucherQueryKeys";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import {
  buildCashDisbursementCopyRecordSet,
  findPaymentVoucherCopyCandidates,
  PaymentVoucherCopyPrefixes,
  validatePaymentVoucherCopySelection,
} from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentCopyFromData";
import { generateDocumentRangeRemarks } from "@gr8books/frontend/shared/utils/document-range.util";
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundOptions";

export function usePettyCashReplenishmentActionPage(options: { mode: PettyCashReplenishmentActionMode; onSaved?: () => void }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const transactionCurrency = useTransactionCurrency();
  const responsibilityCentersQuery = useResponsibilityCenterLookup();
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode("PCR", activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const { mode } = options;
  const isReadonly = mode === PettyCashReplenishmentActionModes.View;

  const recordQuery = useQuery({
    queryKey: PettyCashReplenishmentQueryKeys.record(params.recordId),
    queryFn: () => fetchPettyCashReplenishmentById(params.recordId!),
    enabled: Boolean(params.recordId) && mode !== PettyCashReplenishmentActionModes.Add,
  });

  const record = recordQuery.data;
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);

  const [values, setValues] = useState<PettyCashReplenishmentFormValues>(() =>
    createPettyCashReplenishmentFormValues(record, "", transactionCurrency.baseCurrencyCode, taxCodes),
  );
  const [errors, setErrors] = useState<PettyCashReplenishmentFormErrors>({});
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [sourcePcvId, setSourcePcvId] = useState("");
  const [sourcePcvNo, setSourcePcvNo] = useState("");
  const autoCopiedPcvIdRef = useRef("");
  const hasEditedCurrencyRef = useRef(false);
  const [initialValues, setInitialValues] = useState(values);
  const rawIsDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const isDirty =
    mode === PettyCashReplenishmentActionModes.Add ? hasModuleDraftChanges(values, initialValues, ["transactionNo"]) : rawIsDirty;

  async function refreshNextTransactionNo() {
    try {
      const nextNo = await fetchNextPettyCashReplenishmentNo(activeBranchId ?? undefined);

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
      const formVals = createPettyCashReplenishmentFormValues(record, record.transactionNo, record.currency || "PHP", taxCodes);
      queueMicrotask(() => {
        setValues(formVals);
        setInitialValues(formVals);
      });
    }
  }, [record, taxCodes]);

  useEffect(() => {
    if (mode === PettyCashReplenishmentActionModes.Add) {
      queueMicrotask(() => void refreshNextTransactionNo());
      setSourcePcvId(new URLSearchParams(window.location.search).get("sourcePcvId") ?? "");
      const source = new URLSearchParams(window.location.search);
      setSourcePcvNo(source.get("sourcePcvNo") ?? (source.get("assistantSourceCode") === "PCV" ? source.get("assistantSourceNo") ?? "" : ""));
    }
  }, [activeBranchId, mode, searchParams]);

  const draft = useModuleDraft({
    // Source-driven Add pages (copied from a PCV) never persist a draft.
    enabled: !isReadonly && !(mode === PettyCashReplenishmentActionModes.Add &&
      typeof window !== "undefined" && (new URLSearchParams(window.location.search).has("sourcePcvId") || new URLSearchParams(window.location.search).get("assistantSourceCode") === "PCV")),
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-disbursement:petty-cash-replenishment", recordId: params.recordId }),
    setValues,
    values,
  });

  const activeParty = authProfileQuery.data?.activeCompanyId === activeCompanyId ? authProfileQuery.data?.activeParty : null;
  useEffect(() => {
    if (mode !== PettyCashReplenishmentActionModes.Add || !activeParty?.partyCode || !activeParty.partyName) return;
    const applyDefault = (current: PettyCashReplenishmentFormValues) =>
      current.partyCode || current.partyName
        ? current
        : { ...current, partyCode: activeParty.partyCode, partyName: activeParty.partyName };
    setValues(applyDefault);
    setInitialValues(applyDefault);
  }, [mode, activeParty?.partyCode, activeParty?.partyName]);

  const totals = useMemo(() => calculatePettyCashReplenishmentTotals(values.entries), [values.entries]);
  const accountingEntries = useMemo(() => createPettyCashReplenishmentAccountingRows(values.entries), [values.entries]);
  const pettyCashVoucherCandidatesQuery = useQuery({
    queryKey: [
      ...PettyCashVoucherQueryKeys.all,
      "copy-from",
      "petty-cash-replenishment",
      activeCompanyId,
      activeBranchId,
      values.fundId,
      sourcePcvId,
      sourcePcvNo,
    ],
    queryFn: () =>
      fetchPettyCashVoucherCopyFromCandidates({
        branchUnitId: activeBranchId,
        // Only released vouchers of the replenishment's fund can be copied.
        fundId: values.fundId || undefined,
        search: sourcePcvId ? undefined : sourcePcvNo || undefined,
        sourceId: sourcePcvId || undefined,
      }),
    enabled: activeCompanyId !== null && mode === PettyCashReplenishmentActionModes.Add && Boolean(sourcePcvId || sourcePcvNo),
  });
  const pettyCashVoucherCandidates = useMemo(() => pettyCashVoucherCandidatesQuery.data ?? [], [pettyCashVoucherCandidatesQuery.data]);
  // Same query as the Fund Name dropdown (cached), so copying a PCV can fill the fund it was paid from.
  const { funds: replenishableFunds } = useFundOptions(
    { classification: "PETTY_CASH", branchUnitId: activeBranchId, statuses: ["ACTIVE", "FOR_CLOSURE"] },
    mode === PettyCashReplenishmentActionModes.Add,
  );
  const copiedPettyCashReferences = useMemo(
    () => new Set(values.entries.map((entry) => entry.pettyCashNo.trim()).filter(Boolean)),
    [values.entries],
  );
  const copyFromRecords = useMemo(
    () =>
      buildCashDisbursementCopyRecordSet({
        candidates: pettyCashVoucherCandidates,
        copiedReferences: copiedPettyCashReferences,
        getAmount: (candidate) => candidate.availableAmount,
        prefix: PaymentVoucherCopyPrefixes.PettyCashVoucher,
        source: "Petty Cash Voucher",
      }).sort((left, right) => left.sourceNo.localeCompare(right.sourceNo, undefined, { numeric: true, sensitivity: "base" })),
    [copiedPettyCashReferences, pettyCashVoucherCandidates],
  );

  useEffect(() => {
    if (mode !== PettyCashReplenishmentActionModes.Add || !transactionCurrency.isBaseCurrencyResolved || hasEditedCurrencyRef.current)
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

  function updateField<TKey extends keyof PettyCashReplenishmentFormValues>(field: TKey, value: PettyCashReplenishmentFormValues[TKey]) {
    if (isReadonly) return;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function selectParty(
    code: string,
    name: string,
    party?: { defaultResponsibilityCenterId?: string; defaultResponsibilityCenterName?: string },
  ) {
    if (isReadonly) return;
    const center = getPettyCashReplenishmentPartyResponsibilityCenter(party, responsibilityCentersQuery.data ?? []);
    setValues((current) => ({
      ...current,
      partyCode: code,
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

  function calculateEntry(entry: PettyCashReplenishmentEntry): PettyCashReplenishmentEntry {
    return entry;
  }

  function updateEntry(rowId: string, updates: Partial<PettyCashReplenishmentEntry>) {
    if (isReadonly) return;
    updateEntries(values.entries.map((entry) => (entry.id === rowId ? calculateEntry({ ...entry, ...updates }) : entry)));
  }

  function updateEntries(entries: PettyCashReplenishmentEntry[]) {
    if (isReadonly) return;
    setValues((current) => ({
      ...current,
      entries,
      ...(mode === PettyCashReplenishmentActionModes.Add
        ? { remarks: generateDocumentRangeRemarks(entries.map((entry) => entry.pettyCashNo)) }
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
    updateField("entries", [...values.entries, createBlankPettyCashReplenishmentEntry(values.remarks)]);
  }

  function addEntries(count: number) {
    updateEntries([...values.entries, ...Array.from({ length: count }, () => createBlankPettyCashReplenishmentEntry(values.remarks))]);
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
    next.splice(position === "above" ? index : index + 1, 0, createBlankPettyCashReplenishmentEntry(values.remarks));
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
      updateEntries([createBlankPettyCashReplenishmentEntry(values.remarks)]);
      return;
    }
    updateEntries(values.entries.filter((entry) => entry.id !== rowId));
  }

  const saveMutation = useMutation({
    mutationFn: async ({ submitValues }: { submitValues: PettyCashReplenishmentFormValues; navigate: boolean }) => {
      const savedRecord = mode === PettyCashReplenishmentActionModes.Add ? await createPettyCashReplenishmentApi(submitValues) : await updatePettyCashReplenishmentApi(params.recordId!, submitValues);
      // The saving user who is the current approver records that approval now.
      return recordOwnApprovalAfterSave(savedRecord, "PCR", fetchPettyCashReplenishmentById, activeBranchId);
    },
    onSuccess: (savedRecord, { navigate }) => {
      queryClient.invalidateQueries({ queryKey: PettyCashReplenishmentQueryKeys.all });
      draft.suspend();
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) });
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactionHistory("PCR", savedRecord.id) });
      queryClient.invalidateQueries({ queryKey: PettyCashReplenishmentQueryKeys.auditTrail(savedRecord.id) });
      toast.success(`Petty Cash Replenishment ${mode === PettyCashReplenishmentActionModes.Add ? "created" : "updated"} successfully.`);
      if (!navigate) return;
      if (options.onSaved) {
        options.onSaved();
      } else {
        router.push("/books/cash-disbursement/petty-cash-replenishment");
      }
    },
    onError: (err: unknown) => {
      const msg = getApiErrorMessage(err, "Failed to save Petty Cash Replenishment.");
      toast.error(msg);
    },
  });

  async function submit(status?: PettyCashReplenishmentStatus) {
    const nextValues = status ? { ...values, status } : values;
    const nextErrors = nextValues.status === PettyCashReplenishmentStatuses.Draft ? {} : validatePettyCashReplenishmentForm(nextValues);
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

  async function saveForWorkflow(status: PettyCashReplenishmentStatus) {
    if (isReadonly) return record;
    const submitValues = { ...values, status };
    const validationErrors = status === PettyCashReplenishmentStatuses.Draft ? {} : validatePettyCashReplenishmentForm(submitValues);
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
    mutationFn: async ({ status, reason }: { status: PettyCashReplenishmentStatus; reason?: string }) => {
      return await updatePettyCashReplenishmentStatusApi(params.recordId!, status, reason);
    },
    onSuccess: (updatedRecord, { status }) => {
      queryClient.invalidateQueries({ queryKey: PettyCashReplenishmentQueryKeys.all });
      const finalStatus = updatedRecord.status ?? status;
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) });
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactionHistory("PCR", params.recordId) });
      queryClient.invalidateQueries({ queryKey: PettyCashReplenishmentQueryKeys.auditTrail(params.recordId) });
      queryClient.setQueryData(PettyCashReplenishmentQueryKeys.record(params.recordId), updatedRecord);
      setValues((current) => ({ ...current, status: finalStatus }));
      setInitialValues((current) => ({ ...current, status: finalStatus }));
      toast.success(`Petty Cash Replenishment status updated to ${finalStatus}.`);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Failed to update Petty Cash Replenishment status."));
    },
  });

  async function handleUpdateStatus(status: PettyCashReplenishmentStatus, reason?: string): Promise<boolean> {
    if (!params.recordId) return false;
    try {
      await updateStatusMutation.mutateAsync({ status, reason });
      return true;
    } catch {
      return false;
    }
  }

  async function resetAddValuesWithNextTransactionNo() {
    const nextValues = createPettyCashReplenishmentFormValues(undefined, "", transactionCurrency.baseCurrencyCode, taxCodes);
    if (activeParty?.partyCode && activeParty.partyName) {
      nextValues.partyCode = activeParty.partyCode;
      nextValues.partyName = activeParty.partyName;
    }

    try {
      const nextNo = await fetchNextPettyCashReplenishmentNo(activeBranchId ?? undefined);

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

    if (mode === PettyCashReplenishmentActionModes.Add) {
      void resetAddValuesWithNextTransactionNo();
      return;
    }

    draft.discardDraft();
  }

  function copyFromPettyCash(recordIds: string[]) {
    if (isReadonly || recordIds.length === 0) {
      return;
    }

    const selectedVouchers = findPaymentVoucherCopyCandidates(
      pettyCashVoucherCandidates,
      PaymentVoucherCopyPrefixes.PettyCashVoucher,
      recordIds,
    );
    const selectedSources = selectedVouchers;
    if (selectedSources.length === 0) {
      toast.error("No valid Petty Cash records selected.");
      return;
    }

    const selectionError = validatePaymentVoucherCopySelection({
      allowMixedParties: true,
      copiedReferences: copiedPettyCashReferences,
      duplicateMessage: "The selected Petty Cash record has already been added.",
      mixedCurrencyMessage: (currency) => `All selected Petty Cash records must have the same Currency ("${currency}").`,
      mixedPartyMessage: (partyName) => `All selected Petty Cash records must belong to the same Party ("${partyName}").`,
      prefix: PaymentVoucherCopyPrefixes.PettyCashVoucher,
      records: selectedSources,
    });
    if (selectionError) {
      toast.error(selectionError);
      return;
    }
    // A replenishment restores one fund (decision 2026-11-28).
    const sourceFundId = selectedSources[0].fundId ?? "";
    if (selectedSources.some((source) => (source.fundId ?? "") !== sourceFundId)) {
      toast.error("All selected Petty Cash Vouchers must belong to the same Petty Cash Fund.");
      return;
    }
    if (values.fundId && sourceFundId && sourceFundId !== values.fundId) {
      toast.error("The selected Petty Cash Vouchers belong to a different Petty Cash Fund.");
      return;
    }
    const sourceFund = values.fundId ? null : replenishableFunds.find((fund) => fund.id === sourceFundId);

    const copiedEntries = selectedVouchers.map((record) => {
      const availableAmount = record.availableAmount;
      const voucherDetails = record.details?.map((detail) => {
        const detailGrossAmount = detail.availableGrossAmount;
        const detailCashReleased = detail.availableAmount;
        const disbursementTypeName = detail.disbursementType || "";
        return {
          amount: String(detailGrossAmount),
          date: detail.date || record.documentDate,
          disbursementType: detail.disbursementType || "",
          disbursementTypeId: detail.disbursementTypeId || "",
          disbursementAccountId: detail.disbursementAccountId || "",
          disburseAmount: String(detailCashReleased),
          atcAmount: String(detail.atcAmount ?? 0),
          atcCode: detail.atcCode || "",
          atcTreatment: detail.atcTreatment ?? "None",
          atcId: detail.atcId,
          atcPercent: String(detail.atcPercent ?? 0),
          netAmount: String(Number(detail.netAmount ?? detailGrossAmount)),
          particulars:
            detail.particulars ||
            (disbursementTypeName
              ? `Replenishment for ${disbursementTypeName}`
              : record.remarks || `Replenishment for ${record.transactionNo}`),
          responsibilityCenterCode: detail.responsibilityCenterCode || record.responsibilityCenterCode || "",
          responsibilityCenterName: detail.responsibilityCenter || record.responsibilityCenter || "",
          supplierCode: detail.supplierCode || "",
          supplierPartyId: detail.supplierPartyId || "",
          supplierName: detail.supplierName || "",
          vatAmount: String(detail.vatAmount ?? 0),
          vatPercent: String(detail.vatPercent ?? 0),
          vatType: detail.vatType || "",
          vatTypeId: detail.vatTypeId,
        };
      });

      return createCopiedPettyCashReplenishmentEntry({
        amount: String(record.availableGrossAmount),
        disburseAmount: String(availableAmount),
        employeeCode: record.partyCode || "",
        custodianPartyId: record.partyId || "",
        employee: record.partyName || "",
        pettyCashDate: record.documentDate,
        pettyCashNo: record.transactionNo,
        pettyCashVoucherId: record.id,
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
      const existingEntries = current.entries.filter((entry) => isPettyCashReplenishmentEntryPopulated(entry));
      const nextEntries = existingEntries.length > 0 ? [...existingEntries, ...copiedEntries] : copiedEntries;

      return {
        ...current,
        accountCode: current.accountCode || "",
        accountTitle: normalizePettyCashReplenishmentCashAccountTitle(current.accountTitle),
        currency: firstSource.currency || current.currency || "PHP",
        entries: nextEntries,
        exchangeRate: formatPettyCashReplenishmentExchangeRate(firstSource.exchangeRate || current.exchangeRate || 1),
        projectCode: current.projectCode || firstSource.projectCode || "",
        projectName: current.projectName || firstSource.projectName || "",
        projectId: current.projectId || firstSource.projectId || "",
        remarks: generateDocumentRangeRemarks(nextEntries.map((entry) => entry.pettyCashNo)),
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
    toast.success(`Copied ${selectedSources.length} Petty Cash record${selectedSources.length > 1 ? "s" : ""}.`);
  }

  useEffect(() => {
    if (mode !== PettyCashReplenishmentActionModes.Add || !(sourcePcvId || sourcePcvNo) || !pettyCashVoucherCandidatesQuery.isSuccess) return;
    const source = pettyCashVoucherCandidates.find((candidate) => sourcePcvId
      ? candidate.id === sourcePcvId : candidate.transactionNo.toLowerCase() === sourcePcvNo.toLowerCase());
    const sourceKey = sourcePcvId || sourcePcvNo;
    if (autoCopiedPcvIdRef.current === sourceKey) return;
    autoCopiedPcvIdRef.current = sourceKey;
    if (!source) {
      toast.error("This Petty Cash Voucher is no longer available for replenishment.");
      return;
    }
    if (!copiedPettyCashReferences.has(source.transactionNo)) {
      copyFromPettyCash([`${PaymentVoucherCopyPrefixes.PettyCashVoucher}:${source.id}`]);
    }
  }, [mode, sourcePcvId, sourcePcvNo, pettyCashVoucherCandidatesQuery.isSuccess, pettyCashVoucherCandidates, copiedPettyCashReferences]);

  useCashProcessAssistantPrefill("PCR", mode === PettyCashReplenishmentActionModes.Add, setValues);
  return {
    accountingEntries,
    duplicateEntry,
    insertEntry,
    moveEntry,
    addEntries,
    addEntry,
    applyVoucherRecord: (voucher: Parameters<typeof applyPettyCashVoucherToReplenishmentForm>[1]) => {
      const nextValues = applyPettyCashVoucherToReplenishmentForm(values, voucher);
      setValues(nextValues);
    },
    closePreview: () => setIsPreviewOpen(false),
    copyFromRecords,
    pettyCashVoucherCopyFromRecords: copyFromRecords,
    isCopyFromLoading: pettyCashVoucherCandidatesQuery.isFetching,
    refreshCopyFromRecords: () => pettyCashVoucherCandidatesQuery.refetch(),
    copyFromPettyCashVoucher: copyFromPettyCash,
    currencyOptions: transactionCurrency.currencyOptions,
    discardDraft,
    draft,
    errors,
    handleUpdateStatus,
    hasDiscardableChanges: isDirty,
    isDirty,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    isLoading: recordQuery.isLoading,
    isPreviewOpen,
    isReadonly,
    isTransactionNumberReadonly: isReadonly || !isTransactionNumberManual,
    isRecordMissing: mode !== PettyCashReplenishmentActionModes.Add && !recordQuery.isLoading && !record,
    isRecordLoading: mode !== PettyCashReplenishmentActionModes.Add && recordQuery.isLoading,
    isSubmitting: saveMutation.isPending || updateStatusMutation.isPending,
    mode,
    openPreview: () => setIsPreviewOpen(true),
    record,
    removeEntry,
    save: submit,
    saveForWorkflow,
    selectParty,
    saveDraft: draft.saveDraft,
    sourcePcvId,
    sourcePcvNo,
    setIsPreviewOpen,
    submit,
    totals: {
      ...totals,
      formattedAmount: formatPettyCashReplenishmentAmount(totals.totalAmount),
      formattedNetAmount: formatPettyCashReplenishmentAmount(totals.netAmount),
      formattedVatAmount: formatPettyCashReplenishmentAmount(totals.vatAmount),
      formattedEwtAmount: formatPettyCashReplenishmentAmount(totals.atcAmount),
      formattedDisburseAmount: formatPettyCashReplenishmentAmount(totals.disburseAmount),
    },
    updateCurrency,
    updateEntries,
    updateEntry,
    updateField,
    updateStatus: handleUpdateStatus,
    validate: (status?: PettyCashReplenishmentStatus) => {
      const nextValues = status ? { ...values, status } : values;
      const errs = nextValues.status === PettyCashReplenishmentStatuses.Draft ? {} : validatePettyCashReplenishmentForm(nextValues);
      setErrors(errs);
      return Object.keys(errs).length === 0;
    },
    values,
  };
}

function isPettyCashReplenishmentEntryPopulated(entry: PettyCashReplenishmentEntry) {
  return Boolean(
    entry.pettyCashNo.trim() || entry.employee?.trim() || entry.employeeCode?.trim() || entry.supplierName?.trim() || entry.amount.trim(),
  );
}

function createCopiedPettyCashReplenishmentEntry(overrides: Partial<PettyCashReplenishmentEntry>) {
  return {
    ...createBlankPettyCashReplenishmentEntry(),
    ...overrides,
  };
}
