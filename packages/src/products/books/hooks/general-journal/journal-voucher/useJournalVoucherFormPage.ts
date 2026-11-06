"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  JournalVoucherHref,
  JournalVoucherBaseCurrencyCode,
  JournalVoucherInputVatTaxType,
  JournalVoucherOutputVatTaxType,
  JournalVoucherEwtTaxType,
  JournalVoucherCwtTaxType,
  JournalVoucherFwtTaxType,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import {
  createJournalVoucherFormValues,
  isJournalVoucherPaymentSourceAvailable,
  getJournalVoucherPaymentSourceBalance,
  createJournalVoucherFromForm,
  createJournalVoucherDetail,
  calculateJournalVoucherDetailAmounts,
  normalizeJournalVoucherPartyTaxes,
  getJournalVoucherPartyTaxTypes,
  createJournalVoucherLine,
  getJournalVoucherTotals,
  getJournalVoucherDetailTotals,
  getJournalVoucherCopiedResponsibilityCenter,
  resolveJournalVoucherCopiedDisbursementType,
  isJournalVoucherGeneratedTaxLine,
  syncJournalVoucherInheritedParticulars,
  JournalVoucherGeneratedCwtLineIdPrefix,
  JournalVoucherGeneratedEwtLineIdPrefix,
  JournalVoucherGeneratedInputVatLineIdPrefix,
  JournalVoucherGeneratedOutputVatLineIdPrefix,
  renumberJournalVoucherLines,
  updateJournalVoucherFromForm,
} from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import {
  useJournalVoucherDetail,
  useJournalVoucherLookups,
  useJournalVoucherNumberSuggestion,
  useJournalVoucherStore,
} from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucher";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import { fetchCashVoucherById, fetchCashVoucherList, isGeneratedCashVoucherApiLine } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-voucher/CashVoucherApi";
import { fetchDisbursementVoucherById, fetchDisbursementVoucherList, isGeneratedDisbursementVoucherApiLine } from "@gr8books/frontend/products/books/services/cash-disbursement/disbursement-voucher/DisbursementVoucherApi";
import { fetchJournalVoucherMaintenanceTypes, fetchJournalVoucherPaymentSourceUsage } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { FetchMultiCurrencyRates } from "@gr8books/frontend/products/books/services/system-administration/multi-currency-setup/MultiCurrencySetupService";
import type {
  JournalVoucherActionMode,
  JournalVoucherFormErrors,
  JournalVoucherFormValues,
  JournalVoucherLine,
  JournalVoucherLineField,
  JournalVoucherLookupAccount,
  JournalVoucherLookupTax,
  JournalVoucherMaintenanceType,
  JournalVoucherSourceDetail,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import { validateJournalVoucherForm } from "@gr8books/frontend/products/books/validations/general-journal/journal-voucher/JournalVoucherValidation";
import { useQuery } from "@tanstack/react-query";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { reconcileJournalVoucherAdvance } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { applyJournalVoucherOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/JournalVoucherOcrMapper";

const JournalVoucherAddMode = "add";

export function useJournalVoucherFormPage() {
  const hasApprovalSetup = useHasActiveApprovalWorkflow("JV");
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const sourceVoucherKind = searchParams.get("sourceVoucherKind");
  const sourceVoucherId = searchParams.get("sourceVoucherId") ?? "";
  const workflowSourceKey = sourceVoucherId && (sourceVoucherKind === "CV" || sourceVoucherKind === "DV")
    ? `${sourceVoucherKind}:${sourceVoucherId}` : "";
  const records = useJournalVoucherStore((state) => state.records);
  const addRecord = useJournalVoucherStore((state) => state.addRecord);
  const updateRecord = useJournalVoucherStore((state) => state.updateRecord);
  const updateStatus = useJournalVoucherStore((state) => state.updateStatus);
  const isMutating = useJournalVoucherStore((state) => state.isMutating);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const mode = getActionMode(pathname);
  const detailQuery = useJournalVoucherDetail(params.recordId);
  const lookupsQuery = useJournalVoucherLookups();
  const partyStore = usePartyManagementStore();
  const numberSuggestionQuery = useJournalVoucherNumberSuggestion(mode === JournalVoucherAddMode);
  const isTransactionNumberReadonly =
    mode === JournalVoucherAddMode && (numberSuggestionQuery.isLoading || numberSuggestionQuery.data?.inputMode === "AUTO");
  const existingRecord = detailQuery.data ?? records.find((record) => record.id === params.recordId);
  const isReadonly = mode === "view" || existingRecord?.status === "Posted";
  const maintenanceTypesQuery = useQuery({
    queryKey: JournalVoucherQueryKeys.maintenanceTypes(activeCompanyId),
    queryFn: fetchJournalVoucherMaintenanceTypes,
    enabled: activeCompanyId !== null,
  });
  const taxAccountingContext = useMemo(
    () => ({
      accounts: lookupsQuery.data?.accounts ?? [],
      taxCodes: lookupsQuery.data?.taxCodes ?? [],
      parties: partyStore.records,
      maintenanceTypes: maintenanceTypesQuery.data ?? [],
    }),
    [lookupsQuery.data?.accounts, lookupsQuery.data?.taxCodes, partyStore.records, maintenanceTypesQuery.data],
  );
  const [values, setValues] = useState<JournalVoucherFormValues>(() => createJournalVoucherFormValues(existingRecord));
  const [initialValues, setInitialValues] = useState<JournalVoucherFormValues>(values);
  const hasDiscardableChanges = mode === "add"
    ? hasModuleDraftChanges(values, initialValues, ["transactionNo"])
    : JSON.stringify(values) !== JSON.stringify(initialValues);
  const [errors, setErrors] = useState<JournalVoucherFormErrors>({});
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isExchangeRateLoading, setIsExchangeRateLoading] = useState(false);
  const exchangeRateRequestIdRef = useRef(0);
  const hasAppliedNumberSuggestionRef = useRef(false);
  const hydratedRecordIdRef = useRef<string | null>(null);
  const autoCopiedVoucherRef = useRef<string | null>(null);
  const copyingPaymentVoucherRef = useRef(false);
  const displayValues = useMemo(
    () => syncJournalVoucherWithGeneratedTaxLines(values, taxAccountingContext),
    [taxAccountingContext, values],
  );
  const totals = useMemo(() => getJournalVoucherTotals(displayValues.lines), [displayValues.lines]);
  const detailTotals = useMemo(
    () => {
      const advanceLine = getJournalVoucherAdvanceClearingLine(displayValues, getJournalVoucherAccountingSourceLines(displayValues));
      const details = advanceLine
        ? displayValues.sourceDetails.filter((detail) => detail.source === "JV")
        : displayValues.sourceDetails;
      return getJournalVoucherDetailTotals(details, taxAccountingContext.taxCodes);
    },
    [displayValues, taxAccountingContext.taxCodes],
  );
  const cashVoucherCopyFromQuery = useQuery({
    refetchOnMount: "always",
    queryKey: JournalVoucherQueryKeys.paymentVoucherCopyFromCandidates("cash-voucher", activeCompanyId, activeBranchId),
    queryFn: async () => {
      const params = { branchUnitId: activeBranchId ?? undefined, limit: 500, status: "Posted" };
      const firstPage = await fetchCashVoucherList({ ...params, page: 1 });
      const remainingPages = await Promise.all(
        Array.from({ length: Math.max(0, firstPage.meta.totalPages - 1) }, (_, index) =>
          fetchCashVoucherList({ ...params, page: index + 2 }),
        ),
      );
      return [...firstPage.data, ...remainingPages.flatMap((page) => page.data)];
    },
    enabled: activeCompanyId !== null && activeBranchId !== null && !isReadonly,
  });
  const paymentSourceUsageQuery = useQuery({
    refetchOnMount: "always",
    queryKey: JournalVoucherQueryKeys.paymentSourceUsage(activeCompanyId, activeBranchId),
    queryFn: () => fetchJournalVoucherPaymentSourceUsage(activeBranchId),
    enabled: activeCompanyId !== null && activeBranchId !== null && !isReadonly,
  });
  const disbursementVoucherCopyFromQuery = useQuery({
    refetchOnMount: "always",
    queryKey: JournalVoucherQueryKeys.paymentVoucherCopyFromCandidates("disbursement-voucher", activeCompanyId, activeBranchId),
    queryFn: async () => {
      const params = { branchUnitId: activeBranchId ?? undefined, limit: 500, status: "Posted" };
      const firstPage = await fetchDisbursementVoucherList({ ...params, page: 1 });
      const remainingPages = await Promise.all(
        Array.from({ length: Math.max(0, firstPage.meta.totalPages - 1) }, (_, index) =>
          fetchDisbursementVoucherList({ ...params, page: index + 2 }),
        ),
      );
      return [...firstPage.data, ...remainingPages.flatMap((page) => page.data)];
    },
    enabled: activeCompanyId !== null && activeBranchId !== null && !isReadonly,
  });
  const isCashAdvanceExpenseFlow = values.sourceDetails.some((detail) => {
    const sources = detail.source === "CV" ? cashVoucherCopyFromQuery.data : detail.source === "DV" ? disbursementVoucherCopyFromQuery.data : [];
    return sources?.some((voucher) => voucher.voucherNo === detail.voucherNo && voucher.referenceModule === "Employee Advance");
  });
  const copyFromRecords = useMemo<AppCopyFromRecord[]>(() => {
    if (!paymentSourceUsageQuery.isSuccess) return [];
    const hasCopiedSource = values.sourceDetails.some((detail) => detail.source === "CV" || detail.source === "DV");
    const cashVouchers =
      (cashVoucherCopyFromQuery.data ?? [])
        .filter((voucher) => isJournalVoucherPaymentSourceAvailable("CV", voucher, paymentSourceUsageQuery.data, existingRecord?.id))
        .map((voucher) => ({
          amount: String(voucher.referenceModule === "Employee Advance" ? getJournalVoucherPaymentSourceBalance("CV", voucher, paymentSourceUsageQuery.data, existingRecord?.id) : voucher.amount),
          documentDate: voucher.voucherDate,
          id: `CV:${voucher.id}`,
          partyName: voucher.partyName,
          remarks: voucher.remarks,
          source: "Cash Voucher",
          sourceNo: voucher.voucherNo,
          disabled: hasCopiedSource,
          disabledReason: hasCopiedSource ? "Only one transaction can be copied to a journal voucher" : undefined,
        }));
    const disbursementVouchers =
      (disbursementVoucherCopyFromQuery.data ?? [])
        .filter((voucher) => isJournalVoucherPaymentSourceAvailable("DV", voucher, paymentSourceUsageQuery.data, existingRecord?.id))
        .map((voucher) => ({
          amount: String(voucher.referenceModule === "Employee Advance" ? getJournalVoucherPaymentSourceBalance("DV", voucher, paymentSourceUsageQuery.data, existingRecord?.id) : voucher.amount),
          documentDate: voucher.voucherDate,
          id: `DV:${voucher.id}`,
          partyName: voucher.partyName,
          remarks: voucher.remarks,
          source: "Disbursement Voucher",
          sourceNo: voucher.voucherNo,
          disabled: hasCopiedSource,
          disabledReason: hasCopiedSource ? "Only one transaction can be copied to a journal voucher" : undefined,
        }));

    return [...cashVouchers, ...disbursementVouchers];
  }, [cashVoucherCopyFromQuery.data, disbursementVoucherCopyFromQuery.data, paymentSourceUsageQuery.data, paymentSourceUsageQuery.isSuccess, existingRecord?.id, values.sourceDetails]);

  useEffect(() => {
    if (!detailQuery.data || hydratedRecordIdRef.current === detailQuery.data.id) {
      return;
    }

    hydratedRecordIdRef.current = detailQuery.data.id;
    const restoredValues = createJournalVoucherFormValues(detailQuery.data);
    setValues(restoredValues);
    setInitialValues(restoredValues);
    setErrors({});
  }, [detailQuery.data]);

  useEffect(() => {
    const suggestedTransactionNo = numberSuggestionQuery.data?.transactionNo;

    if (mode !== JournalVoucherAddMode || !suggestedTransactionNo || hasAppliedNumberSuggestionRef.current || values.transactionNo.trim() !== "") {
      return;
    }

    setValues((current) => (current.transactionNo.trim() === "" ? { ...current, transactionNo: suggestedTransactionNo } : current));
    setInitialValues((current) => ({ ...current, transactionNo: suggestedTransactionNo }));
    hasAppliedNumberSuggestionRef.current = true;
  }, [mode, numberSuggestionQuery.data?.transactionNo, values.transactionNo]);

  useEffect(() => {
    hasAppliedNumberSuggestionRef.current = false;
  }, [mode]);

  const draft = useModuleDraft({
    enabled: !isReadonly && (mode === "add" || Boolean(existingRecord)),
    initialValues,
    isDirty: hasDiscardableChanges,
    key: createModuleDraftKey({ mode, moduleId: mode === JournalVoucherAddMode && workflowSourceKey
      ? `general-journal:journal-voucher:source:${workflowSourceKey}` : "general-journal:journal-voucher", recordId: params.recordId }),
    setValues,
    values,
  });

  useEffect(() => {
    if (!workflowSourceKey || !lookupsQuery.isSuccess) return;
    const source = sourceVoucherKind === "CV"
      ? cashVoucherCopyFromQuery.data?.find((voucher) => voucher.id === sourceVoucherId)
      : disbursementVoucherCopyFromQuery.data?.find((voucher) => voucher.id === sourceVoucherId);
    if (!source) return;
    const projectValues = [source.projectCode, source.projectName, source.costCenter];
    const centers = lookupsQuery.data?.responsibilityCenters ?? [];
    setValues((current) => {
      if (!current.sourceDetails.some((detail) => detail.source === sourceVoucherKind && detail.voucherNo === source.voucherNo)) return current;
      const lines = current.lines.map((line) => ({ ...line,
        responsibilityCenter: getJournalVoucherCopiedResponsibilityCenter(line, projectValues, centers) }));
      const sourceDetails = current.sourceDetails.map((detail) => ({ ...detail,
        responsibilityCenter: getJournalVoucherCopiedResponsibilityCenter(detail, projectValues, centers) }));
      return lines.some((line, index) => line.responsibilityCenter !== current.lines[index].responsibilityCenter) ||
        sourceDetails.some((detail, index) => detail.responsibilityCenter !== current.sourceDetails[index].responsibilityCenter)
        ? { ...current, lines, sourceDetails } : current;
    });
  }, [workflowSourceKey, sourceVoucherKind, sourceVoucherId, cashVoucherCopyFromQuery.data, disbursementVoucherCopyFromQuery.data,
    lookupsQuery.isSuccess, lookupsQuery.data?.responsibilityCenters, values.sourceDetails]);

  useEffect(() => {
    if (values.sourceDetails.length === 0) {
      setValues((current) => current.sourceDetails.length ? current : { ...current, sourceDetails: [createJournalVoucherDetail({ particulars: current.remarks })] });
    }
  }, [values.sourceDetails.length]);

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const field = event.target.name as keyof JournalVoucherFormValues;

    if (isReadonly || (field === "transactionNo" && isTransactionNumberReadonly)) {
      return;
    }

    const fieldValue = event.target.value;

    if (field === "currencyType") {
      void updateCurrencyFromExchangeRates(fieldValue);
      return;
    }

    const value = field === "currencyRate" ? Number(fieldValue || 0) : fieldValue;

    setValues((current) => createHeaderUpdatedJournalVoucherValues(current, field, value as JournalVoucherFormValues[typeof field]));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateHeaderField(field: "transactionNo" | "documentDate", value: string) {
    if (isReadonly || (field === "transactionNo" && isTransactionNumberReadonly)) {
      return;
    }

    setValues((current) => createHeaderUpdatedJournalVoucherValues(current, field, value));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateAttachments(attachments: TransactionAttachment[]) {
    if (!isReadonly) setValues((current) => ({ ...current, attachments }));
  }

  function applyOcrAttachments(attachments: TransactionAttachment[]) {
    if (!isReadonly) setValues((current) => applyJournalVoucherOcr(current, attachments));
  }

  async function updateCurrencyFromExchangeRates(currencyCode: string) {
    const requestId = exchangeRateRequestIdRef.current + 1;

    exchangeRateRequestIdRef.current = requestId;
    setValues((current) => ({
      ...current,
      currencyType: currencyCode,
      currencyRate: currencyCode === JournalVoucherBaseCurrencyCode ? 1 : current.currencyRate,
    }));
    setErrors((current) => ({
      ...current,
      currencyType: undefined,
      currencyRate: undefined,
    }));

    if (currencyCode === JournalVoucherBaseCurrencyCode) {
      setIsExchangeRateLoading(false);
      return;
    }

    setIsExchangeRateLoading(true);

    try {
      const rates = await FetchMultiCurrencyRates(currencyCode);
      const phpRate = rates.find((rate) => rate.targetCurrencyCode === JournalVoucherBaseCurrencyCode);

      if (exchangeRateRequestIdRef.current !== requestId) {
        return;
      }

      if (!phpRate) {
        throw new Error("No PHP exchange rate returned.");
      }

      setValues((current) => ({
        ...current,
        currencyRate: normalizeExchangeRate(phpRate.exchangeRate),
      }));
    } catch {
      if (exchangeRateRequestIdRef.current === requestId) {
        setErrors((current) => ({
          ...current,
          currencyRate: "Could not load the exchange rate.",
        }));
        toast.error("Could not load the exchange rate for the selected currency.");
      }
    } finally {
      if (exchangeRateRequestIdRef.current === requestId) {
        setIsExchangeRateLoading(false);
      }
    }
  }

  function updateCurrencyType(currencyCode: string) {
    if (isReadonly) {
      return;
    }

    void updateCurrencyFromExchangeRates(currencyCode);
  }

  function updateCurrencyRate(value: string) {
    if (isReadonly) {
      return;
    }

    const parsedRate = Number(value);
    setValues((current) => ({
      ...current,
      currencyRate: value.trim() === "" || !Number.isFinite(parsedRate) ? 0 : parsedRate,
    }));
    setErrors((current) => ({ ...current, currencyRate: undefined }));
  }

  function updateLine(lineId: string, field: JournalVoucherLineField, value: string | number) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextValues = {
        ...current,
        lines: current.lines.map((line) => (line.id === lineId ? normalizeJournalVoucherLineUpdate(line, field, value) : line)),
      };

      return shouldEnsureTrailingBlankSourceLineForJournalVoucherField(field)
        ? ensureJournalVoucherTrailingBlankSourceLineForGeneratedTaxes(nextValues, taxAccountingContext)
        : nextValues;
    });
    clearLineError(lineId, field);
  }

  function addLines(count = 1) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      lines: [
        ...current.lines,
        ...Array.from({ length: count }, (_, index) =>
          createJournalVoucherLine(current.lines.length + index + 1, { particulars: current.remarks }),
        ),
      ],
    }));
    setErrors((current) => ({ ...current, lines: undefined }));
  }

  function addDetails(count = 1) {
    if (isReadonly) return;
    setValues((current) => ({
      ...current,
      sourceDetails: [...current.sourceDetails, ...Array.from({ length: count }, () => createJournalVoucherDetail({
        particulars: current.remarks,
        atcTreatment: "None",
      }))],
    }));
  }

  function getDetailParty(detail: JournalVoucherSourceDetail) {
    const name = detail.partyName?.trim().toLowerCase();
    if (!name) return undefined;
    return partyStore.records.find((party) => getPartyDisplayName(party).trim().toLowerCase() === name)
      ?? lookupsQuery.data?.parties.find((party) => party.name.trim().toLowerCase() === name);
  }

  function getDetailTaxTypes(detail: JournalVoucherSourceDetail) {
    return getJournalVoucherPartyTaxTypes(detail.maintenanceTypeSource, getDetailParty(detail));
  }

  function updateDetail(detailId: string, patch: Partial<JournalVoucherSourceDetail>, partyOverride?: Parameters<typeof normalizeJournalVoucherPartyTaxes>[2]) {
    if (isReadonly) return;
    setValues((current) => ({
      ...current,
      sourceDetails: current.sourceDetails.map((detail) => {
        if (detail.id !== detailId) return detail;
        if (detail.source !== "JV") {
          const next = {
            ...detail,
            ...(patch.particulars !== undefined ? { particulars: patch.particulars } : {}),
          };
          return patch.grossAmount !== undefined ? {
            ...next,
            ...calculateJournalVoucherDetailAmounts(next, patch.grossAmount),
          } : next;
        }
        const accountChanged = "maintenanceTypeId" in patch || "maintenanceTypeSource" in patch || "accountCode" in patch;
        const partyChanged = "partyName" in patch;
        const patched = { ...detail, ...patch };
        const party = partyOverride ?? getDetailParty(patched);
        const directionChanged = getDetailTaxTypes(detail).vat[0] !== getJournalVoucherPartyTaxTypes(patched.maintenanceTypeSource, party).vat[0];
        const next = accountChanged || partyChanged
          ? { ...patched, ...normalizeJournalVoucherPartyTaxes(patched, taxAccountingContext.taxCodes, party, partyChanged || directionChanged) }
          : patched;
        const normalized = next.atcTreatment === "Inclusive" || next.atcTreatment === "Gross Up"
          ? next
          : { ...next, atcTreatment: "None", atc: "", atcPercent: 0, atcAmount: 0 };
        if (!(accountChanged || partyChanged || "grossAmount" in patch || "vatType" in patch || "vatPercent" in patch || "atc" in patch || "atcPercent" in patch || "atcTreatment" in patch)) return normalized;
        const enteredAmount = "grossAmount" in patch || (normalized.atcTreatment === "Gross Up" && detail.atcTreatment !== "Gross Up")
          ? Number(normalized.grossAmount ?? 0)
          : detail.atcTreatment === "Gross Up"
            ? Number(detail.netPayableAmount ?? normalized.grossAmount ?? 0)
            : Number(normalized.grossAmount ?? 0);
        return {
          ...normalized,
          ...calculateJournalVoucherDetailAmounts(normalized, enteredAmount),
        };
      }),
    }));
  }

  function removeDetail(detailId: string) {
    if (isReadonly) return;
    setValues((current) => {
      const detail = current.sourceDetails.find((item) => item.id === detailId);
      if (detail?.source !== "JV") return current;
      const sourceDetails = current.sourceDetails.filter((item) => item.id !== detailId);
      return { ...current, sourceDetails: sourceDetails.length ? sourceDetails : [createJournalVoucherDetail({ particulars: current.remarks })] };
    });
  }

  function insertDetail(detailId: string, position: "above" | "below") {
    if (isReadonly) return;
    setValues((current) => {
      const index = current.sourceDetails.findIndex((item) => item.id === detailId);
      if (index < 0 || current.sourceDetails[index].source !== "JV") return current;
      const sourceDetails = [...current.sourceDetails];
      sourceDetails.splice(index + (position === "below" ? 1 : 0), 0, createJournalVoucherDetail({ particulars: current.remarks }));
      return { ...current, sourceDetails };
    });
  }

  function duplicateDetail(detailId: string) {
    if (isReadonly) return;
    setValues((current) => {
      const index = current.sourceDetails.findIndex((item) => item.id === detailId);
      if (index < 0 || current.sourceDetails[index].source !== "JV") return current;
      const sourceDetails = [...current.sourceDetails];
      sourceDetails.splice(index + 1, 0, createJournalVoucherDetail({ ...sourceDetails[index], id: createJournalVoucherDetail().id }));
      return { ...current, sourceDetails };
    });
  }

  async function copyFromPaymentVouchers(recordIds: string[]) {
    if (isReadonly || copyingPaymentVoucherRef.current) {
      return;
    }

    if (recordIds.length !== 1 || values.sourceDetails.some((detail) => detail.source === "CV" || detail.source === "DV")) {
      toast.error("Only one transaction can be copied to a journal voucher. Clear the entries before copying another.");
      return;
    }
    if (values.sourceDetails.some((detail) => detail.source === "JV" &&
      (detail.maintenanceTypeId || detail.partyName || Number(detail.grossAmount) !== 0 || Number(detail.debit) > 0 || Number(detail.credit) > 0))) {
      toast.error("Clear manually entered Journal Voucher Details before copying a payment voucher.");
      return;
    }
    if (values.lines.some((line) => !journalVoucherSourceLineIsBlank(line, values.remarks))) {
      toast.error("Clear manually entered Accounting Entries before copying a payment voucher.");
      return;
    }

    const selectedIds = new Set(recordIds);
    const cashVouchers = cashVoucherCopyFromQuery.data?.filter((voucher) => selectedIds.has(`CV:${voucher.id}`)) ?? [];
    const disbursementVouchers =
      disbursementVoucherCopyFromQuery.data?.filter((voucher) => selectedIds.has(`DV:${voucher.id}`)) ?? [];
    if (cashVouchers.length + disbursementVouchers.length === 0) {
      toast.error("No voucher was selected.");
      return;
    }

    copyingPaymentVoucherRef.current = true;
    try {
      // Refresh before applying so a selection from an old dialog cannot be reused.
      const usages = await fetchJournalVoucherPaymentSourceUsage(activeBranchId);
      if (cashVouchers.some((voucher) => !isJournalVoucherPaymentSourceAvailable("CV", voucher, usages, existingRecord?.id)) ||
        disbursementVouchers.some((voucher) => !isJournalVoucherPaymentSourceAvailable("DV", voucher, usages, existingRecord?.id))) {
        void paymentSourceUsageQuery.refetch();
        toast.error("This payment voucher is already used by another Journal Voucher for Cash Advance liquidation.");
        return;
      }
      const [fullCashVouchers, fullDisbursementVouchers] = await Promise.all([
        Promise.all(cashVouchers.map((voucher) => fetchCashVoucherById(voucher.id))),
        Promise.all(disbursementVouchers.map((voucher) => fetchDisbursementVoucherById(voucher.id))),
      ]);
      const sourceRows = [
        ...fullCashVouchers.map((voucher) => ({ prefix: "CV" as const, voucher,
          detailEntries: voucher.lineEntries.filter((entry) => !isGeneratedCashVoucherApiLine(entry)) })),
        ...fullDisbursementVouchers.map((voucher) => ({ prefix: "DV" as const, voucher,
          detailEntries: voucher.lineEntries.filter((entry) => !isGeneratedDisbursementVoucherApiLine(entry)) })),
      ];
      const existingSources = new Set(values.sourceDetails.map((detail) => `${detail.source}:${detail.voucherNo}`));
      if (sourceRows.some(({ prefix, voucher }) => existingSources.has(`${prefix}:${voucher.voucherNo}`))) {
        toast.error("One or more selected vouchers have already been copied to this JV.");
        return;
      }
      if (sourceRows.some(({ voucher }) => voucher.status !== "Posted")) {
        toast.error("Only posted vouchers can be copied to a JV.");
        return;
      }
      if (sourceRows.some(({ voucher }) => !voucher.journalEntries?.length)) {
        toast.error("A selected voucher has no accounting entries to copy.");
        return;
      }
      if (sourceRows.some(({ voucher }) => {
        const entries = voucher.journalEntries ?? [];
        const debit = entries.reduce((sum, entry) => sum + Number(entry.debit || 0), 0);
        const credit = entries.reduce((sum, entry) => sum + Number(entry.credit || 0), 0);
        return entries.some((entry) => !entry.accountCode || !entry.accountTitle || !Number.isFinite(Number(entry.debit)) || !Number.isFinite(Number(entry.credit))) ||
          debit <= 0 || Math.abs(debit - credit) > 0.01;
      })) {
        toast.error("A selected voucher has incomplete or unbalanced accounting entries.");
        return;
      }
      const sourceCurrency = sourceRows[0]?.voucher.currency;
      const sourceRate = Number(sourceRows[0]?.voucher.exchangeRate || 1);
      if (sourceRows.some(({ voucher }) => voucher.currency !== sourceCurrency || Math.abs(Number(voucher.exchangeRate || 1) - sourceRate) > 0.000001)) {
        toast.error("Selected vouchers must use the JV's currency and exchange rate.");
        return;
      }
      const maintenanceTypes = maintenanceTypesQuery.data ?? [];

      setValues((current) => {
        if (current.sourceDetails.some((detail) => detail.source === "CV" || detail.source === "DV")) return current;
        const sourceRemarks = sourceRows[0]?.voucher.remarks?.trim() || current.remarks;
        const copiedLines = sourceRows.flatMap(({ prefix, voucher }) => {
          const entries = voucher.journalEntries ?? [];
          if (voucher.referenceModule === "Employee Advance") {
            const advanceLines = entries.filter((entry) => Number(entry.debit) > 0);
            const originalAmount = advanceLines.reduce((sum, entry) => sum + Number(entry.debit), 0);
            const amount = getJournalVoucherPaymentSourceBalance(prefix, voucher, usages, existingRecord?.id);
            return advanceLines.map((entry, index) => createJournalVoucherLine(index + 1, { accountCode: entry.accountCode, accountTitle: entry.accountTitle, debit: 0, credit: Math.round(amount * Number(entry.debit) / originalAmount * 100) / 100, particulars: entry.particulars ?? "", partyCode: entry.partyCode || voucher.partyCode, partyName: entry.partyName || voucher.partyName, refNo: `${prefix}:${voucher.voucherNo}` }));
          }

          const orderedEntries = [
            ...entries.filter((entry) => Number(entry.debit || 0) > 0),
            ...entries.filter((entry) => Number(entry.debit || 0) <= 0),
          ];

          return orderedEntries.map((entry) =>
            createJournalVoucherLine(current.lines.length + 1, {
              accountCode: entry.accountCode,
              accountTitle: entry.accountTitle,
              credit: entry.credit,
              debit: entry.debit,
              particulars: entry.particulars?.trim() || voucher.remarks?.trim() || sourceRemarks,
              partyCode: entry.partyCode || voucher.partyCode,
              partyName: entry.partyName || voucher.partyName,
              refNo: entry.refNo || `${prefix}:${voucher.voucherNo}`,
              responsibilityCenter: getJournalVoucherCopiedResponsibilityCenter(entry,
                [voucher.projectCode, voucher.projectName, voucher.costCenter], lookupsQuery.data?.responsibilityCenters ?? []),
              // The source's journal entries already include tax postings.
              // Keep their amounts without generating a second set of tax rows.
              vatType: "",
              atcCode: "",
            }),
          );
        });
        const sourceDetails = sourceRows.flatMap(({ prefix, voucher, detailEntries }) =>
          detailEntries.map((entry) => {
            const disbursementTypeId = "disbursementTypeId" in entry ? entry.disbursementTypeId : undefined;
            const maintenanceType = resolveJournalVoucherCopiedDisbursementType({
              id: disbursementTypeId,
              name: entry.disbursementType,
              accountCode: entry.accountCode,
            }, maintenanceTypes);
            const taxDetails = entry.taxDetails;
            const rawVatType = entry.vatType || taxDetails?.vatType || taxDetails?.vatCode || "";
            const rawAtc = entry.atcCode || taxDetails?.atcCode || "";
            const vatTax = taxAccountingContext.taxCodes.find((tax) =>
              [tax.sourceKey, tax.taxCode, tax.taxAlias].some((value) => value?.trim().toLowerCase() === rawVatType.trim().toLowerCase()),
            );
            const atcTax = taxAccountingContext.taxCodes.find((tax) =>
              [tax.sourceKey, tax.taxCode, tax.taxAlias, tax.officialAtcCode, tax.atc].some((value) => value?.trim().toLowerCase() === rawAtc.trim().toLowerCase()),
            );
            const availableAmount = voucher.referenceModule === "Employee Advance" ? getJournalVoucherPaymentSourceBalance(prefix, voucher, usages, existingRecord?.id) : undefined;
            const grossAmount = availableAmount ?? Number(taxDetails?.grossAmount ?? Math.max(Number(entry.debit || 0), Number(entry.credit || 0)));
            return createJournalVoucherDetail({
              source: prefix,
              voucherNo: voucher.voucherNo,
              maintenanceTypeId: maintenanceType?.id ?? "",
              maintenanceTypeSource: maintenanceType?.source ?? "",
              maintenanceTypeName: maintenanceType?.name ?? entry.disbursementType ?? "",
              accountCode: entry.accountCode,
              accountTitle: entry.accountName,
              particulars: entry.particulars?.trim() || entry.remarks?.trim() || voucher.remarks?.trim() || sourceRemarks,
              grossAmount,
              partyName: entry.partyName || voucher.partyName,
              vatType: vatTax ? getJournalVoucherTaxOptionValue(vatTax) : rawVatType,
              vatPercent: Number(taxDetails?.vatPercent ?? vatTax?.taxRate ?? 0),
              netOfVat: availableAmount ?? Number(taxDetails?.netAmount ?? grossAmount),
              vatAmount: Number(taxDetails?.vatAmount ?? 0),
              atc: taxDetails?.atcTreatment === "Inclusive" || taxDetails?.atcTreatment === "Gross Up" ? (atcTax ? getJournalVoucherTaxOptionValue(atcTax) : rawAtc) : "",
              atcTreatment: taxDetails?.atcTreatment === "Inclusive" || taxDetails?.atcTreatment === "Gross Up" ? taxDetails.atcTreatment : "None",
              atcPercent: taxDetails?.atcTreatment === "Inclusive" || taxDetails?.atcTreatment === "Gross Up" ? Number(taxDetails?.atcPercent ?? atcTax?.taxRate ?? 0) : 0,
              atcAmount: taxDetails?.atcTreatment === "Inclusive" || taxDetails?.atcTreatment === "Gross Up" ? Number(taxDetails?.atcAmount ?? 0) : 0,
              netPayableAmount: availableAmount ?? Number(taxDetails?.amount ?? grossAmount),
              responsibilityCenter: getJournalVoucherCopiedResponsibilityCenter(entry,
                [voucher.projectCode, voucher.projectName, voucher.costCenter], lookupsQuery.data?.responsibilityCenters ?? []),
              referenceNo: `${prefix}:${voucher.voucherNo}`,
              debit: availableAmount ?? Number(entry.debit || 0),
              credit: Number(entry.credit || 0),
            });
          }),
        );
        const nextValues = {
          ...current,
          currencyType: sourceCurrency ?? current.currencyType,
          currencyRate: sourceRate,
          lines: renumberJournalVoucherLines(copiedLines),
          sourceDetails,
          remarks: sourceRemarks,
        };

        return ensureJournalVoucherTrailingBlankSourceLineForGeneratedTaxes(
          nextValues,
          taxAccountingContext,
        );
      });
      setErrors({});
      toast.success("Voucher details copied to the JV.");
    } catch {
      toast.error("Unable to load the selected voucher details.");
    } finally {
      copyingPaymentVoucherRef.current = false;
    }
  }

  useEffect(() => {
    if (mode !== JournalVoucherAddMode || !sourceVoucherId || (sourceVoucherKind !== "CV" && sourceVoucherKind !== "DV")) return;
    const sourceKey = `${sourceVoucherKind}:${sourceVoucherId}`;
    if (autoCopiedVoucherRef.current === sourceKey) return;
    if (values.sourceDetails.some((detail) => detail.source === sourceVoucherKind)) {
      autoCopiedVoucherRef.current = sourceKey;
      return;
    }
    const sourceQuery = sourceVoucherKind === "CV" ? cashVoucherCopyFromQuery : disbursementVoucherCopyFromQuery;
    if (!sourceQuery.isFetchedAfterMount || sourceQuery.isFetching || !paymentSourceUsageQuery.isFetchedAfterMount || paymentSourceUsageQuery.isFetching) return;
    if (!sourceQuery.isSuccess || !paymentSourceUsageQuery.isSuccess || !maintenanceTypesQuery.isSuccess || !lookupsQuery.isSuccess) return;
    autoCopiedVoucherRef.current = sourceKey;
    if (!sourceQuery.data?.some((voucher) => voucher.id === sourceVoucherId && isJournalVoucherPaymentSourceAvailable(sourceVoucherKind, voucher, paymentSourceUsageQuery.data, existingRecord?.id))) {
      toast.error("This payment voucher is no longer available for Journal Voucher copying.");
      return;
    }
    void copyFromPaymentVouchers([sourceKey]);
  }, [mode, sourceVoucherKind, sourceVoucherId, cashVoucherCopyFromQuery, disbursementVoucherCopyFromQuery, paymentSourceUsageQuery, existingRecord?.id, maintenanceTypesQuery.isSuccess, lookupsQuery.isSuccess, values.sourceDetails]);

  function removeLine(lineId: string) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextLines = current.lines.filter((line) => line.id !== lineId);

      return {
        ...current,
        lines: renumberJournalVoucherLines(
          nextLines.length > 0 ? nextLines : [createJournalVoucherLine(1, { particulars: current.remarks })],
        ),
      };
    });
    setErrors((current) => ({ ...current, balance: undefined, lines: undefined }));
  }

  function insertLine(lineId: string, position: "above" | "below") {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const rowIndex = current.lines.findIndex((line) => line.id === lineId);
      const insertIndex = rowIndex === -1 ? current.lines.length : rowIndex + (position === "below" ? 1 : 0);
      const nextLines = [...current.lines];

      nextLines.splice(insertIndex, 0, createJournalVoucherLine(insertIndex + 1, { particulars: current.remarks }));

      return {
        ...current,
        lines: renumberJournalVoucherLines(nextLines),
      };
    });
    setErrors((current) => ({ ...current, lines: undefined }));
  }

  function duplicateLine(lineId: string) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const rowIndex = current.lines.findIndex((line) => line.id === lineId);
      const sourceLine = current.lines[rowIndex];

      if (!sourceLine) {
        return current;
      }

      const nextLines = [...current.lines];

      nextLines.splice(rowIndex + 1, 0, {
        ...sourceLine,
        id: `jv-line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      });

      return {
        ...current,
        lines: renumberJournalVoucherLines(nextLines),
      };
    });
    setErrors((current) => ({ ...current, lines: undefined }));
  }

  function moveLine(fromLineId: string, toLineId: string) {
    if (isReadonly || fromLineId === toLineId) {
      return;
    }

    setValues((current) => {
      const fromIndex = current.lines.findIndex((line) => line.id === fromLineId);
      const toIndex = current.lines.findIndex((line) => line.id === toLineId);

      if (fromIndex === -1 || toIndex === -1) {
        return current;
      }

      const nextLines = [...current.lines];
      const [movedLine] = nextLines.splice(fromIndex, 1);

      nextLines.splice(toIndex, 0, movedLine);

      return {
        ...current,
        lines: renumberJournalVoucherLines(nextLines),
      };
    });
  }

  function clearLines(action: ModuleDataEntryClearAction) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextLines = action === "all" ? [] : current.lines.filter((line) => !shouldClearLine(line, action));

      return {
        ...current,
        lines: renumberJournalVoucherLines(
          nextLines.length > 0 ? nextLines : [createJournalVoucherLine(1, { particulars: current.remarks })],
        ),
        sourceDetails: action === "all" ? [createJournalVoucherDetail({ particulars: current.remarks })] : current.sourceDetails,
      };
    });
    setErrors((current) => ({ ...current, balance: undefined, lines: undefined }));
  }

  async function saveVoucher(status: "Draft" | "For Approval") {
    if (isReadonly) {
      return;
    }

    const submitValues = { ...syncJournalVoucherWithGeneratedTaxLines(values, taxAccountingContext), status };
    const nextErrors = validateJournalVoucherForm(submitValues);
    if (status === "Draft") {
      delete nextErrors.lines;
      delete nextErrors.lineErrors;
      delete nextErrors.balance;
      if (mode === "add") delete nextErrors.transactionNo;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted journal voucher fields before saving.");
      return;
    }

    if (mode === "edit" && !existingRecord) {
      toast.error("Could not find the journal voucher to update.");
      return;
    }

    try {
      if (mode === "edit" && existingRecord) {
        await updateRecord(updateJournalVoucherFromForm(existingRecord, submitValues));
      } else {
        await addRecord(createJournalVoucherFromForm(submitValues));
      }
      draft.clearDraft();
      router.push(JournalVoucherHref);
    } catch {
      // The mutation displays the API error and keeps the form available.
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveVoucher("For Approval");
  }

  function discardDraft() {
    draft.clearDraft();
    setErrors({});
    if (mode === "add") {
      const resetValues = { ...createJournalVoucherFormValues(), transactionNo: numberSuggestionQuery.data?.transactionNo ?? "" };
      setValues(resetValues);
      setInitialValues(resetValues);
    } else {
      const resetValues = createJournalVoucherFormValues(existingRecord);
      setValues(resetValues);
      setInitialValues(resetValues);
    }
  }

  function handleConfirmCancelVoucher() {
    if (!existingRecord) {
      toast.error("Could not find the journal voucher to cancel.");
      return;
    }

    updateStatus(existingRecord.id, "Cancelled");
    setIsCancelDialogOpen(false);
    router.push(JournalVoucherHref);
  }

  function clearLineError(lineId: string, field: JournalVoucherLineField) {
    const fieldsToClear: JournalVoucherLineField[] = field === "debit" || field === "credit" ? ["debit", "credit"] : [field];

    setErrors((current) => ({
      ...current,
      balance: undefined,
      lineErrors: {
        ...current.lineErrors,
        [lineId]: fieldsToClear.reduce(
          (lineErrors, currentField) => ({
            ...lineErrors,
            [currentField]: undefined,
          }),
          { ...current.lineErrors?.[lineId] },
        ),
      },
    }));
  }

  return {
    addDetails,
    isCashAdvanceExpenseFlow,
    isCashAdvanceLiquidation: Boolean(getJournalVoucherAdvanceClearingLine(displayValues, getJournalVoucherAccountingSourceLines(displayValues))),
    addLines,
    clearLines,
    copyFromPaymentVouchers,
    copyFromRecords,
    isCopyFromLoading: cashVoucherCopyFromQuery.isFetching || disbursementVoucherCopyFromQuery.isFetching || paymentSourceUsageQuery.isFetching,
    refreshCopyFromRecords: () => Promise.all([cashVoucherCopyFromQuery.refetch(), disbursementVoucherCopyFromQuery.refetch(), paymentSourceUsageQuery.refetch()]),
    maintenanceTypes: maintenanceTypesQuery.data ?? [],
    duplicateLine,
    duplicateDetail,
    errors,
    hasDiscardableChanges,
    hasApprovalSetup,
    discardDraft,
    saveDraft: draft.saveDraft,
    saveVoucher,
    existingRecord,
    handleConfirmCancelVoucher,
    handleInputChange,
    updateHeaderField,
    updateAttachments,
    applyOcrAttachments,
    handleSubmit,
    insertLine,
    insertDetail,
    isCancelDialogOpen,
    isExchangeRateLoading,
    isMutating,
    isReadonly,
    isTransactionNumberReadonly,
    isRecordLoading: (mode === "edit" || mode === "view") && !existingRecord && detailQuery.isLoading,
    mode,
    moveLine,
    needsRecord: mode === "edit" || mode === "view",
    removeLine,
    removeDetail,
    setIsCancelDialogOpen,
    totals,
    detailTotals,
    updateLine,
    updateDetail,
    getDetailTaxTypes,
    updateCurrencyType,
    updateCurrencyRate,
    values: displayValues,
  };
}

type JournalVoucherTaxAccountingContext = {
  accounts: JournalVoucherLookupAccount[];
  taxCodes: JournalVoucherLookupTax[];
  parties: Array<{ partyCodeNo: string; employeePayableAccount: string }>;
  maintenanceTypes: JournalVoucherMaintenanceType[];
};

type JournalVoucherTaxAccountFallback = {
  accountCode: string;
  accountTitle: string;
};

type JournalVoucherGeneratedTaxLineConfig = {
  accountCandidates: JournalVoucherTaxAccountFallback[];
  idPrefix: string;
  side: "credit" | "debit";
  type: "vat" | "withholding";
};

function syncJournalVoucherWithGeneratedTaxLines(
  values: JournalVoucherFormValues,
  taxAccountingContext: JournalVoucherTaxAccountingContext,
): JournalVoucherFormValues {
  if (values.status === "Posted") return values;
  const sourceLines = getJournalVoucherAccountingSourceLines(values);

  const nextLines: JournalVoucherLine[] = [];

  for (const sourceLine of sourceLines) {
    const normalizedSourceLine = normalizeJournalVoucherSourceLineTaxValues(sourceLine, taxAccountingContext.taxCodes);
    const generatedLines = createJournalVoucherGeneratedTaxLines(values, normalizedSourceLine, taxAccountingContext);
    const vatLine = generatedLines.find(
      (line) =>
        line.id.startsWith(JournalVoucherGeneratedInputVatLineIdPrefix) || line.id.startsWith(JournalVoucherGeneratedOutputVatLineIdPrefix),
    );

    // Detail amounts are already net of VAT; only legacy accounting lines need the deduction.
    const isDetailLine = values.sourceDetails.some((detail) => detail.source === "JV" && normalizedSourceLine.id === `jv-detail-line-${detail.id}`);
    nextLines.push(isDetailLine ? normalizedSourceLine : deductJournalVoucherVatAmountFromSourceLine(normalizedSourceLine, vatLine), ...generatedLines);
  }

  const advanceLine = getJournalVoucherAdvanceClearingLine(values, sourceLines);
  const employee = advanceLine ? taxAccountingContext.parties.find((party) => party.partyCodeNo === advanceLine.partyCode) : undefined;
  const payableType = taxAccountingContext.maintenanceTypes.find((type) => type.source === "DISBURSEMENT" && type.id === employee?.employeePayableAccount);
  const payableAccount = taxAccountingContext.accounts.find((account) => account.id === payableType?.accountId);
  const accountingLines = advanceLine
    ? reconcileJournalVoucherAdvance(nextLines, advanceLine, payableAccount)
    : nextLines;

  return {
    ...values,
    lines: renumberJournalVoucherLines(accountingLines.length > 0 ? accountingLines : [createJournalVoucherLine(1, { particulars: values.remarks })]),
  };
}

function getJournalVoucherAdvanceClearingLine(values: JournalVoucherFormValues, sourceLines: JournalVoucherLine[]) {
  const copiedDetails = values.sourceDetails.filter((detail) => detail.source === "CV" || detail.source === "DV");
  const manualDetails = values.sourceDetails.filter((detail) => detail.source === "JV");
  if (!copiedDetails.length || !manualDetails.some((detail) => Number(detail.grossAmount) !== 0) ||
    manualDetails.some((detail) => detail.maintenanceTypeSource === "COLLECTION" || detail.maintenanceTypeSource === "SERVICE")) return undefined;
  const manualLineIds = new Set(manualDetails.map((detail, index) => `jv-detail-line-${detail.id ?? index}`));
  const copiedLines = sourceLines.filter((line) => !manualLineIds.has(line.id) && line.refNo.trim() && (line.accountCode || line.accountTitle));
  // Employee-advance copying creates one credit to the original advance debit account.
  // Ordinary copied vouchers retain both posting sides and must not receive this adjustment.
  if (copiedLines.length !== 1) return undefined;
  const line = copiedLines[0];
  const advanceDetails = copiedDetails.filter((detail) =>
    Number(detail.debit) > 0 && detail.accountCode === line.accountCode &&
    line.refNo === `${detail.source}:${detail.voucherNo}`,
  );
  // Use the original release amount so reopening or recalculating a draft never deducts withholding twice.
  return Number(line.credit) >= 0 && Number(line.debit) === 0 && advanceDetails.length
    ? { ...line, credit: advanceDetails.reduce((sum, detail) => sum + Number(detail.debit), 0) }
    : undefined;
}

function getJournalVoucherAccountingSourceLines(values: JournalVoucherFormValues): JournalVoucherLine[] {
  const storedLines = getJournalVoucherTaxSourceLines(values.lines);
  const manualDetails = values.sourceDetails.filter((detail) => detail.source === "JV" && (
    detail.maintenanceTypeId || detail.accountCode || detail.partyName?.trim() || Number(detail.grossAmount) !== 0
  ));
  const hasCopiedDetails = values.sourceDetails.some((detail) => detail.source === "CV" || detail.source === "DV");

  // Saved accounting lines receive database IDs, but manual JV details remain their source of truth.
  if (manualDetails.length === 0) {
    // Ignore copied debit placeholders without an account, including restored drafts.
    const populatedLines = storedLines.filter((line) => !journalVoucherSourceLineIsBlank(line, values.remarks) &&
      (!hasCopiedDetails || (line.refNo.trim() && (line.accountCode.trim() || line.accountTitle.trim()))));
    return populatedLines.length ? populatedLines : [createJournalVoucherLine(1, { id: "jv-line-placeholder" })];
  }

  const detailLines = manualDetails.map((detail, index) => {
    const legacyDebit = Number(detail.debit || 0);
    const legacyCredit = Number(detail.credit || 0);
    const grossAmount = Number(detail.grossAmount || 0);
    const netOfVat = Number(detail.netOfVat || 0);
    const signedAmount = netOfVat !== 0 && (grossAmount === 0 || Math.sign(netOfVat) === Math.sign(grossAmount))
      ? netOfVat
      : grossAmount || Number(detail.netPayableAmount || 0);
    const amount = Math.abs(signedAmount);
    const isCredit = detail.maintenanceTypeSource === "COLLECTION" || detail.maintenanceTypeSource === "SERVICE";
    const useLegacyAmounts = grossAmount === 0 && (legacyDebit > 0 || legacyCredit > 0);
    const credit = grossAmount < 0 ? !isCredit : isCredit;

    return createJournalVoucherLine(index + 1, {
      id: `jv-detail-line-${detail.id ?? index}`,
      accountCode: detail.accountCode,
      accountTitle: detail.accountTitle,
      particulars: detail.particulars || values.remarks,
      partyName: detail.partyName ?? "",
      responsibilityCenter: detail.responsibilityCenter ?? "",
      refNo: detail.referenceNo ?? "",
      debit: useLegacyAmounts ? legacyDebit : credit ? 0 : amount,
      credit: useLegacyAmounts ? legacyCredit : credit ? amount : 0,
      vatType: detail.vatType ?? "",
      atcCode: detail.atcTreatment === "Inclusive" || detail.atcTreatment === "Gross Up" ? detail.atc ?? "" : "",
    });
  });
  if (!hasCopiedDetails) return detailLines;

  // Keep the copied postings and rebuild only the lines owned by manual details.
  const detailLineIds = new Set(manualDetails.map((detail, index) => `jv-detail-line-${detail.id ?? index}`));
  const copiedLines = storedLines.filter((line) => !detailLineIds.has(line.id) &&
    line.refNo.trim() && !journalVoucherSourceLineIsBlank(line, values.remarks) && (line.accountCode || line.accountTitle));
  return [...copiedLines, ...detailLines];
}

function ensureJournalVoucherTrailingBlankSourceLineForGeneratedTaxes(
  values: JournalVoucherFormValues,
  taxAccountingContext: JournalVoucherTaxAccountingContext,
): JournalVoucherFormValues {
  if (!journalVoucherHasGeneratedTaxLines(values, taxAccountingContext)) {
    return values;
  }

  const sourceLines = getJournalVoucherTaxSourceLines(values.lines);
  const lastSourceLine = sourceLines[sourceLines.length - 1];

  if (lastSourceLine && journalVoucherSourceLineIsBlank(lastSourceLine, values.remarks)) {
    return values;
  }

  return {
    ...values,
    lines: renumberJournalVoucherLines([...values.lines, createJournalVoucherLine(values.lines.length + 1)]),
  };
}

function journalVoucherHasGeneratedTaxLines(values: JournalVoucherFormValues, taxAccountingContext: JournalVoucherTaxAccountingContext) {
  if (taxAccountingContext.taxCodes.length === 0) {
    return false;
  }

  return getJournalVoucherTaxSourceLines(values.lines).some((line) => {
    const normalizedLine = normalizeJournalVoucherSourceLineTaxValues(line, taxAccountingContext.taxCodes);

    return createJournalVoucherGeneratedTaxLines(values, normalizedLine, taxAccountingContext).length > 0;
  });
}

function createJournalVoucherGeneratedTaxLines(
  values: JournalVoucherFormValues,
  sourceLine: JournalVoucherLine,
  taxAccountingContext: JournalVoucherTaxAccountingContext,
) {
  if (shouldSkipJournalVoucherGeneratedTaxSourceLine(sourceLine)) {
    return [];
  }

  return [
    createJournalVoucherGeneratedTaxLine(
      values,
      sourceLine,
      sourceLine.vatType,
      [JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType],
      taxAccountingContext,
    ),
    createJournalVoucherGeneratedTaxLine(
      values,
      sourceLine,
      sourceLine.atcCode,
      [JournalVoucherEwtTaxType, JournalVoucherCwtTaxType, JournalVoucherFwtTaxType],
      taxAccountingContext,
    ),
  ].filter((line): line is JournalVoucherLine => Boolean(line));
}

function getJournalVoucherTaxSourceLines(lines: JournalVoucherLine[]) {
  return lines.filter((line) => !isJournalVoucherGeneratedOrPersistedTaxLine(line));
}

function isJournalVoucherGeneratedOrPersistedTaxLine(line: JournalVoucherLine) {
  return isJournalVoucherGeneratedTaxLine(line) || isJournalVoucherPersistedGeneratedTaxLine(line);
}

function isJournalVoucherPersistedGeneratedTaxLine(line: JournalVoucherLine) {
  if (!isJournalVoucherTaxAccountLine(line)) {
    return false;
  }

  const vatType = normalizeJournalVoucherAccountText(line.vatType);
  const atcCode = line.atcCode.trim();

  return (
    vatType === "input vat" ||
    vatType === "output vat" ||
    vatType === "ewt" ||
    vatType === "cwt" ||
    atcCode !== "" ||
    line.vatType.trim() !== ""
  );
}

function createJournalVoucherGeneratedTaxLine(
  values: JournalVoucherFormValues,
  sourceLine: JournalVoucherLine,
  taxValue: string,
  taxTypes: string[],
  taxAccountingContext: JournalVoucherTaxAccountingContext,
) {
  const taxCode = findJournalVoucherTaxCode(taxAccountingContext.taxCodes, taxValue, taxTypes);

  if (!taxCode) {
    return null;
  }

  const taxRate = normalizeJournalVoucherTaxRate(taxCode.taxRate);
  const sourceAmount = getJournalVoucherLineAmount(sourceLine);
  const sourceDetail = values.sourceDetails.find((detail) =>
    detail.source === "JV" && sourceLine.id === `jv-detail-line-${detail.id}`,
  );
  const detailTaxAmount = taxTypes.includes(JournalVoucherInputVatTaxType) ? sourceDetail?.vatAmount : sourceDetail?.atcAmount;
  const taxAmount = roundJournalVoucherAccountingAmount(detailTaxAmount !== undefined
    ? Math.abs(Number(detailTaxAmount))
    : (sourceAmount * taxRate) / 100);

  if (taxAmount <= 0) {
    return null;
  }

  const config = getJournalVoucherGeneratedTaxLineConfig(taxCode);
  const account = getJournalVoucherTaxAccount(taxAccountingContext.accounts, config);
  const isReversedDetail = values.sourceDetails.some((detail) =>
    detail.source === "JV" && Number(detail.grossAmount) < 0 && sourceLine.id === `jv-detail-line-${detail.id}`,
  );
  const taxSide = isReversedDetail ? (config.side === "debit" ? "credit" : "debit") : config.side;
  const amounts = getSignedJournalVoucherAccountingAmounts(taxAmount, taxSide);

  return createJournalVoucherLine(sourceLine.lineNumber + 1, {
    id: `${config.idPrefix}${sourceLine.id}`,
    accountCode: account.accountCode,
    accountTitle: account.accountTitle,
    atcCode: config.type === "withholding" ? getJournalVoucherTaxOptionValue(taxCode) : "",
    credit: amounts.credit,
    debit: amounts.debit,
    particulars: getJournalVoucherGeneratedTaxParticulars(values, sourceLine),
    partyCode: sourceLine.partyCode,
    partyName: sourceLine.partyName,
    refNo: sourceLine.refNo,
    responsibilityCenter: sourceLine.responsibilityCenter,
    vatType: getJournalVoucherGeneratedTaxVatTypeLabel(taxCode),
  });
}

function getJournalVoucherGeneratedTaxVatTypeLabel(taxCode: JournalVoucherLookupTax) {
  switch (taxCode.taxType) {
    case JournalVoucherInputVatTaxType:
      return "Input VAT";
    case JournalVoucherOutputVatTaxType:
      return "Output VAT";
    case JournalVoucherEwtTaxType:
      return JournalVoucherEwtTaxType;
    case JournalVoucherCwtTaxType:
      return JournalVoucherCwtTaxType;
    default:
      return taxCode.taxType;
  }
}

function getJournalVoucherGeneratedTaxLineConfig(taxCode: JournalVoucherLookupTax): JournalVoucherGeneratedTaxLineConfig {
  switch (taxCode.taxType) {
    case JournalVoucherInputVatTaxType:
      return {
        accountCandidates: [
          { accountCode: "1010104003", accountTitle: "Input VAT" },
          { accountCode: "2010002011", accountTitle: "Input VAT" },
          { accountCode: "1010104007", accountTitle: "Input Tax" },
        ],
        idPrefix: JournalVoucherGeneratedInputVatLineIdPrefix,
        side: "debit",
        type: "vat",
      };
    case JournalVoucherOutputVatTaxType:
      return {
        accountCandidates: [
          { accountCode: "2010002005", accountTitle: "Output VAT" },
          { accountCode: "2010002006", accountTitle: "VAT Payable" },
          { accountCode: "2010002004", accountTitle: "Deferred Output VAT" },
        ],
        idPrefix: JournalVoucherGeneratedOutputVatLineIdPrefix,
        side: "credit",
        type: "vat",
      };
    case JournalVoucherCwtTaxType:
      return {
        accountCandidates: [
          { accountCode: "1010104008", accountTitle: "Creditable Withholding Tax" },
          { accountCode: "1010104009", accountTitle: "Withholding Tax Receivable" },
          { accountCode: "1010104002", accountTitle: "Bir 2307 - Creditable Withheld Taxes" },
        ],
        idPrefix: JournalVoucherGeneratedCwtLineIdPrefix,
        side: "debit",
        type: "withholding",
      };
    case JournalVoucherFwtTaxType:
      return {
        accountCandidates: [
          { accountCode: "", accountTitle: "Final Withholding Tax Payable" },
          { accountCode: "", accountTitle: "Final Withholding Tax" },
        ],
        idPrefix: JournalVoucherGeneratedEwtLineIdPrefix,
        side: "credit",
        type: "withholding",
      };
    default:
      return {
        accountCandidates: [
          { accountCode: "2010002002", accountTitle: "Expanded Withholding Tax" },
          { accountCode: "2010002001", accountTitle: "Creditable Withholding Tax" },
        ],
        idPrefix: JournalVoucherGeneratedEwtLineIdPrefix,
        side: "credit",
        type: "withholding",
      };
  }
}

function getJournalVoucherTaxAccount(
  accounts: JournalVoucherLookupAccount[],
  config: JournalVoucherGeneratedTaxLineConfig,
): JournalVoucherTaxAccountFallback {
  const account = findJournalVoucherTaxAccount(accounts, config.accountCandidates, config.side);
  const fallback = config.accountCandidates[0];

  return {
    accountCode: account?.accountCode ?? fallback.accountCode,
    accountTitle: account?.accountTitle ?? fallback.accountTitle,
  };
}

function findJournalVoucherTaxAccount(
  accounts: JournalVoucherLookupAccount[],
  candidates: JournalVoucherTaxAccountFallback[],
  side: "credit" | "debit",
) {
  const activeAccounts = accounts.filter((account) => account.status.trim().toUpperCase() !== "INACTIVE");

  return (
    findJournalVoucherTaxAccountByPriority(activeAccounts, candidates, side, "code-and-side") ??
    findJournalVoucherTaxAccountByPriority(activeAccounts, candidates, side, "title-and-side") ??
    findJournalVoucherTaxAccountByPriority(activeAccounts, candidates, side, "code") ??
    findJournalVoucherTaxAccountByPriority(activeAccounts, candidates, side, "title") ??
    findJournalVoucherTaxAccountByPriority(activeAccounts, candidates, side, "contains-title-and-side") ??
    findJournalVoucherTaxAccountByPriority(activeAccounts, candidates, side, "contains-title")
  );
}

function findJournalVoucherTaxAccountByPriority(
  accounts: JournalVoucherLookupAccount[],
  candidates: JournalVoucherTaxAccountFallback[],
  side: "credit" | "debit",
  priority: "code" | "code-and-side" | "contains-title" | "contains-title-and-side" | "title" | "title-and-side",
) {
  for (const candidate of candidates) {
    const account = accounts.find((row) => isJournalVoucherTaxAccountMatch(row, candidate, side, priority));

    if (account) {
      return account;
    }
  }

  return undefined;
}

function isJournalVoucherTaxAccountMatch(
  account: JournalVoucherLookupAccount,
  candidate: JournalVoucherTaxAccountFallback,
  side: "credit" | "debit",
  priority: "code" | "code-and-side" | "contains-title" | "contains-title-and-side" | "title" | "title-and-side",
) {
  const candidateCode = candidate.accountCode.trim();
  const candidateTitle = normalizeJournalVoucherAccountText(candidate.accountTitle);
  const accountCode = account.accountCode.trim();
  const accountTitle = normalizeJournalVoucherAccountText(account.accountTitle);
  const sideMatches = account.accountNature.trim().toLowerCase() === side;

  switch (priority) {
    case "code-and-side":
      return candidateCode !== "" && accountCode === candidateCode && sideMatches;
    case "title-and-side":
      return candidateTitle !== "" && accountTitle === candidateTitle && sideMatches;
    case "code":
      return candidateCode !== "" && accountCode === candidateCode;
    case "title":
      return candidateTitle !== "" && accountTitle === candidateTitle;
    case "contains-title-and-side":
      return candidateTitle !== "" && accountTitle.includes(candidateTitle) && sideMatches;
    case "contains-title":
      return candidateTitle !== "" && accountTitle.includes(candidateTitle);
  }
}

function deductJournalVoucherVatAmountFromSourceLine(sourceLine: JournalVoucherLine, vatLine: JournalVoucherLine | undefined) {
  if (!vatLine) {
    return sourceLine;
  }

  const sourceSide = getJournalVoucherLineSide(sourceLine);
  const vatSide = getJournalVoucherLineSide(vatLine);

  if (!sourceSide || sourceSide !== vatSide) {
    return sourceLine;
  }

  return {
    ...sourceLine,
    [sourceSide]: roundJournalVoucherAccountingAmount(
      Math.max(Number(sourceLine[sourceSide] || 0) - getJournalVoucherLineAmount(vatLine), 0),
    ),
  };
}

function getJournalVoucherGeneratedTaxParticulars(values: JournalVoucherFormValues, sourceLine: JournalVoucherLine) {
  return sourceLine.particulars.trim() || values.remarks.trim() || sourceLine.accountTitle.trim();
}

function findJournalVoucherTaxCode(taxCodes: JournalVoucherLookupTax[], taxValue: string, taxTypes: string[]) {
  const normalizedTaxValue = taxValue.trim();

  if (!normalizedTaxValue) {
    return undefined;
  }

  return taxCodes.find(
    (taxCode) =>
      taxTypes.includes(taxCode.taxType) &&
      [taxCode.sourceKey, taxCode.id, taxCode.taxCode].some((value) => value.trim() === normalizedTaxValue),
  );
}

function normalizeJournalVoucherSourceLineTaxValues(line: JournalVoucherLine, taxCodes: JournalVoucherLookupTax[]) {
  const vatTaxCode = findJournalVoucherTaxCode(taxCodes, line.vatType, [JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType]);
  const withholdingTaxCode = findJournalVoucherTaxCode(taxCodes, line.atcCode, [JournalVoucherEwtTaxType, JournalVoucherCwtTaxType, JournalVoucherFwtTaxType]);

  return {
    ...line,
    atcCode: withholdingTaxCode ? getJournalVoucherTaxOptionValue(withholdingTaxCode) : line.atcCode,
    vatType: vatTaxCode ? getJournalVoucherTaxOptionValue(vatTaxCode) : line.vatType,
  };
}

function getJournalVoucherTaxOptionValue(taxCode: JournalVoucherLookupTax) {
  return taxCode.sourceKey.trim() || taxCode.id.trim() || taxCode.taxCode.trim();
}

function shouldSkipJournalVoucherGeneratedTaxSourceLine(line: JournalVoucherLine) {
  return isJournalVoucherGeneratedTaxLine(line) || getJournalVoucherLineAmount(line) <= 0 || isJournalVoucherTaxAccountLine(line);
}

function isJournalVoucherTaxAccountLine(line: JournalVoucherLine) {
  const accountTitle = normalizeJournalVoucherAccountText(line.accountTitle);

  return (
    accountTitle === "input vat" ||
    accountTitle === "input tax" ||
    accountTitle === "output vat" ||
    accountTitle === "vat payable" ||
    accountTitle === "expanded withholding tax" ||
    accountTitle === "final withholding tax payable" ||
    accountTitle === "final withholding tax" ||
    accountTitle === "creditable withholding tax" ||
    accountTitle === "withholding tax receivable" ||
    accountTitle === "bir 2307 creditable withheld taxes"
  );
}

function getJournalVoucherLineAmount(line: JournalVoucherLine | null | undefined) {
  if (!line) {
    return 0;
  }

  return Math.abs(Number(line.debit || 0) || Number(line.credit || 0));
}

function getJournalVoucherLineSide(line: JournalVoucherLine) {
  if (Number(line.debit || 0) > 0) {
    return "debit" as const;
  }

  if (Number(line.credit || 0) > 0) {
    return "credit" as const;
  }

  return null;
}

function getSignedJournalVoucherAccountingAmounts(value: number, positiveSide: "credit" | "debit") {
  const roundedValue = roundJournalVoucherAccountingAmount(value);
  const amount = Math.abs(roundedValue);

  return {
    credit: positiveSide === "credit" ? amount : 0,
    debit: positiveSide === "debit" ? amount : 0,
  };
}

function normalizeJournalVoucherTaxRate(value: string) {
  const taxRate = Number(value || 0);

  return Number.isFinite(taxRate) && taxRate > 0 ? taxRate : 0;
}

function roundJournalVoucherAccountingAmount(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.round(value * 100) / 100;
}

function normalizeJournalVoucherAccountText(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, " ")
    .trim();
}

function getActionMode(pathname: string): JournalVoucherActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return JournalVoucherAddMode;
}

function normalizeJournalVoucherLineUpdate(line: JournalVoucherLine, field: JournalVoucherLineField, value: string | number) {
  const nextLine = {
    ...line,
    [field]: field === "debit" || field === "credit" ? Number(value || 0) : value,
  };

  if (field === "debit" && Number(nextLine.debit || 0) > 0) {
    nextLine.credit = 0;
  }

  if (field === "credit" && Number(nextLine.credit || 0) > 0) {
    nextLine.debit = 0;
  }

  return nextLine;
}

function shouldEnsureTrailingBlankSourceLineForJournalVoucherField(field: JournalVoucherLineField) {
  return field === "debit" || field === "credit" || field === "vatType" || field === "atcCode";
}

function normalizeExchangeRate(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }

  return Number(value.toFixed(6));
}

function createHeaderUpdatedJournalVoucherValues<TKey extends keyof JournalVoucherFormValues>(
  current: JournalVoucherFormValues,
  field: TKey,
  value: JournalVoucherFormValues[TKey],
) {
  const nextValues = {
    ...current,
    [field]: value,
  } as JournalVoucherFormValues;

  if (field !== "remarks") {
    return nextValues;
  }

  return syncJournalVoucherInheritedParticulars(nextValues, current.remarks, String(value ?? ""));
}

function shouldClearLine(line: JournalVoucherLine, action: Exclude<ModuleDataEntryClearAction, "all">) {
  if (action === "with-data") {
    return journalVoucherLineHasData(line);
  }

  if (action === "incomplete") {
    return journalVoucherLineHasData(line) && !journalVoucherLineIsComplete(line);
  }

  return !journalVoucherLineHasData(line);
}

function journalVoucherLineHasData(line: JournalVoucherLine) {
  return (
    line.accountCode.trim() !== "" ||
    line.accountTitle.trim() !== "" ||
    line.particulars.trim() !== "" ||
    line.partyCode.trim() !== "" ||
    line.partyName.trim() !== "" ||
    line.responsibilityCenter.trim() !== "" ||
    line.refNo.trim() !== "" ||
    line.vatType.trim() !== "" ||
    line.atcCode.trim() !== "" ||
    Number(line.debit || 0) > 0 ||
    Number(line.credit || 0) > 0
  );
}

function journalVoucherSourceLineIsBlank(line: JournalVoucherLine, remarks: string) {
  const particulars = line.particulars.trim();
  const inheritedParticulars = remarks.trim();

  return (
    line.accountCode.trim() === "" &&
    line.accountTitle.trim() === "" &&
    (particulars === "" || (inheritedParticulars !== "" && particulars === inheritedParticulars)) &&
    line.partyCode.trim() === "" &&
    line.partyName.trim() === "" &&
    line.responsibilityCenter.trim() === "" &&
    line.refNo.trim() === "" &&
    line.vatType.trim() === "" &&
    line.atcCode.trim() === "" &&
    Number(line.debit || 0) <= 0 &&
    Number(line.credit || 0) <= 0
  );
}

function journalVoucherLineIsComplete(line: JournalVoucherLine) {
  const hasDebit = Number(line.debit || 0) > 0;
  const hasCredit = Number(line.credit || 0) > 0;

  return line.accountCode.trim() !== "" && line.accountTitle.trim() !== "" && (hasDebit || hasCredit) && !(hasDebit && hasCredit);
}
