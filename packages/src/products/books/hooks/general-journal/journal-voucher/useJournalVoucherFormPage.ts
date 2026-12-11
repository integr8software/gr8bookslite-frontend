"use client";
import { useFundDocumentCopyFrom } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundDocumentCopyFrom";
import { getCountSettlementAmounts, FundSettlementCopySource } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundDocumentCopyFromData";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";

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
  JournalVoucherNoWithholding,
  removeJournalVoucherDetailWithholding,
  resolveJournalVoucherTaxCode,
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
import { allocateCashAdvanceReleaseAmounts, buildCashAdvanceDisbursementCopyFromRecords, getJournalVoucherNotReleasedMessage } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherCopyFromData";
import {
  useJournalVoucherDetail,
  useJournalVoucherLookups,
  useJournalVoucherStore,
} from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucher";
import { useJournalVoucherPaymentSource } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherPaymentSource";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import { PcfRfCountSheetResponseDtoCountResult } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { fetchModuleSettings } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { fetchCashVoucherById, fetchCashVoucherList, isGeneratedCashVoucherApiLine } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-voucher/CashVoucherApi";
import { fetchDisbursementVoucherById, fetchDisbursementVoucherList, isGeneratedDisbursementVoucherApiLine } from "@gr8books/frontend/products/books/services/cash-disbursements/disbursement-voucher/DisbursementVoucherApi";
import { fetchJournalVoucher, fetchJournalVoucherMaintenanceTypes, fetchJournalVoucherPaymentSourceUsage } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { ApproveOwnApprovalStep } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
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
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { PartyLookupOption } from "@gr8books/frontend/products/books/types/parties/PartyLookupTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import { validateJournalVoucherForm } from "@gr8books/frontend/products/books/validations/general-journal/journal-voucher/JournalVoucherValidation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { JournalVoucherEmployeePayableLineId, reconcileJournalVoucherAdvance } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { applyJournalVoucherOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/JournalVoucherOcrMapper";

import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { getModuleTransactionNumberSetup, isModuleTransactionNumberAutoGenerated } from "@gr8books/frontend/products/books/data/system-administration/transaction-number-setup/TransactionNumberSetupData";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";

const JournalVoucherAddMode = "add";
const EmployeeAdvanceSourceModule = "EMPLOYEE_ADVANCE";
const CollectionMaintenanceTypeSource = "COLLECTION";
const DisbursementMaintenanceTypeSource = "DISBURSEMENT";

export function useJournalVoucherFormPage() {
  const hasApprovalSetup = useHasActiveApprovalWorkflow("JV");
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const assistantSourceKind = searchParams.get("assistantSourceCode");
  const assistantSourceNo = searchParams.get("assistantSourceNo") ?? "";
  const sourceVoucherKind = searchParams.get("sourceVoucherKind") ?? (assistantSourceKind === "CV" || assistantSourceKind === "DV" ? assistantSourceKind : null);
  const sourceVoucherIdParam = searchParams.get("sourceVoucherId") ?? "";
  const [sourceVoucherId, setSourceVoucherId] = useState(sourceVoucherIdParam);
  const sourceVoucherNo = searchParams.get("sourceVoucherNo") ?? assistantSourceNo;
  const assistantRequest = searchParams.get("assistantRequest");
  const workflowSourceKey = sourceVoucherId && (sourceVoucherKind === "CV" || sourceVoucherKind === "DV")
    ? `${sourceVoucherKind}:${sourceVoucherId}` : "";
  const records = useJournalVoucherStore((state) => state.records);
  const addRecord = useJournalVoucherStore((state) => state.addRecord);
  const updateRecord = useJournalVoucherStore((state) => state.updateRecord);
  const updateStatus = useJournalVoucherStore((state) => state.updateStatus);
  const isMutating = useJournalVoucherStore((state) => state.isMutating);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const queryClient = useQueryClient();
  const mode = getActionMode(pathname);
  const fundCopyFrom = useFundDocumentCopyFrom();
  const detailQuery = useJournalVoucherDetail(params.recordId);
  const lookupsQuery = useJournalVoucherLookups();
  const partyStore = usePartiesStore();
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const journalVoucherNumberSetup = useMemo(
    () => getModuleTransactionNumberSetup(transactionNumberSetup.setups, "JV", activeBranchId),
    [transactionNumberSetup.setups, activeBranchId],
  );
  const isAutoNumbered = isModuleTransactionNumberAutoGenerated(journalVoucherNumberSetup);
  // The backend ignores an edited number under Auto, so the field stays read-only in edit mode too.
  const isTransactionNumberReadonly = transactionNumberSetup.isLoading || isAutoNumbered;
  const transactionNumberPreviewQuery = useQuery({
    queryKey: JournalVoucherQueryKeys.transactionNumberPreview(activeBranchId),
    queryFn: () => fetchTransactionNumberPreview("JV", activeBranchId),
    enabled: mode === JournalVoucherAddMode && isAutoNumbered,
  });
  const transactionNumberPreview = transactionNumberPreviewQuery.data ?? "";
  const existingRecord = detailQuery.data ?? records.find((record) => record.id === params.recordId);
  const isReadonly = mode === "view" || existingRecord?.status === "Posted";
  const maintenanceTypesQuery = useQuery({
    queryKey: JournalVoucherQueryKeys.maintenanceTypes(activeCompanyId),
    queryFn: fetchJournalVoucherMaintenanceTypes,
    enabled: activeCompanyId !== null,
  });
  const moduleSettingsQuery = useQuery({
    refetchOnMount: "always",
    queryKey: ModuleSettingsQueryKeys.settings(activeCompanyId, activeBranchId),
    queryFn: () => fetchModuleSettings(activeBranchId),
    enabled: activeCompanyId !== null && activeBranchId !== null && !isReadonly,
  });
  const taxAccountingContext = useMemo(
    () => ({
      accounts: lookupsQuery.data?.accounts ?? [],
      taxCodes: lookupsQuery.data?.taxCodes ?? [],
      parties: partyStore.records,
      maintenanceTypes: maintenanceTypesQuery.data ?? [],
      employeePayableFallbackAccountId: lookupsQuery.data?.cashAdvanceEmployeePayableAccountId ?? null,
    }),
    [lookupsQuery.data?.accounts, lookupsQuery.data?.taxCodes, lookupsQuery.data?.cashAdvanceEmployeePayableAccountId, partyStore.records, maintenanceTypesQuery.data],
  );
  const [values, setValues] = useState<JournalVoucherFormValues>(() => createJournalVoucherFormValues(existingRecord));
  const [initialValues, setInitialValues] = useState<JournalVoucherFormValues>(values);
  const hasDiscardableChanges = mode === "add"
    ? hasModuleDraftChanges(values, initialValues, ["transactionNo"])
    : JSON.stringify(values) !== JSON.stringify(initialValues);
  const [errors, setErrors] = useState<JournalVoucherFormErrors>({});
  const [saveConfirmation, setSaveConfirmation] = useState<{ status: "Draft" | "For Approval"; nextDocumentHref?: string | ((recordId: string) => string) } | null>(null);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  // True from a confirmed save until navigation, so the page can ignore post-save refetches.
  const [isSaveSubmitted, setIsSaveSubmitted] = useState(false);
  const [isExchangeRateLoading, setIsExchangeRateLoading] = useState(false);
  const exchangeRateRequestIdRef = useRef(0);
  const hydratedRecordIdRef = useRef<string | null>(null);
  const autoCopiedVoucherRef = useRef<string | null>(null);
  useEffect(() => {
    if (!assistantRequest) return;
    setSourceVoucherId(sourceVoucherIdParam);
    autoCopiedVoucherRef.current = null;
  }, [assistantRequest, sourceVoucherIdParam]);
  const copyRequestRef = useRef(0);
  const [initializedWorkflowContext, setInitializedWorkflowContext] = useState("");
  const workflowContext = workflowSourceKey ? `${activeCompanyId}:${activeBranchId}:${workflowSourceKey}` : "";
  const copyingPaymentVoucherRef = useRef(false);
  const copiedSource = values.sourceDetails.find((detail) => detail.source === "CV" || detail.source === "DV");
  const linkedVoucherId = copiedSource && existingRecord?.sourceDetails?.some((detail) =>
    detail.source === copiedSource.source && detail.voucherNo === copiedSource.voucherNo)
    ? (copiedSource.source === "CV" ? existingRecord.cvId : existingRecord.dvId)
    : undefined;
  const paymentSourceKind = copiedSource?.source ?? sourceVoucherKind ?? undefined;
  const matchesNavigationSource = !copiedSource || (copiedSource.source === sourceVoucherKind && copiedSource.voucherNo === sourceVoucherNo);
  const paymentSourceId = linkedVoucherId || (matchesNavigationSource ? sourceVoucherId : "");
  const paymentSourceNo = linkedVoucherId ? "" : copiedSource?.voucherNo ?? sourceVoucherNo;
  const paymentSource = useJournalVoucherPaymentSource(activeCompanyId, activeBranchId, paymentSourceKind, paymentSourceId, paymentSourceNo);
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
  useEffect(() => {
    if (mode !== JournalVoucherAddMode || !assistantSourceNo || sourceVoucherId || (sourceVoucherKind !== "CV" && sourceVoucherKind !== "DV")) return;
    const query = sourceVoucherKind === "CV" ? cashVoucherCopyFromQuery : disbursementVoucherCopyFromQuery;
    if (!query.isSuccess || query.isFetching) return;
    const source = query.data.find((candidate) => candidate.voucherNo.toLowerCase() === assistantSourceNo.toLowerCase());
    if (source) {
      setSourceVoucherId(source.id);
    } else if (autoCopiedVoucherRef.current !== `missing:${assistantSourceNo}`) {
      autoCopiedVoucherRef.current = `missing:${assistantSourceNo}`;
      toast.error("The payment voucher is not available for Journal Voucher copying.");
    }
  }, [mode, assistantSourceNo, sourceVoucherId, sourceVoucherKind, cashVoucherCopyFromQuery, disbursementVoucherCopyFromQuery]);
  const sourceCandidates = paymentSourceKind === "CV" ? cashVoucherCopyFromQuery.data : disbursementVoucherCopyFromQuery.data;
  const linkedSource = copiedSource
    ? paymentSource.data ?? sourceCandidates?.find((voucher) =>
      linkedVoucherId ? voucher.id === linkedVoucherId : voucher.voucherNo === copiedSource.voucherNo)
    : undefined;
  const isCashAdvanceExpenseFlow = linkedSource?.sourceModule === EmployeeAdvanceSourceModule;
  const suppressWithholding = isCashAdvanceExpenseFlow && !isReadonly;
  function createExpenseDetail(overrides: Partial<JournalVoucherSourceDetail> = {}) {
    return createJournalVoucherDetail(overrides);
  }
  const displayValues = useMemo(
    () => syncJournalVoucherWithGeneratedTaxLines(values, taxAccountingContext, suppressWithholding),
    [taxAccountingContext, values, suppressWithholding],
  );
  const totals = useMemo(() => getJournalVoucherTotals(displayValues.lines), [displayValues.lines]);
  const detailTotals = useMemo(
    () => {
      const advanceLines = getJournalVoucherAdvanceClearingLines(displayValues, getJournalVoucherAccountingSourceLines(displayValues));
      const details = advanceLines.length
        ? displayValues.sourceDetails.filter((detail) => detail.source === "JV")
        : displayValues.sourceDetails;
      return getJournalVoucherDetailTotals(details, taxAccountingContext.taxCodes);
    },
    [displayValues, taxAccountingContext.taxCodes],
  );
  const copyFromRecords = useMemo(() => {
    if (!paymentSourceUsageQuery.isSuccess) return [];
    const hasCopiedSource = values.sourceDetails.some((detail) => detail.source === "CV" || detail.source === "DV");
    return buildCashAdvanceDisbursementCopyFromRecords(
      cashVoucherCopyFromQuery.data ?? [],
      disbursementVoucherCopyFromQuery.data ?? [],
      paymentSourceUsageQuery.data,
      hasCopiedSource,
      existingRecord?.id,
    );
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
    if (mode !== JournalVoucherAddMode || !isAutoNumbered || !transactionNumberPreview) return;
    setValues((current) => ({ ...current, transactionNo: transactionNumberPreview }));
    setInitialValues((current) => ({ ...current, transactionNo: transactionNumberPreview }));
  }, [mode, isAutoNumbered, transactionNumberPreview]);

  useEffect(() => {
    copyRequestRef.current += 1;
    copyingPaymentVoucherRef.current = false;
    if (mode !== JournalVoucherAddMode || !workflowContext) return;
    autoCopiedVoucherRef.current = null;
    setValues((current) => ({ ...createJournalVoucherFormValues(), transactionNo: current.transactionNo }));
    setInitialValues((current) => ({ ...createJournalVoucherFormValues(), transactionNo: current.transactionNo }));
    setErrors({});
    setInitializedWorkflowContext(workflowContext);
  }, [mode, workflowContext]);

  const draft = useModuleDraft({
    restoreOnMount: mode !== JournalVoucherAddMode || !workflowSourceKey,
    preserveOnNavigation: !workflowSourceKey,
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
      setValues((current) => current.sourceDetails.length ? current : { ...current, sourceDetails: [createExpenseDetail({ particulars: current.remarks })] });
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

  function updateProject(projectCode: string, projectName: string) {
    if (isReadonly) return;
    setValues((current) => ({ ...current, projectCode, projectName }));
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
    } catch (caughtError) {
      if (exchangeRateRequestIdRef.current === requestId) {
        setErrors((current) => ({
          ...current,
          currencyRate: "Could not load the exchange rate.",
        }));
        toast.error(getApiErrorMessage(caughtError, "Could not load the exchange rate for the selected currency."));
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
    if (isReadonly || (suppressWithholding && field === "atcCode")) {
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
      sourceDetails: [...current.sourceDetails, ...Array.from({ length: count }, () => createExpenseDetail({
        particulars: current.remarks,
        atcTreatment: "None",
      }))],
    }));
  }

  function importDetails(details: Array<Pick<JournalVoucherSourceDetail, "maintenanceTypeId" | "maintenanceTypeSource" | "maintenanceTypeName" | "accountCode" | "accountTitle" | "partyName" | "grossAmount" | "particulars"> & { partyRecord?: PartyLookupOption }>) {
    if (isReadonly || !details.length) return;
    const imported = details.map(({ partyRecord: _partyRecord, ...detail }) => createExpenseDetail({ atcTreatment: "None", ...detail }));
    setValues((current) => ({
      ...current,
      sourceDetails: [
        ...current.sourceDetails.filter((detail) => detail.source !== "JV" || detail.maintenanceTypeId || detail.partyName || Number(detail.grossAmount) || detail.particulars),
        ...imported,
      ],
    }));
    imported.forEach((detail, index) => updateDetail(detail.id!, {
      maintenanceTypeId: detail.maintenanceTypeId,
      maintenanceTypeSource: detail.maintenanceTypeSource,
      maintenanceTypeName: detail.maintenanceTypeName,
      accountCode: detail.accountCode,
      accountTitle: detail.accountTitle,
      partyName: detail.partyName,
      grossAmount: detail.grossAmount,
    }, details[index].partyRecord ? {
      ...details[index].partyRecord,
      id: details[index].partyRecord.partyId,
      partyCodeNo: details[index].partyRecord.partyCode,
      partyTypes: details[index].partyRecord.partyTypes ?? [],
    } : undefined));
  }

  function getDetailParty(detail: JournalVoucherSourceDetail) {
    const name = detail.partyName?.trim().toLowerCase();
    if (!name) return undefined;
    return partyStore.records.find((party) => getPartyDisplayName(party).trim().toLowerCase() === name)
      ?? lookupsQuery.data?.parties.find((party) => party.name.trim().toLowerCase() === name);
  }

  function getDetailTaxTypes(detail: JournalVoucherSourceDetail) {
    const types = getJournalVoucherPartyTaxTypes(detail.maintenanceTypeSource, getDetailParty(detail));
    return isCashAdvanceExpenseFlow && detail.source === "JV" ? { ...types, vat: [JournalVoucherInputVatTaxType] } : types;
  }

  function updateDetail(detailId: string, patch: Partial<JournalVoucherSourceDetail>, partyOverride?: Parameters<typeof normalizeJournalVoucherPartyTaxes>[2] & { id?: string; partyCodeNo?: string }) {
    if (isReadonly) return;
    setValues((current) => ({
      ...current,
      sourceDetails: current.sourceDetails.map((storedDetail) => {
        if (storedDetail.id !== detailId) return storedDetail;
        const detail = suppressWithholding ? removeJournalVoucherDetailWithholding(storedDetail) : storedDetail;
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
        const selectedParty = partyChanged ? partyOverride ?? getDetailParty({ ...detail, ...patch }) : undefined;
        const patched = {
          ...detail, ...patch,
          ...(partyChanged ? { partyId: selectedParty?.id ?? "", partyCode: selectedParty?.partyCodeNo ?? "" } : {}),
          ...("responsibilityCenter" in patch ? { responsibilityCenterId: "" } : {}),
        };
        const party = partyOverride ?? getDetailParty(patched);
        const directionChanged = getDetailTaxTypes(detail).vat[0] !== getJournalVoucherPartyTaxTypes(patched.maintenanceTypeSource, party).vat[0];
        const partyTaxes = accountChanged || partyChanged
          ? normalizeJournalVoucherPartyTaxes(patched, taxAccountingContext.taxCodes, party, partyChanged || directionChanged, !suppressWithholding)
          : null;
        // CA expenses are purchases: a new party fills its default Input VAT whatever its party type.
        const inputVat = partyTaxes && isCashAdvanceExpenseFlow
          ? partyChanged
            ? resolveJournalVoucherTaxCode(
              taxAccountingContext.taxCodes.filter((tax) => tax.status?.trim().toUpperCase() !== "INACTIVE"),
              party?.defaultPurchaseInputVatTaxSourceKey,
              [JournalVoucherInputVatTaxType],
            )
            : resolveJournalVoucherTaxCode(taxAccountingContext.taxCodes, detail.vatType, [JournalVoucherInputVatTaxType])
          : null;
        const next = partyTaxes
          ? { ...patched, ...partyTaxes, ...(isCashAdvanceExpenseFlow ? {
              vatType: inputVat ? inputVat.sourceKey || inputVat.id || inputVat.taxCode : "",
              vatPercent: Number(inputVat?.taxRate ?? 0),
            } : {}) }
          : patched;
        const normalized = !suppressWithholding && (next.atcTreatment === "Inclusive" || next.atcTreatment === "Gross Up")
          ? next
          : { ...next, ...JournalVoucherNoWithholding };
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
    setErrors((current) => {
      const rowErrors = { ...current.detailErrors?.[detailId] };
      if ("grossAmount" in patch) delete rowErrors.grossAmount;
      if ("partyName" in patch) delete rowErrors.partyName;
      if ("maintenanceTypeId" in patch || "accountCode" in patch) delete rowErrors.transactionDetail;
      return {
        ...current,
        detailErrors: current.detailErrors ? { ...current.detailErrors, [detailId]: rowErrors } : undefined,
        sourceDetails: undefined,
        lines: undefined,
        balance: undefined,
      };
    });
  }

  function removeDetail(detailId: string) {
    if (isReadonly) return;
    setValues((current) => {
      const detail = current.sourceDetails.find((item) => item.id === detailId);
      if (detail?.source !== "JV") return current;
      const sourceDetails = current.sourceDetails.filter((item) => item.id !== detailId);
      return { ...current, sourceDetails: sourceDetails.length ? sourceDetails : [createExpenseDetail({ particulars: current.remarks })] };
    });
    setErrors((current) => {
      const detailErrors = { ...current.detailErrors };
      delete detailErrors[detailId];
      return { ...current, detailErrors, sourceDetails: undefined, lines: undefined, balance: undefined };
    });
  }

  function insertDetail(detailId: string, position: "above" | "below") {
    if (isReadonly) return;
    setValues((current) => {
      const index = current.sourceDetails.findIndex((item) => item.id === detailId);
      if (index < 0 || current.sourceDetails[index].source !== "JV") return current;
      const sourceDetails = [...current.sourceDetails];
      sourceDetails.splice(index + (position === "below" ? 1 : 0), 0, createExpenseDetail({ particulars: current.remarks }));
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
      toast.error("Only one Cash Advance can be copied to a journal voucher. Clear the entries before copying another.");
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

    copyingPaymentVoucherRef.current = true;
    const copyRequest = ++copyRequestRef.current;
    try {
      // Refresh all release candidates before applying a consolidated CA selection.
      const [usages, cashCandidatesResult, disbursementCandidatesResult] = await Promise.all([
        fetchJournalVoucherPaymentSourceUsage(activeBranchId),
        cashVoucherCopyFromQuery.refetch(),
        disbursementVoucherCopyFromQuery.refetch(),
      ]);
      if (copyRequest !== copyRequestRef.current) return;
      if (cashCandidatesResult.isError || disbursementCandidatesResult.isError) {
        toast.error("Unable to refresh the Cash Advance releases. Try again.");
        return;
      }
      const cashCandidates = cashCandidatesResult.data ?? [];
      const disbursementCandidates = disbursementCandidatesResult.data ?? [];
      const selectedAdvance = buildCashAdvanceDisbursementCopyFromRecords(
        cashCandidates, disbursementCandidates, usages, false, existingRecord?.id,
      ).find((record) => record.id === recordIds[0]);
      const selectedAmounts = selectedAdvance
        ? allocateCashAdvanceReleaseAmounts(selectedAdvance, cashCandidates, disbursementCandidates, usages, existingRecord?.id)
        : new Map<string, number>();
      if (recordIds[0].startsWith("CA:") && selectedAmounts.size === 0) {
        void paymentSourceUsageQuery.refetch();
        toast.error("No unliquidated release is currently available for this Cash Advance.");
        return;
      }
      const selectedIds = new Set(selectedAdvance ? selectedAmounts.keys() : recordIds);
      const cashVouchers = cashCandidates.filter((voucher) => selectedIds.has(`CV:${voucher.id}`));
      const disbursementVouchers =
        disbursementCandidates.filter((voucher) => selectedIds.has(`DV:${voucher.id}`));
      if (cashVouchers.length + disbursementVouchers.length === 0) {
        toast.error("No voucher was selected.");
        return;
      }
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
      if (copyRequest !== copyRequestRef.current) return;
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
      if (sourceRows.some(({ voucher, detailEntries }) => voucher.sourceModule === EmployeeAdvanceSourceModule &&
        detailEntries.reduce((sum, entry) => sum + Math.max(0, Number(entry.debit || 0)), 0) <= 0)) {
        toast.error("A selected Cash Advance release has no debit detail to copy.");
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
          if (voucher.sourceModule === EmployeeAdvanceSourceModule) {
            const advanceLines = entries.filter((entry) => Number(entry.debit) > 0);
            const originalAmount = advanceLines.reduce((sum, entry) => sum + Number(entry.debit), 0);
            const amount = selectedAmounts.get(`${prefix}:${voucher.id}`) ?? getJournalVoucherPaymentSourceBalance(prefix, voucher, usages, existingRecord?.id);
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
        const sourceDetails = sourceRows.flatMap(({ prefix, voucher, detailEntries }) => {
          const releaseAmount = selectedAmounts.get(`${prefix}:${voucher.id}`) ?? getJournalVoucherPaymentSourceBalance(prefix, voucher, usages, existingRecord?.id);
          const originalDebit = detailEntries.reduce((sum, entry) => sum + Math.max(0, Number(entry.debit || 0)), 0);
          let allocated = 0;
          const advanceSource = usages.find((usage) => usage.id === `source:${prefix}:${voucher.id}`);
          return detailEntries.map((entry, entryIndex) => {
            const disbursementTypeId = "disbursementTypeId" in entry ? entry.disbursementTypeId : undefined;
            const maintenanceType = resolveJournalVoucherCopiedDisbursementType({
              id: disbursementTypeId,
              name: entry.disbursementType,
              accountCode: entry.accountCode,
              accountTitle: entry.accountName,
            }, maintenanceTypes);
            const taxDetails = entry.taxDetails;
            const hasWithholding = voucher.sourceModule !== EmployeeAdvanceSourceModule &&
              (taxDetails?.atcTreatment === "Inclusive" || taxDetails?.atcTreatment === "Gross Up");
            const rawVatType = entry.vatType || taxDetails?.vatType || taxDetails?.vatCode || "";
            const rawAtc = entry.atcCode || taxDetails?.atcCode || "";
            const vatTax = resolveJournalVoucherTaxCode(taxAccountingContext.taxCodes, rawVatType, [JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType]);
            const atcTax = resolveJournalVoucherTaxCode(taxAccountingContext.taxCodes, rawAtc, [JournalVoucherEwtTaxType, JournalVoucherCwtTaxType, JournalVoucherFwtTaxType]);
            const availableAmount = voucher.sourceModule === EmployeeAdvanceSourceModule
              ? entryIndex === detailEntries.length - 1
                ? Math.round((releaseAmount - allocated) * 100) / 100
                : Math.round((originalDebit > 0 ? releaseAmount * Math.max(0, Number(entry.debit || 0)) / originalDebit : 0) * 100) / 100
              : undefined;
            if (availableAmount !== undefined) allocated += availableAmount;
            const grossAmount = availableAmount ?? Number(taxDetails?.grossAmount ?? Math.max(Number(entry.debit || 0), Number(entry.credit || 0)));
            return createJournalVoucherDetail({
              source: prefix,
              cashAdvanceId: advanceSource?.cashAdvanceId,
              cashAdvanceNo: advanceSource?.cashAdvanceNo,
              voucherNo: voucher.voucherNo,
              maintenanceTypeId: maintenanceType?.id ?? "",
              maintenanceTypeSource: maintenanceType?.source ?? "",
              maintenanceTypeName: maintenanceType?.name ?? entry.disbursementType ?? entry.accountName,
              accountCode: entry.accountCode,
              accountTitle: entry.accountName,
              particulars: entry.particulars?.trim() || entry.remarks?.trim() || voucher.remarks?.trim() || sourceRemarks,
              grossAmount,
              partyName: entry.partyName || voucher.partyName,
              partyCode: entry.partyCode || voucher.partyCode,
              vatType: vatTax ? getJournalVoucherTaxOptionValue(vatTax) : rawVatType,
              vatPercent: Number(taxDetails?.vatPercent ?? vatTax?.taxRate ?? 0),
              netOfVat: availableAmount ?? Number(taxDetails?.netAmount ?? grossAmount),
              vatAmount: Number(taxDetails?.vatAmount ?? 0),
              ...(hasWithholding ? {
                atc: atcTax ? getJournalVoucherTaxOptionValue(atcTax) : rawAtc,
                atcTreatment: taxDetails.atcTreatment,
                atcPercent: Number(taxDetails.atcPercent ?? atcTax?.taxRate ?? 0),
                atcAmount: Number(taxDetails.atcAmount ?? 0),
              } : JournalVoucherNoWithholding),
              netPayableAmount: availableAmount ?? Number(taxDetails?.amount ?? grossAmount),
              responsibilityCenter: getJournalVoucherCopiedResponsibilityCenter(entry,
                [voucher.projectCode, voucher.projectName, voucher.costCenter], lookupsQuery.data?.responsibilityCenters ?? []),
              referenceNo: `${prefix}:${voucher.voucherNo}`,
              debit: availableAmount ?? Number(entry.debit || 0),
              credit: Number(entry.credit || 0),
            });
          });
        });
        if (sourceRows[0]?.voucher.sourceModule === EmployeeAdvanceSourceModule) {
          sourceDetails.push(createExpenseDetail({ particulars: sourceRemarks, ...JournalVoucherNoWithholding }));
        }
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
      toast.success(selectedAdvance ? "Available Cash Advance releases copied to the JV." : "Voucher details copied to the JV.");
    } catch (caughtError) {
      if (copyRequest === copyRequestRef.current) toast.error(getApiErrorMessage(caughtError, "Unable to load the selected voucher details."));
    } finally {
      if (copyRequest === copyRequestRef.current) copyingPaymentVoucherRef.current = false;
    }
  }

  async function getCopyFromReleaseMode() {
    const result = await moduleSettingsQuery.refetch();
    if (!result.isSuccess || !result.data) {
      toast.error("Unable to load Cash Advance release settings. Try again.");
      return null;
    }
    return result.data.cashAdvance.journalVoucherReleaseMode;
  }

  useEffect(() => {
    if (mode !== JournalVoucherAddMode || !sourceVoucherId || (sourceVoucherKind !== "CV" && sourceVoucherKind !== "DV")) return;
    const sourceKey = `${sourceVoucherKind}:${sourceVoucherId}`;
    if (initializedWorkflowContext !== workflowContext || autoCopiedVoucherRef.current === sourceKey) return;
    const sourceQuery = sourceVoucherKind === "CV" ? cashVoucherCopyFromQuery : disbursementVoucherCopyFromQuery;
    if (!sourceQuery.isFetchedAfterMount || sourceQuery.isFetching || !paymentSourceUsageQuery.isFetchedAfterMount || paymentSourceUsageQuery.isFetching) return;
    if (!sourceQuery.isSuccess || !paymentSourceUsageQuery.isSuccess || !maintenanceTypesQuery.isSuccess || !lookupsQuery.isSuccess) return;
    autoCopiedVoucherRef.current = sourceKey;
    const request = copyRequestRef.current;
    void (async () => {
      const releaseMode = await getCopyFromReleaseMode();
      if (!releaseMode || request !== copyRequestRef.current) return;
      const voucher = sourceQuery.data?.find((candidate) => candidate.id === sourceVoucherId);
      const advanceId = paymentSourceUsageQuery.data.find((usage) => usage.id === `source:${sourceKey}`)?.cashAdvanceId;
      const selectedSource = releaseMode === "COMBINED" && advanceId ? `CA:${advanceId}` : sourceKey;
      const sourceUsage = paymentSourceUsageQuery.data.find((usage) => usage.id === `source:${sourceKey}`);
      if (sourceUsage?.awaitingCheckRelease) {
        toast.error(getJournalVoucherNotReleasedMessage([voucher?.voucherNo ?? sourceVoucherNo ?? sourceVoucherKind]));
        return;
      }
      if (!voucher || (selectedSource === sourceKey && !isJournalVoucherPaymentSourceAvailable(sourceVoucherKind, voucher, paymentSourceUsageQuery.data, existingRecord?.id))) {
        toast.error("This payment voucher is no longer available for Journal Voucher copying.");
        return;
      }
      await copyFromPaymentVouchers([selectedSource]);
    })();
  }, [mode, workflowContext, initializedWorkflowContext, sourceVoucherKind, sourceVoucherId, cashVoucherCopyFromQuery, disbursementVoucherCopyFromQuery, paymentSourceUsageQuery, existingRecord?.id, maintenanceTypesQuery.isSuccess, lookupsQuery.isSuccess, values.sourceDetails]);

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
        sourceDetails: action === "all" ? [createExpenseDetail({ particulars: current.remarks })] : current.sourceDetails,
      };
    });
    setErrors((current) => ({ ...current, balance: undefined, lines: undefined }));
  }

  function validateEntry(status: "Draft" | "For Approval") {
    if (isReadonly || isMutating) {
      return false;
    }

    if (copiedSource && !linkedSource) {
      toast.error("Load the linked payment voucher before saving.");
      return false;
    }

    const submitValues = { ...displayValues, status };
    const nextErrors = validateJournalVoucherForm(submitValues);
    if (status === "Draft" && mode === "add") delete nextErrors.transactionNo;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted journal voucher fields before saving.");
      return false;
    }

    if (mode === "edit" && !existingRecord) {
      toast.error("Could not find the journal voucher to update.");
      return false;
    }
    setErrors({});
    return true;
  }

  function requestSave(status: "Draft" | "For Approval", nextDocumentHref?: string | ((recordId: string) => string)) {
    if (validateEntry(status)) setSaveConfirmation({ status, nextDocumentHref });
  }

  async function saveVoucher(status: "Draft" | "For Approval", nextDocumentHref?: string | ((recordId: string) => string)) {
    if (!validateEntry(status)) {
      setSaveConfirmation(null);
      return;
    }
    const submitValues = { ...displayValues, status };
    setIsSaveSubmitted(true);

    let savedRecord: Awaited<ReturnType<typeof addRecord>>;
    try {
      savedRecord = mode === "edit" && existingRecord
        ? await updateRecord(updateJournalVoucherFromForm(existingRecord, submitValues))
        : await addRecord(createJournalVoucherFromForm(submitValues));
    } catch {
      // The mutation displays the API error and keeps the form available.
      setIsSaveSubmitted(false);
      return;
    }
    draft.clearDraft();
    setSaveConfirmation(null);
    try {
      if (savedRecord.status === "For Approval") {
        // The saving user who is the current approver records that approval now.
        const ownApproval = await ApproveOwnApprovalStep({ moduleCode: "JV", referenceId: savedRecord.id, amount: totals.totalDebit, branchUnitId: activeBranchId });
        if (ownApproval.error) toast.error(getApiErrorMessage(ownApproval.error, "Saved for approval, but your approval could not be recorded."));
        if (ownApproval.approved) {
          savedRecord = await fetchJournalVoucher(savedRecord.id, activeBranchId);
          void queryClient.invalidateQueries({ queryKey: JournalVoucherQueryKeys.all(activeCompanyId, activeBranchId) });
        }
      }
      const viewHref = `${JournalVoucherHref}/view/${savedRecord.id}`;
      if (!nextDocumentHref) router.push(JournalVoucherHref);
      else {
        const nextHref = typeof nextDocumentHref === "function" ? nextDocumentHref(savedRecord.id) : nextDocumentHref;
        if (savedRecord.status === "Posted") router.push(nextHref);
        else if (savedRecord.status === "For Approval") {
          router.push(viewHref);
          // After final approval, Approval Management returns the user to the settlement document.
          showApprovalRequiredToast({ moduleCode: "JV", moduleLabel: "Journal Voucher", documentNo: savedRecord.transactionNo,
            referenceId: savedRecord.id, returnTo: nextHref, navigate: router.push });
        } else {
          toast("Create the settlement document after the Journal Voucher is posted.");
          router.push(viewHref);
        }
      }
    } catch (error) {
      // The voucher is already saved: never re-enable Save on the Add page (a second click would create a duplicate).
      toast.error(getApiErrorMessage(error, "Journal Voucher saved, but the next step failed."));
      router.push(`${JournalVoucherHref}/view/${savedRecord.id}`);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    requestSave("For Approval");
  }

  function discardDraft() {
    draft.clearDraft();
    setErrors({});
    if (mode === "add") {
      const resetValues = { ...createJournalVoucherFormValues(), transactionNo: isAutoNumbered ? transactionNumberPreview : "" };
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

  useCashProcessAssistantPrefill("JV", mode === JournalVoucherAddMode, setValues);
  const cashAdvanceProcessSources = Array.from(new Map(displayValues.sourceDetails.flatMap((detail) => {
    if (detail.source !== "CV" && detail.source !== "DV") return [];
    if (detail.cashAdvanceId) return [{ id: detail.cashAdvanceId, no: detail.cashAdvanceNo, role: "LIQUIDATION" as const }];
    // Reloaded detail rows keep voucher references; resolve their saved CA allocation from usage data.
    return (paymentSourceUsageQuery.data ?? []).filter((usage) => usage.id.startsWith("source:") && usage.cashAdvanceId && usage.sources.some((source) => source.source === detail.source && source.voucherNo === detail.voucherNo))
      .map((usage) => ({ id: usage.cashAdvanceId!, no: usage.cashAdvanceNo, role: "LIQUIDATION" as const }));
  }).map((source) => [source.id, source])).values());
  return {
    cashAdvanceProcessSources,
    addDetails,
    importDetails,
    isCashAdvanceExpenseFlow,
    hasPaymentSource: Boolean(paymentSourceId || paymentSourceNo),
    paymentSource,
    isCashAdvanceLiquidation: getJournalVoucherAdvanceClearingLines(displayValues, getJournalVoucherAccountingSourceLines(displayValues)).length > 0,
    addLines,
    clearLines,
    fundCopyFrom,
    countSheetCopyRecords: fundCopyFrom.settlements.map(({ sheet, fund }) => {
      const amount = getCountSettlementAmounts(sheet).unresolved;
      // An overage is recognized against the fund's Cash Over account (decision 2026-12-02).
      const missingOverShort = sheet.countResult === PcfRfCountSheetResponseDtoCountResult.OVERAGE && !fund.cashOverAccount;
      return { id: sheet.id, source: FundSettlementCopySource, sourceNo: sheet.sheetNo, documentDate: sheet.countDate, partyName: fund.custodian.name,
        currency: fund.currencyCode, amount: amount.toFixed(2), disabled: amount <= 0 || missingOverShort,
        disabledReason: missingOverShort ? `Set the Cash Over account of fund ${fund.fundCode} first.` : "The variance is already allocated to settlement documents." };
    }),
    // The fund line of a count sheet settlement is system-made: editing its account would drop the fund side of the entry.
    isCountSheetFundDetail: (detail: { accountCode?: string | null }) => {
      if (!values.pcfRfCountSheetId) return false;
      const fundAccountCode = fundCopyFrom.settlements.find(({ sheet }) => sheet.id === values.pcfRfCountSheetId)?.fund.fundAccount.code;
      return Boolean(fundAccountCode) && detail.accountCode === fundAccountCode;
    },
    copyFromCountSheet: (ids: string[]) => {
      const candidate = fundCopyFrom.settlements.find(({ sheet }) => sheet.id === ids[0]);
      if (!candidate || ids.length !== 1) return;
      const { sheet, fund } = candidate;
      const amount = getCountSettlementAmounts(sheet).unresolved;
      if (amount <= 0) return;
      const varianceAccount = sheet.countResult === PcfRfCountSheetResponseDtoCountResult.OVERAGE ? fund.cashOverAccount : fund.cashShortAccount;
      if (sheet.countResult === PcfRfCountSheetResponseDtoCountResult.OVERAGE && !varianceAccount) {
        toast.error(`Set the Cash Over account of fund ${fund.fundCode} first.`);
        return;
      }
      if (mode === "add") draft.suspend();
      setValues((current) => syncJournalVoucherWithGeneratedTaxLines({ ...current,
        pcfRfCountSheetId: sheet.id, cvId: null, dvId: null, currencyType: fund.currencyCode,
        remarks: `Settlement of ${sheet.sheetNo}`,
        sourceDetails: [createJournalVoucherDetail({ accountCode: fund.fundAccount.code, accountTitle: fund.fundAccount.title,
          maintenanceTypeSource: sheet.countResult === PcfRfCountSheetResponseDtoCountResult.SHORTAGE ? CollectionMaintenanceTypeSource : DisbursementMaintenanceTypeSource, atcTreatment: "None",
          particulars: `Settlement of ${sheet.sheetNo}`, referenceNo: sheet.sheetNo,
          partyCode: fund.custodian.code, partyName: fund.custodian.name, responsibilityCenter: fund.responsibilityCenter.name,
          debit: sheet.countResult === PcfRfCountSheetResponseDtoCountResult.OVERAGE ? amount : 0, credit: sheet.countResult === PcfRfCountSheetResponseDtoCountResult.SHORTAGE ? amount : 0,
          grossAmount: amount, netPayableAmount: amount, vatType: "", atc: "", vatPercent: 0, atcPercent: 0 }),
          // Prefill the separate variance account; existing funds without Cash Short keep manual selection.
          varianceAccount
            ? createJournalVoucherDetail({ accountCode: varianceAccount.code, accountTitle: varianceAccount.title, maintenanceTypeSource: sheet.countResult === PcfRfCountSheetResponseDtoCountResult.OVERAGE ? CollectionMaintenanceTypeSource : DisbursementMaintenanceTypeSource, atcTreatment: "None",
                particulars: `${sheet.countResult === PcfRfCountSheetResponseDtoCountResult.OVERAGE ? "Overage" : "Shortage"} of ${sheet.sheetNo}`, referenceNo: sheet.sheetNo, partyCode: fund.custodian.code, partyName: fund.custodian.name,
                responsibilityCenter: fund.responsibilityCenter.name, debit: sheet.countResult === PcfRfCountSheetResponseDtoCountResult.SHORTAGE ? amount : 0, credit: sheet.countResult === PcfRfCountSheetResponseDtoCountResult.OVERAGE ? amount : 0, grossAmount: amount, netPayableAmount: amount,
                vatType: "", atc: "", vatPercent: 0, atcPercent: 0 })
            : createJournalVoucherDetail()],
        lines: [],
      }, taxAccountingContext, true));
    },
    copyFromPaymentVouchers,
    getCopyFromReleaseMode,
    copyFromRecords,
    isCopyFromLoading: cashVoucherCopyFromQuery.isFetching || disbursementVoucherCopyFromQuery.isFetching || paymentSourceUsageQuery.isFetching,
    refreshCopyFromRecords: () => Promise.all([cashVoucherCopyFromQuery.refetch(), disbursementVoucherCopyFromQuery.refetch(), paymentSourceUsageQuery.refetch()]),
    maintenanceTypes: maintenanceTypesQuery.data ?? [],
    duplicateLine,
    duplicateDetail,
    errors,
    isSaveSubmitted,
    hasDiscardableChanges,
    hasApprovalSetup,
    discardDraft,
    saveDraft: draft.saveDraft,
    saveVoucher,
    requestSave,
    saveConfirmation,
    cancelSaveConfirmation: () => setSaveConfirmation(null),
    existingRecord,
    handleConfirmCancelVoucher,
    handleInputChange,
    updateHeaderField,
    updateProject,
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
  /** Cash Advance settings account used when the employee has no Employee Payable Disbursement Type. */
  employeePayableFallbackAccountId?: string | null;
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
  suppressWithholding: boolean,
): JournalVoucherFormValues {
  if (values.status === "Posted") return values;
  const detailValues = suppressWithholding
    ? { ...values, sourceDetails: values.sourceDetails.map(removeJournalVoucherDetailWithholding) }
    : values;
  const sourceLines = getJournalVoucherAccountingSourceLines(detailValues);

  const nextLines: JournalVoucherLine[] = [];

  for (const sourceLine of sourceLines) {
    const normalizedSourceLine = normalizeJournalVoucherSourceLineTaxValues(
      suppressWithholding ? { ...sourceLine, atcCode: "" } : sourceLine,
      taxAccountingContext.taxCodes,
    );
    const generatedLines = createJournalVoucherGeneratedTaxLines(detailValues, normalizedSourceLine, taxAccountingContext);
    const vatLine = generatedLines.find(
      (line) =>
        line.id.startsWith(JournalVoucherGeneratedInputVatLineIdPrefix) || line.id.startsWith(JournalVoucherGeneratedOutputVatLineIdPrefix),
    );

    // Detail amounts are already net of VAT; only legacy accounting lines need the deduction.
    const isDetailLine = detailValues.sourceDetails.some((detail) => detail.source === "JV" && normalizedSourceLine.id === `jv-detail-line-${detail.id}`);
    nextLines.push(isDetailLine ? normalizedSourceLine : deductJournalVoucherVatAmountFromSourceLine(normalizedSourceLine, vatLine), ...generatedLines);
  }

  const advanceLines = getJournalVoucherAdvanceClearingLines(detailValues, sourceLines);
  const getPayableAccount = (partyCode: string) => {
    const employee = taxAccountingContext.parties.find((party) => party.partyCodeNo === partyCode);
    const payableType = taxAccountingContext.maintenanceTypes.find((type) => type.source === DisbursementMaintenanceTypeSource && type.id === employee?.employeePayableAccount);
    // Same order as the backend settlement: the employee's payable type, then the Cash Advance settings account.
    const payableAccountId = payableType?.accountId ?? taxAccountingContext.employeePayableFallbackAccountId ?? undefined;
    return taxAccountingContext.accounts.find((account) => account.id === payableAccountId);
  };
  const advancePartyCodes = [...new Set(advanceLines.map((line) => line.partyCode).filter(Boolean))];
  const advanceIds = new Set(advanceLines.map((line) => line.id));
  const expenses = nextLines.filter((line) => !advanceIds.has(line.id) && !line.id.startsWith(JournalVoucherEmployeePayableLineId));
  const canGroupByEmployee = advancePartyCodes.length > 1 && expenses.every((line) => advancePartyCodes.includes(line.partyCode));
  const accountingLines = advanceLines.length
    ? canGroupByEmployee
      ? advancePartyCodes.flatMap((partyCode) => reconcileJournalVoucherAdvance(
        nextLines.filter((line) => line.partyCode === partyCode),
        advanceLines.filter((line) => line.partyCode === partyCode),
        getPayableAccount(partyCode),
      ).map((line) => line.id === JournalVoucherEmployeePayableLineId
        ? { ...line, id: `${JournalVoucherEmployeePayableLineId}:${partyCode}` } : line))
      : advancePartyCodes.length > 1 ? nextLines : reconcileJournalVoucherAdvance(nextLines, advanceLines, getPayableAccount(advancePartyCodes[0] ?? ""))
    : nextLines;

  return {
    ...detailValues,
    lines: renumberJournalVoucherLines(accountingLines.length > 0 ? accountingLines : [createJournalVoucherLine(1, { particulars: values.remarks })]),
  };
}

function getJournalVoucherAdvanceClearingLines(values: JournalVoucherFormValues, sourceLines: JournalVoucherLine[]) {
  const copiedDetails = values.sourceDetails.filter((detail) => detail.source === "CV" || detail.source === "DV");
  const manualDetails = values.sourceDetails.filter((detail) => detail.source === "JV");
  if (!copiedDetails.length || !manualDetails.some((detail) => Number(detail.grossAmount) !== 0) ||
    manualDetails.some((detail) => detail.maintenanceTypeSource === CollectionMaintenanceTypeSource || detail.maintenanceTypeSource === "SERVICE")) return [];
  const manualLineIds = new Set(manualDetails.map((detail, index) => `jv-detail-line-${detail.id ?? index}`));
  const copiedLines = sourceLines.filter((line) => !manualLineIds.has(line.id) && line.refNo.trim() && (line.accountCode || line.accountTitle));
  // Employee-advance copying creates a credit to the original advance debit account for each release.
  // Ordinary copied vouchers retain both posting sides and must not receive this adjustment.
  const advanceAmounts = new Map<string, { amount: number; detail: JournalVoucherSourceDetail }>();
  for (const detail of copiedDetails) {
    if (Number(detail.debit) <= 0) continue;
    const key = `${detail.source}:${detail.voucherNo}:${detail.accountCode}:${detail.partyCode || detail.partyName || ""}`;
    advanceAmounts.set(key, { amount: (advanceAmounts.get(key)?.amount ?? 0) + Number(detail.debit), detail });
  }
  const copiedKeys = copiedLines.map((line) => `${line.refNo}:${line.accountCode}:${line.partyCode || line.partyName || ""}`);
  if (!copiedLines.length || copiedLines.some((line, index) =>
    !advanceAmounts.has(copiedKeys[index]) || Number(line.credit) < 0 || Number(line.debit) !== 0)) return [];
  const remaining = new Map([...advanceAmounts].map(([key, value]) => [key, value.amount]));
  // Restore each copied release amount before distributing the current expense total.
  const clearingLines = copiedLines.map((line, index) => {
    const key = copiedKeys[index];
    const amount = Math.min(remaining.get(key) ?? 0, Number(line.credit));
    remaining.set(key, Math.round(((remaining.get(key) ?? 0) - amount) * 100) / 100);
    return { ...line, credit: amount };
  });
  return [...remaining.values()].some((amount) => amount > 0.01) ? [] : clearingLines;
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
    const isCredit = detail.maintenanceTypeSource === CollectionMaintenanceTypeSource || detail.maintenanceTypeSource === "SERVICE";
    const useLegacyAmounts = grossAmount === 0 && (legacyDebit > 0 || legacyCredit > 0);
    const credit = grossAmount < 0 ? !isCredit : isCredit;

    return createJournalVoucherLine(index + 1, {
      id: `jv-detail-line-${detail.id ?? index}`,
      accountCode: detail.accountCode,
      accountTitle: detail.accountTitle,
      particulars: detail.particulars || values.remarks,
      partyCode: detail.partyCode ?? "",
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
  return resolveJournalVoucherTaxCode(taxCodes, taxValue, taxTypes);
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
