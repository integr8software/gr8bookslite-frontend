"use client";
import { getHistoricalReplenishmentAccount } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundOpeningData";
import { RequestForPaymentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import type { PaymentVoucherLineSource } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import { recordOwnApprovalAfterSave } from "@gr8books/frontend/products/books/hooks/approval-management/recordOwnApprovalAfterSave";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { applyCashVoucherTransactionPrefill } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherAssistantPrefillData";
import { applyCashVoucherAssistantPrefill } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherAssistantPrefillData";
import { TakeAiAssistantCashVoucherPrefill } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";

import { isAmountEditableSourceEntry, isCashAdvanceReleaseEntry, isPaymentVoucherSourceLockedEntry, preservePaymentVoucherSourceEntries } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCopyFromData";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundOptions";
import {
  buildFundPaymentCopyFromRecords,
  findFundPaymentCandidate,
  FundPaymentCopyPrefix,
  getFundSourcePurpose,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/FundPaymentCopyFromData";
import type { FundReference } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useCashAdvanceReleaseGuard } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceReleaseGuard";
import {
  createBlankCashVoucherLineEntry,
  createTaxDetails,
  syncTaxDetailsAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import {
  canUpdateCashVoucherStatus,
  createInitialCashVoucherFormValues,
  createVoucherActionReturnLink,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherActionData";
import {
  createAutomaticAccountingEntries,
  hasNonZeroAccountingAmount,
  isGeneratedAccountingEntry,
  isPaymentCreditEntry,
  normalizeCashVoucherLineEntryFields,
  shouldSyncCashVoucherEntryParty,
  syncCashVoucherLineEntryTaxDetails,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherAccountingEntryData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { getPartyDefaultVatTaxId } from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import {
  CashVoucherFormModes,
  CashVoucherLink,
  CashVoucherStatuses,
  CashVoucherAccountingGridSessionStorageKey,
  CashVoucherLineEntriesField,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { canEditCashVoucherStatus } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherActionData";
import {
  validateCashVoucherDetails,
  validateCashVoucherEntries,
} from "@gr8books/frontend/products/books/validations/cash-disbursements/cash-voucher/CashVoucherValidation";
import { DisbursementTypeStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/disbursement-types/DisbursementTypeConstants";
import { PartyInformationStatuses } from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import { ResponsibilityCenterStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/responsibility-centers/ResponsibilityCenterConstants";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/disbursement-types/useDisbursementType";
import { useCashVoucherDefaultAccounts } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherDefaultAccounts";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenter";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import type {
  CashVoucherLineEntry,
  CashVoucherFormMode,
  CashVoucherFormErrors,
  CashVoucherFormValues,
  CashVoucherStatus,
  CashVoucherRecord,
  CashVoucherPartyDropdownOption,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { mergeUniqueTextValues } from "@gr8books/frontend/shared/utils/string.util";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { GeneratedAccountingAccount } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherDataEntryTypes";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import {
  findEwtTaxId,
  getEwtPercentFromCode,
  getVatPercentFromRate,
  getVatRateFromCode,
  parsePercentage,
  PurchaseTaxTypeCwt,
  PurchaseTaxTypeEwt,
  PurchaseTaxTypeInputVat,
  PurchaseTaxTypeVat,
} from "@gr8books/frontend/shared/data/tax/TaxData";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import {
  clearCashVoucherEntryRows,
  createCashVoucherEntryRows,
  duplicateCashVoucherEntryRow,
  insertCashVoucherEntryRow,
  moveCashVoucherEntryRow,
  removeCashVoucherEntryRow,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherEntryRowData";
import {
  buildPaymentVoucherCopyFromRecords,
  getPaymentVoucherCopiedSourceKeys,
  findCashAdvanceCopyCandidates,
  findPaymentVoucherCopyCandidates,
  getCashAdvanceVoucherCopyReference,
  getEditablePaymentVoucherCopyEntries,
  getPaymentVoucherCopiedDisburseAmount,
  getPaymentVoucherCopyRatio,
  isPaymentVoucherCopiedApvEntry,
  PaymentVoucherCopyPrefixes,
  scalePaymentVoucherCopyAmount,
  validatePaymentVoucherCopySelection,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCopyFromData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { CashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-voucher/CashVoucherQueryKeys";
import {
  fetchRequestForPaymentVoucherCandidates,
  RequestForPaymentVoucherSourceQueryKeys,
  type RequestForPaymentVoucherCandidate,
} from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentVoucherSourceService";
import {
  getRequestForPaymentVoucherCopyLines,
  getRequestForPaymentVoucherReference,
  isOtherRequestForPaymentPayee,
} from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentVoucherCopyData";
import {
  fetchAccountsPayableVoucherCopyFromCandidates,
  type AccountsPayableVoucherCopyFromCandidate,
} from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import { AccountsPayableVoucherQueryKeys } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherQueryKeys";
import {
  fetchAdvanceToSupplierCopyFromCandidates,
  type AdvanceToSupplierCopyFromCandidate,
} from "@gr8books/frontend/products/books/services/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersApi";
import { AdvancesToSuppliersQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersQueryKeys";
import {
  fetchCashAdvanceCopyFromCandidates,
  fetchCashAdvanceSettlementCandidates,
  type CashAdvanceCopyFromCandidate,
  type CashAdvanceSettlementCandidate,
} from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import {
  fetchPettyCashReplenishmentCopyFromCandidates,
  type PettyCashReplenishmentCopyFromCandidate,
} from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentApi";
import { PettyCashReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentQueryKeys";
import {
  fetchRevolvingFundReplenishmentCopyFromCandidates,
  type RevolvingFundReplenishmentCopyFromCandidate,
} from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
import { RevolvingFundReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";
import {
  fetchJournalVoucherCopyFromCandidates,
  type JournalVoucherCopyFromCandidate,
} from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import {
  createCashVoucherApi,
  fetchCashVoucherById,
  fetchNextCashVoucherTransactionNo,
  updateCashVoucherApi,
  updateCashVoucherStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursements/cash-voucher/CashVoucherApi";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentType";
import { getCashPaymentType } from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";

const CashVoucherCopyFromTarget = "cash-voucher";
const BalancedEntryStatus = "Balanced";

export function useCashVoucherActionPage() {
  const router = useRouter();
  // A Cash Voucher is paid with the company's Payment Type classified as Cash (the backend applies it on save).
  const paymentTypes = usePaymentTypeStore((state) => state.paymentTypes);
  const cashPaymentMethod = getCashPaymentType(paymentTypes)?.paymentType ?? "";
  const pathname = usePathname();
  const mode = getCashVoucherFormMode(pathname);
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const sourcePcrId = searchParams.get("sourcePcrId") ?? "";
  // Fund establishment/increase opened from the AI Assistant: Copy From Fund preselected.
  const sourceFundId = searchParams.get("sourceFundId") ?? "";
  const sourcePcrNo = searchParams.get("sourcePcrNo") ?? (searchParams.get("assistantSourceCode") === "PCR" ? searchParams.get("assistantSourceNo") ?? "" : "");
  const sourceRfrId = searchParams.get("sourceRfrId") ?? "";
  const sourceRfrNo = searchParams.get("sourceRfrNo") ?? (searchParams.get("assistantSourceCode") === "RFR" ? searchParams.get("assistantSourceNo") ?? "" : "");
  const sourceCaNo = searchParams.get("sourceCaNo") ?? (searchParams.get("assistantSourceCode") === "CA" ? searchParams.get("assistantSourceNo") ?? "" : "");
  const sourceJvId = searchParams.get("sourceJvId") ?? "";
  const isReimbursementFlow = searchParams.get("settlement") === "reimbursement";
  const sourceApvId = searchParams.get("sourceApvId") ?? "";
  // Process flow hand-off from a Request for Payment (`?sourceRfpId=&sourceRfpNo=`).
  const sourceRfpId = searchParams.get("sourceRfpId") ?? "";
  const sourceApvNo = searchParams.get("sourceApvNo") ?? "";
  const autoCopiedApvIdRef = useRef<string | null>(null);
  const autoCopiedRfpIdRef = useRef<string | null>(null);
  const autoCopiedPcrIdRef = useRef<string | null>(null);
  const autoCopiedFundIdRef = useRef<string | null>(null);
  const autoCopiedRfrIdRef = useRef<string | null>(null);
  const autoCopiedCaNoRef = useRef<string | null>(null);
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode("CV", activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const hasApprovalSetup = useHasActiveApprovalWorkflow("CV");
  const recordId = params.recordId ?? "";
  const returnLink = createVoucherActionReturnLink(searchParams.get("from"), recordId);
  const transactionCurrency = useTransactionCurrency();

  // A CV opened from the AI chat starts with the payee, project, RC and detail lines it collected.
  const [assistantPrefill] = useState(() =>
    mode === CashVoucherFormModes.Add && searchParams.get("assistant") === "1" ? TakeAiAssistantCashVoucherPrefill() : null,
  );
  const [values, setValues] = useState<CashVoucherFormValues>(() =>
    applyCashVoucherAssistantPrefill(
      createInitialCashVoucherFormValues({
        mode,
      }),
      assistantPrefill,
    ),
  );
  const [errors, setErrors] = useState<CashVoucherFormErrors>({});
  const [pendingSubmitValues, setPendingSubmitValues] = useState<CashVoucherFormValues | null>(null);
  const [isDisbursementTypeDrawerOpen, setIsDisbursementTypeDrawerOpen] = useState(false);
  const [isPartyNameDrawerOpen, setIsPartyNameDrawerOpen] = useState(false);
  const [isProjectNameDrawerOpen, setIsProjectNameDrawerOpen] = useState(false);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterEntryId, setPendingResponsibilityCenterEntryId] = useState<string | null>(null);
  const blankRemarksEntryIdsRef = useRef(new Set<string>());
  const generatedRemarksOverridesRef = useRef<Record<string, string>>({});
  const hasEditedCurrencyRef = useRef(false);
  const hydratedPartyTaxDefaultsRecordIdRef = useRef("");
  const isSubmittingRef = useRef(false);
  const submitLockReleaseRef = useRef<null | (() => void)>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const defaultAccountStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const partyStore = usePartiesStore();
  const projectStore = useProjectMaintenanceStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const defaultAccounts = defaultAccountStore.disbursementTypes;
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxDefaultAccountOptionsQuery = useTaxDefaultAccountOptionGroups();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const inputVatAccountsByTaxCode = useMemo(
    () =>
      createGeneratedAccountingAccountMap(
        taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "input-purchases")?.options ?? [],
      ),
    [taxDefaultAccountOptionsQuery.data],
  );
  const withholdingTaxAccountsByCode = useMemo(
    () =>
      createGeneratedAccountingAccountMap(
        taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "purchase-ewt")?.options ?? [],
      ),
    [taxDefaultAccountOptionsQuery.data],
  );
  const defaultAccountsQuery = useCashVoucherDefaultAccounts();
  // The voucher's Cash Account: the Cash Voucher Settings default unless the user picks another asset posting account.
  const cashAccountLookupQuery = usePostingAccountLookup({ accountType: "ASSET" });
  const [selectedCashAccountCode, setSelectedCashAccountCode] = useState("");
  const cashAccountOptions = useMemo(
    () =>
      (cashAccountLookupQuery.data ?? []).map((account) => ({ value: account.accountCode, name: account.accountTitle, label: account.accountCode })),
    [cashAccountLookupQuery.data],
  );
  const cashOnHandAccount = useMemo<GeneratedAccountingAccount | undefined>(() => {
    const selected = selectedCashAccountCode ? cashAccountOptions.find((option) => option.value === selectedCashAccountCode) : undefined;
    if (selected) return { accountCode: selected.value, accountName: selected.name };

    const account = defaultAccountsQuery.data?.defaultCashAccount;
    if (!account) return undefined;

    return {
      accountCode: account.accountCode,
      accountName: account.accountTitle,
    };
  }, [cashAccountOptions, defaultAccountsQuery.data, selectedCashAccountCode]);
  const partyOptions = useMemo<CashVoucherPartyDropdownOption[]>(() => {
    const optionsByCode = new Map<string, CashVoucherPartyDropdownOption>();

    partyStore.records.forEach((record) => {
      if (record.status !== PartyInformationStatuses.Active) {
        return;
      }

      const partyCode = record.partyCodeNo.trim();
      const partyName = getPartyDisplayName(record).trim() || partyCode;

      if (!partyCode || optionsByCode.has(partyCode)) {
        return;
      }

      optionsByCode.set(partyCode, {
        description: record.partyTypes.join(", "),
        defaultPurchaseInputVatTaxSourceKey: record.defaultPurchaseInputVatTaxSourceKey,
        defaultPurchaseEwtTaxSourceKey: record.defaultPurchaseEwtTaxSourceKey,
        defaultSalesOutputVatTaxSourceKey: record.defaultSalesOutputVatTaxSourceKey,
        defaultSalesCwtTaxSourceKey: record.defaultSalesCwtTaxSourceKey,
        label: partyCode,
        name: partyName,
        selectedDetails: partyCode,
        value: partyCode,
      });
    });

    return Array.from(optionsByCode.values()).sort((first, second) => first.name.localeCompare(second.name));
  }, [partyStore.records]);
  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    return responsibilityCenterStore.centers
      .filter((center) => center.status === ResponsibilityCenterStatuses.Active)
      .map((center) => ({
        description: center.typeName || center.category || "",
        label: center.code,
        name: center.name,
        selectedDetails: center.code,
        value: center.name,
      }))
      .sort((first, second) => first.name.localeCompare(second.name));
  }, [responsibilityCenterStore.centers]);
  const copyFromPartyName = values.partyName.trim();
  const copyFromPartyCode = copyFromPartyName ? values.partyCode.trim() : "";
  const copyFromCandidatesQuery = useQuery({
    queryKey: AccountsPayableVoucherQueryKeys.copyFromCandidates(
      CashVoucherCopyFromTarget,
      activeCompanyId,
      activeBranchId,
      copyFromPartyCode,
      copyFromPartyName,
    ),
    queryFn: () =>
      fetchAccountsPayableVoucherCopyFromCandidates({
        branchUnitId: activeBranchId,
        partyCode: copyFromPartyCode,
        partyName: copyFromPartyName,
        target: CashVoucherCopyFromTarget,
      }),
    enabled: false,
  });
  // Workflow handoff from an AP Voucher (`?sourceApvId=&sourceApvNo=`), same as Disbursement Voucher.
  const workflowApvCandidatesQuery = useQuery({
    queryKey: [...AccountsPayableVoucherQueryKeys.copyFromCandidates(CashVoucherCopyFromTarget, activeCompanyId, activeBranchId), "workflow-source", sourceApvId, sourceApvNo],
    queryFn: () => fetchAccountsPayableVoucherCopyFromCandidates({
      branchUnitId: activeBranchId,
      search: sourceApvNo,
      target: CashVoucherCopyFromTarget,
    }),
    enabled: mode === CashVoucherFormModes.Add && activeCompanyId !== null && Boolean(sourceApvId && sourceApvNo),
  });
  const apvCopyFromCandidates = useMemo(() => {
    const candidates = copyFromCandidatesQuery.data ?? [];
    const workflowCandidate = workflowApvCandidatesQuery.data?.find((candidate) => candidate.id === sourceApvId);
    return workflowCandidate && !candidates.some((candidate) => candidate.id === workflowCandidate.id)
      ? [...candidates, workflowCandidate]
      : candidates;
  }, [copyFromCandidatesQuery.data, sourceApvId, workflowApvCandidatesQuery.data]);
  const advanceToSupplierCopyFromCandidatesQuery = useQuery({
    queryKey: AdvancesToSuppliersQueryKeys.copyFromCandidates(
      CashVoucherCopyFromTarget,
      activeCompanyId,
      activeBranchId,
      copyFromPartyCode,
      copyFromPartyName,
    ),
    queryFn: () =>
      fetchAdvanceToSupplierCopyFromCandidates({
        branchUnitId: activeBranchId,
        partyCode: copyFromPartyCode,
        partyName: copyFromPartyName,
        target: CashVoucherCopyFromTarget,
      }),
    enabled: false,
  });
  const atsCopyFromCandidates = useMemo(
    () => advanceToSupplierCopyFromCandidatesQuery.data ?? [],
    [advanceToSupplierCopyFromCandidatesQuery.data],
  );
  const cashAdvanceCopyFromCandidatesQuery = useQuery({
    queryKey: CashAdvanceQueryKeys.copyFromCandidates(
      CashVoucherCopyFromTarget,
      activeCompanyId,
      activeBranchId,
      copyFromPartyCode,
      copyFromPartyName,
    ),
    queryFn: () =>
      fetchCashAdvanceCopyFromCandidates({
        branchUnitId: activeBranchId,
        partyCode: copyFromPartyCode,
        partyName: copyFromPartyName,
        target: CashVoucherCopyFromTarget,
      }),
    enabled: false,
  });
  const workflowCashAdvanceCandidatesQuery = useQuery({
    queryKey: CashVoucherQueryKeys.cashVoucherCandidates(activeCompanyId, activeBranchId, sourceCaNo),
    queryFn: () => fetchCashAdvanceCopyFromCandidates({ branchUnitId: activeBranchId, search: sourceCaNo, target: CashVoucherCopyFromTarget }),
    enabled: activeCompanyId !== null && mode === CashVoucherFormModes.Add && Boolean(sourceCaNo) && !isReimbursementFlow,
  });
  const reimbursementCandidatesQuery = useQuery({
    queryKey: CashAdvanceQueryKeys.settlementCandidates("REIMBURSEMENT", activeCompanyId, activeBranchId, "CV"),
    queryFn: () => fetchCashAdvanceSettlementCandidates("REIMBURSEMENT", activeBranchId, "CV"),
    enabled: activeCompanyId !== null && mode === CashVoucherFormModes.Add,
  });
  const reimbursementCandidates = useMemo(() => mode === CashVoucherFormModes.Add ? reimbursementCandidatesQuery.data ?? [] : [], [mode, reimbursementCandidatesQuery.data]);
  const cashAdvanceCopyFromCandidates = useMemo(
    () => [...(cashAdvanceCopyFromCandidatesQuery.data ?? []), ...(workflowCashAdvanceCandidatesQuery.data ?? [])]
      .filter((candidate, index, candidates) => candidates.findIndex((item) => item.id === candidate.id) === index),
    [cashAdvanceCopyFromCandidatesQuery.data, workflowCashAdvanceCandidatesQuery.data],
  );
  const pettyCashReplenishmentCopyFromCandidatesQuery = useQuery({
    queryKey: [
      ...PettyCashReplenishmentQueryKeys.all,
      "copy-from",
      CashVoucherCopyFromTarget,
      activeCompanyId,
      activeBranchId,
      copyFromPartyCode,
      copyFromPartyName,
      sourcePcrId,
      sourcePcrNo,
    ],
    queryFn: () =>
      fetchPettyCashReplenishmentCopyFromCandidates({
        branchUnitId: activeBranchId,
        partyCode: sourcePcrId ? undefined : copyFromPartyCode,
        partyName: sourcePcrId ? undefined : copyFromPartyName,
        search: sourcePcrId ? undefined : sourcePcrNo || undefined,
        sourceId: sourcePcrId || undefined,
        target: CashVoucherCopyFromTarget,
      }),
    enabled: activeCompanyId !== null && Boolean(sourcePcrId || sourcePcrNo),
  });
  const pcrCopyFromCandidates = useMemo(
    () => pettyCashReplenishmentCopyFromCandidatesQuery.data ?? [],
    [pettyCashReplenishmentCopyFromCandidatesQuery.data],
  );
  const revolvingFundReplenishmentCopyFromCandidatesQuery = useQuery({
    queryKey: [
      ...RevolvingFundReplenishmentQueryKeys.all,
      "copy-from",
      CashVoucherCopyFromTarget,
      activeCompanyId,
      activeBranchId,
      copyFromPartyCode,
      copyFromPartyName,
      sourceRfrId,
      sourceRfrNo,
    ],
    queryFn: () =>
      fetchRevolvingFundReplenishmentCopyFromCandidates({
        branchUnitId: activeBranchId,
        partyCode: sourceRfrId ? undefined : copyFromPartyCode,
        partyName: sourceRfrId ? undefined : copyFromPartyName,
        search: sourceRfrNo || undefined,
        target: CashVoucherCopyFromTarget,
      }),
    enabled: activeCompanyId !== null && Boolean(sourceRfrNo),
  });
  const rfrCopyFromCandidates = useMemo(
    () => revolvingFundReplenishmentCopyFromCandidatesQuery.data ?? [],
    [revolvingFundReplenishmentCopyFromCandidatesQuery.data],
  );
  const journalVoucherCopyFromCandidatesQuery = useQuery({
    queryKey: JournalVoucherQueryKeys.copyFromCandidates(
      CashVoucherCopyFromTarget,
      activeCompanyId,
      activeBranchId,
      copyFromPartyCode,
      copyFromPartyName,
    ),
    queryFn: () =>
      fetchJournalVoucherCopyFromCandidates({
        branchUnitId: activeBranchId,
        partyCode: copyFromPartyCode,
        partyName: copyFromPartyName,
        target: CashVoucherCopyFromTarget,
      }),
    enabled: false,
  });
  const journalVoucherCopyFromCandidates = useMemo(
    () => journalVoucherCopyFromCandidatesQuery.data ?? [],
    [journalVoucherCopyFromCandidatesQuery.data],
  );
  const requestForPaymentCandidatesQuery = useQuery({
    queryKey: RequestForPaymentVoucherSourceQueryKeys.candidates("CV", activeCompanyId, activeBranchId, { sourceRfpId, recordId: params.recordId }),
    queryFn: () =>
      fetchRequestForPaymentVoucherCandidates({
        voucherType: "CV",
        branchUnitId: activeBranchId,
        requestForPaymentId: sourceRfpId || undefined,
        currentTargetId: params.recordId || undefined,
      }),
    enabled: activeCompanyId !== null && mode === CashVoucherFormModes.Add && Boolean(sourceRfpId),
  });
  const rfpCopyFromCandidates = useMemo(() => requestForPaymentCandidatesQuery.data ?? [], [requestForPaymentCandidatesQuery.data]);
  const copiedApvReferences = useMemo(
    () =>
      getPaymentVoucherCopiedSourceKeys(
        values.lineEntries.filter((entry) => !isGeneratedAccountingEntry(entry)),
        values.cashAdvanceReimbursementId,
      ),
    [values.lineEntries, values.cashAdvanceReimbursementId],
  );
  // Copy From Fund: a Pending fund is established, an Active fund increased (decision 2026-11-28).
  const { funds: fundPaymentCandidates, isLoading: isFundPaymentCandidatesLoading } = useFundOptions({ statuses: ["PENDING", "ACTIVE"], branchUnitId: activeBranchId }, mode !== CashVoucherFormModes.View);
  const copyFromRecords = useMemo(
    () => [
      ...buildPaymentVoucherCopyFromRecords({
        accountsPayableVouchers: apvCopyFromCandidates,
        advancesToSuppliers: atsCopyFromCandidates,
        cashAdvances: cashAdvanceCopyFromCandidates,
        cashAdvanceReimbursements: reimbursementCandidates,
        copiedReferences: copiedApvReferences,
        journalVouchers: journalVoucherCopyFromCandidates,
        pettyCashReplenishments: pcrCopyFromCandidates,
        revolvingFundReplenishments: rfrCopyFromCandidates,
        requestsForPayment: rfpCopyFromCandidates,
      }),
      ...buildFundPaymentCopyFromRecords(fundPaymentCandidates, values.fundId),
    ],
    [
      fundPaymentCandidates,
      values.fundId,
      apvCopyFromCandidates,
      atsCopyFromCandidates,
      cashAdvanceCopyFromCandidates,
      reimbursementCandidates,
      copiedApvReferences,
      journalVoucherCopyFromCandidates,
      pcrCopyFromCandidates,
      rfrCopyFromCandidates,
      rfpCopyFromCandidates,
    ],
  );

  // Query single record if edit or view mode
  const recordQuery = useQuery({
    queryKey: CashVoucherQueryKeys.record(recordId, activeCompanyId, activeBranchId),
    queryFn: () => fetchCashVoucherById(recordId),
    enabled: Boolean(recordId && mode !== CashVoucherFormModes.Add),
  });

  const existingVoucher: CashVoucherRecord | undefined = recordQuery.data;

  // Auto-populate values when existing record is loaded
  useEffect(() => {
    if (!existingVoucher || mode === CashVoucherFormModes.Add) return;

    const rawDetails: Array<Record<string, unknown>> = (
      existingVoucher.lineEntries && existingVoucher.lineEntries.length > 0
        ? existingVoucher.lineEntries
        : (existingVoucher as unknown as { details?: Array<Record<string, unknown>> }).details || []
    ) as Array<Record<string, unknown>>;

    const mappedEntries: CashVoucherLineEntry[] = rawDetails.map((d, index) => {
      const savedRefId = (d.refId as string) || "";
      const refId = savedRefId.trim().toUpperCase() === existingVoucher.voucherNo.trim().toUpperCase() ? "" : savedRefId;
      const grossAmount = getHydratedCashVoucherGrossAmount(d);
      const vatPercent = getCashVoucherDetailNumber(d, "vatPercent");
      const atcPercent = getCashVoucherDetailNumber(d, "atcPercent");
      const taxDetails = syncTaxDetailsAmount(
        {
          ...createTaxDetails(grossAmount, "0%"),
          vatType: (d.vatType as string) || "",
          vatCode: getCashVoucherDetailString(d, "vatCode"),
          vatPercent,
          atcCode: getCashVoucherDetailString(d, "atcCode"),
          atcPercent,
          refId,
          responsibilityCenter: (d.responsibilityCenter as string) || "",
        },
        grossAmount,
        "0%",
      );

      return {
        id: d.id ? String(d.id) : `entry-${index + 1}`,
        accountCode: (d.accountCode as string) || "",
        accountName: (d.accountTitle as string) || (d.accountName as string) || "",
        disbursementTypeId: d.disbursementTypeId == null ? "" : String(d.disbursementTypeId),
        disbursementType: (d.disbursementType as string) || (d.disbursementTypeSnapshot as string) || "",
        particulars: (d.particulars as string) || (d.remarks as string) || "",
        remarks: (d.remarks as string) || "",
        debit: Number(d.debit || 0),
        credit: Number(d.credit || 0),
        taxRate: vatPercent > 0 ? `${vatPercent}%` : "0%",
        taxDetails,
        atcCode: taxDetails.atcCode,
        vatTypeId: d.vatTypeId == null ? undefined : String(d.vatTypeId),
        atcId: d.atcId == null ? undefined : String(d.atcId),
        partyCode: (d.partyCode as string) || existingVoucher.partyCode,
        partyName: (d.partyName as string) || existingVoucher.partyName,
        responsibilityCenter: (d.responsibilityCenter as string) || "",
        responsibilityCenterId: d.responsibilityCenterId as string | undefined,
        refId,
        source: d.source as PaymentVoucherLineSource | undefined,
        copiedFrom: (d.source as PaymentVoucherLineSource | undefined)?.cashAdvanceId
          ? "Cash Advance"
          : existingVoucher.cashAdvanceReimbursementId && Number(d.debit || 0) > 0
            ? "Cash Advance Reimbursement"
            : existingVoucher.fundId && Number(d.debit || 0) > 0
              ? "Fund"
              : undefined,
        checkDate: (d.checkDate as string) || "",
        checkNo: (d.checkNo as string) || "",
        checkStatus: (d.checkStatus as string) || "",
        status: BalancedEntryStatus,
      };
    });
    const voucherGrossAmount =
      mappedEntries
        .filter((entry) => !isGeneratedAccountingEntry(entry))
        .reduce((sum, entry) => sum + Number(entry.taxDetails.grossAmount || 0), 0) ||
      existingVoucher.amount ||
      0;

    queueMicrotask(() => {
      const nextValues: CashVoucherFormValues = {
        transactionId: existingVoucher.id,
        voucherNo: existingVoucher.voucherNo,
        voucherDate: existingVoucher.voucherDate,
        paymentDueDate: existingVoucher.paymentDueDate || existingVoucher.voucherDate,
        paymentMethod: existingVoucher.paymentMethod || cashPaymentMethod,
        disbursementType: existingVoucher.disbursementType || "Vendor Payment",
        currency: existingVoucher.currency || "PHP",
        exchangeRate: String(existingVoucher.exchangeRate ?? "1.00"),
        costCenter: existingVoucher.projectCode || existingVoucher.costCenter || "",
        projectCode: existingVoucher.projectCode || existingVoucher.costCenter || "",
        projectName: existingVoucher.projectName || "",
        partyCode: existingVoucher.partyCode || "",
        partyName: existingVoucher.partyName || "",
        amount: String(voucherGrossAmount),
        taxRate: "0%",
        taxDetails: createTaxDetails(voucherGrossAmount, "0%"),
        remarks: existingVoucher.remarks || "",
        sourceModule: existingVoucher.sourceModule || "",
        cashAdvanceReimbursementId: existingVoucher.cashAdvanceReimbursementId,
        fundId: existingVoucher.fundId,
        fundSourcePurpose: existingVoucher.fundSourcePurpose,
        voucherReferenceNo: existingVoucher.voucherReferenceNo || "",
        invoiceReferenceNo: existingVoucher.invoiceReferenceNo || "",
        paymentDetails: {
          bankAccountCode: "",
          bankAccountName: "",
          bankAccountNo: "",
          bankAccountTitle: "",
          bankBranch: "",
          bankName: "",
          checkDate: "",
          checkNo: "",
          paymentReferenceNo: "",
        },
        preparedBy: existingVoucher.preparedBy || "",
        status: existingVoucher.status || "Draft",
        lineEntries: mappedEntries.length > 0 ? mappedEntries : createInitialCashVoucherFormValues({ mode }).lineEntries,
        attachments: existingVoucher.attachments || [],
      };
      setValues(nextValues);
      setInitialValues(nextValues);
    });
  }, [existingVoucher, mode]);

  useEffect(() => {
    if (!existingVoucher || mode === CashVoucherFormModes.Add || partyOptions.length === 0 || taxCodes.length === 0) {
      return;
    }

    const recordKey = String(existingVoucher.id);
    if (hydratedPartyTaxDefaultsRecordIdRef.current === recordKey) {
      return;
    }

    function applyDefaults(current: CashVoucherFormValues) {
      if (String(current.transactionId) !== recordKey) {
        return current;
      }

      const hydrated = applyMissingPartyTaxDefaultsToEntries(current.lineEntries, partyOptions, taxCodes);
      if (!hydrated.changed) {
        return current;
      }

      return {
        ...current,
        lineEntries: createAutomaticAccountingEntries(hydrated.entries, {
          bankAccount: null,
          blankRemarksEntryIds: Array.from(blankRemarksEntryIdsRef.current),
          cashAccount: cashOnHandAccount,
          generatedRemarksOverrides: generatedRemarksOverridesRef.current,
          inputVatAccountsByTaxCode,
          isCashPayment: true,
          paymentMethod: cashPaymentMethod,
          withholdingTaxAccountsByCode,
        }),
      };
    }

    queueMicrotask(() => {
      setValues(applyDefaults);
      setInitialValues(applyDefaults);
      hydratedPartyTaxDefaultsRecordIdRef.current = recordKey;
    });
  }, [cashOnHandAccount, existingVoucher, inputVatAccountsByTaxCode, mode, partyOptions, taxCodes, withholdingTaxAccountsByCode]);

  // An existing voucher keeps the cash account it was saved with: its credit line to an asset posting account.
  const savedCashAccountCode = useMemo(() => {
    if (mode === CashVoucherFormModes.Add) return "";
    const cashCodes = new Set(cashAccountOptions.map((option) => option.value));
    return values.lineEntries.find((entry) => Number(entry.credit) > 0 && cashCodes.has(entry.accountCode))?.accountCode ?? "";
  }, [cashAccountOptions, mode, values.lineEntries]);
  const cashAccountCode = selectedCashAccountCode || savedCashAccountCode || cashOnHandAccount?.accountCode || "";

  useEffect(() => {
    if (!selectedCashAccountCode && savedCashAccountCode) {
      queueMicrotask(() => setSelectedCashAccountCode(savedCashAccountCode));
    }
  }, [savedCashAccountCode, selectedCashAccountCode]);

  function handleCashAccountChange(nextCode: string) {
    const next = cashAccountOptions.find((option) => option.value === nextCode);
    if (isReadonly || !next) return;
    const previousCode = cashAccountCode;

    setSelectedCashAccountCode(next.value);
    setValues((current) => ({
      ...current,
      lineEntries: current.lineEntries.map((entry) =>
        isPaymentCreditEntry(entry) || (previousCode && entry.accountCode === previousCode && Number(entry.credit) > 0)
          ? { ...entry, accountCode: next.value, accountName: next.name }
          : entry,
      ),
    }));
  }

  useEffect(() => {
    if (!cashOnHandAccount) {
      return;
    }

    queueMicrotask(() => {
      setValues((current) => {
        const needsUpdate = current.lineEntries.some((entry) => isPaymentCreditEntry(entry) && (!entry.accountCode || !entry.accountName));
        if (!needsUpdate) {
          return current;
        }

        return {
          ...current,
          lineEntries: current.lineEntries.map((entry) =>
            isPaymentCreditEntry(entry) && (!entry.accountCode || !entry.accountName)
              ? {
                  ...entry,
                  accountCode: cashOnHandAccount.accountCode,
                  accountName: cashOnHandAccount.accountName,
                }
              : entry,
          ),
        };
      });
    });
  }, [cashOnHandAccount]);

  // Load next transaction number on create mode
  useEffect(() => {
    if (mode !== CashVoucherFormModes.Add) return;

    void refreshNextTransactionNo();
  }, [activeBranchId, mode]);

  const currentStatus = existingVoucher?.status ?? values.status;
  const isReadonly =
    mode === CashVoucherFormModes.View || (mode === CashVoucherFormModes.Edit && !canEditCashVoucherStatus(currentStatus));
  const totalDebit = useMemo(() => values.lineEntries.reduce((sum, entry) => sum + entry.debit, 0), [values.lineEntries]);
  const totalCredit = useMemo(() => values.lineEntries.reduce((sum, entry) => sum + entry.credit, 0), [values.lineEntries]);
  const isRecordMissing = mode !== CashVoucherFormModes.Add && !recordQuery.isLoading && !existingVoucher;
  const [initialValues, setInitialValues] = useState(values);
  const rawIsDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const isDirty =
    mode === CashVoucherFormModes.Add ? hasModuleDraftChanges(values, initialValues, ["transactionId", "voucherNo"]) : rawIsDirty;
  const cashAdvanceReleaseGuard = useCashAdvanceReleaseGuard();
  // Source-driven Add pages never persist a draft, so copied settlement data cannot be restored
  // later on a plain "Add" after the source was settled elsewhere.
  const isSourceDrivenAdd =
    mode === CashVoucherFormModes.Add && Boolean(sourcePcrId || sourcePcrNo || sourceRfrId || sourceRfrNo || sourceCaNo || sourceRfpId || sourceFundId);
  const draft = useModuleDraft({
    enabled: !isReadonly && !isSourceDrivenAdd,
    // Legacy Add drafts that captured copied source data (e.g. a CA reimbursement) are dropped: the
    // source may have been settled since, and restoring it fails on save.
    shouldDiscard: mode === CashVoucherFormModes.Add ? (draftValues) => Boolean(draftValues.sourceModule) : undefined,
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-disbursements:cash-voucher", recordId: params.recordId }),
    restoreValues: mode === CashVoucherFormModes.Add ? restoreCashVoucherAddDraftValues : undefined,
    setValues,
    values,
  });

  async function resetAddValuesWithNextTransactionNo() {
    const nextValues = createInitialCashVoucherFormValues({ mode: "add" });

    try {
      const nextTransNo = await fetchNextCashVoucherTransactionNo(activeBranchId ?? undefined);

      if (nextTransNo) {
        nextValues.voucherNo = nextTransNo;
        nextValues.transactionId = nextTransNo;
      }
    } catch {
      // Keep the blank add form if the number endpoint is temporarily unavailable.
    }

    setValues(nextValues);
    setInitialValues(nextValues);
  }

  async function refreshNextTransactionNo() {
    try {
      const nextTransNo = await fetchNextCashVoucherTransactionNo(activeBranchId ?? undefined);

      if (nextTransNo) {
        setValues((current) => ({
          ...current,
          voucherNo: nextTransNo,
          transactionId: nextTransNo,
        }));
        setInitialValues((current) => ({
          ...current,
          voucherNo: nextTransNo,
          transactionId: nextTransNo,
        }));
      }
    } catch {
      // Keep the current add form if the number endpoint is temporarily unavailable.
    }
  }

  function discardDraft() {
    draft.clearDraft();

    if (mode === CashVoucherFormModes.Add) {
      void resetAddValuesWithNextTransactionNo();
      return;
    }

    draft.discardDraft();
  }

  useEffect(() => {
    clearAccountingGridSession();
  }, []);

  useEffect(() => {
    if (mode !== CashVoucherFormModes.Add || !transactionCurrency.isBaseCurrencyResolved || hasEditedCurrencyRef.current) {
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

  function updateField<TKey extends keyof CashVoucherFormValues>(field: TKey, value: CashVoucherFormValues[TKey]) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextValues = { ...current, [field]: value };

      if (field !== "remarks") {
        return nextValues;
      }

      const nextRemarks = String(value ?? "");
      const editableEntries = current.lineEntries
        .filter((entry) => !isGeneratedAccountingEntry(entry))
        .map((entry) =>
          !isPaymentVoucherSourceLockedEntry(entry) && !blankRemarksEntryIdsRef.current.has(entry.id) && shouldEntryRemarksFollowHeader(entry, current.remarks)
            ? { ...entry, particulars: nextRemarks, remarks: nextRemarks }
            : entry,
        );

      return {
        ...nextValues,
        lineEntries: createAutomaticAccountingEntries(editableEntries, {
          bankAccount: null,
          blankRemarksEntryIds: Array.from(blankRemarksEntryIdsRef.current),
          cashAccount: cashOnHandAccount,
          generatedRemarksOverrides: generatedRemarksOverridesRef.current,
          inputVatAccountsByTaxCode,
          isCashPayment: true,
          paymentMethod: cashPaymentMethod,
          withholdingTaxAccountsByCode,
        }),
      };
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updatePaymentDetails(nextDetails: Partial<CashVoucherFormValues["paymentDetails"]>) {
    updateField("paymentDetails", {
      ...values.paymentDetails,
      ...nextDetails,
    });
  }

  async function handleCurrencyChange(currencyCode: string) {
    if (isReadonly) {
      return;
    }

    hasEditedCurrencyRef.current = true;
    updateField("currency", currencyCode);
    setErrors((current) => ({ ...current, currency: undefined, exchangeRate: undefined }));

    try {
      const exchangeRate = await transactionCurrency.loadExchangeRate(currencyCode);

      if (exchangeRate != null) {
        const formatted = formatLoadedExchangeRate(exchangeRate);
        updateField("exchangeRate", formatted);
      }
    } catch (caughtError) {
      setErrors((current) => ({ ...current, exchangeRate: "Could not load the exchange rate." }));
      toast.error(getApiErrorMessage(caughtError, "Could not load the exchange rate for the selected currency."));
    }
  }

  function createAutomaticEntriesForPayment(entries: CashVoucherLineEntry[]) {
    return createAutomaticAccountingEntries(entries, {
      bankAccount: null,
      blankRemarksEntryIds: Array.from(blankRemarksEntryIdsRef.current),
      cashAccount: cashOnHandAccount,
      generatedRemarksOverrides: generatedRemarksOverridesRef.current,
      inputVatAccountsByTaxCode,
      isCashPayment: true,
      paymentMethod: cashPaymentMethod,
      withholdingTaxAccountsByCode,
    });
  }

  function mergeCopiedEntries(current: CashVoucherFormValues, copiedEntries: CashVoucherLineEntry[]) {
    const existingEntries = getEditablePaymentVoucherCopyEntries(current.lineEntries, isGeneratedAccountingEntry);
    const entries = [...existingEntries, ...copiedEntries];
    const amount = getCashVoucherCopiedDisburseAmount(entries);

    return {
      amount: amount.toFixed(2),
      lineEntries: createAutomaticEntriesForPayment(entries),
      taxDetails: createTaxDetails(amount, "0%"),
      taxRate: "0%",
    };
  }

  function handlePartyChange(partyCode: string, partyName: string) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const previousPartyCode = current.partyCode;
      const previousPartyName = current.partyName;
      const selectedParty = partyStore.records.find((record) => record.partyCodeNo === partyCode);
      const vatCode = findPartyTaxCode(taxCodes, selectedParty?.defaultPurchaseInputVatTaxSourceKey, PurchaseTaxTypeVat);
      const atcCode = findPartyTaxCode(taxCodes, selectedParty?.defaultPurchaseEwtTaxSourceKey, PurchaseTaxTypeEwt);
      const atcId = findEwtTaxId(taxCodes, atcCode, selectedParty?.defaultPurchaseEwtTaxSourceKey);
      const atcTax = taxCodes.find((tax) => tax.id === atcId);
      const vatPercent = vatCode ? getVatPercentFromRate(getVatRateFromCode(vatCode, taxCodes)) : 0;
      const atcPercent = atcTax ? parsePercentage(atcTax.taxRate) : atcCode ? getEwtPercentFromCode(atcCode, taxCodes) : 0;
      const nextEntries = current.lineEntries.map((entry) => {
        if (isPaymentVoucherSourceLockedEntry(entry) || !shouldSyncCashVoucherEntryParty(entry, previousPartyCode, previousPartyName)) {
          return entry;
        }
        if (isPaymentVoucherCopiedApvEntry(entry)) {
          return {
            ...entry,
            partyCode,
            partyName,
          };
        }
        return {
          ...applyPartyTaxDefaults({ ...entry, partyCode, partyName }, vatCode, atcCode, vatPercent, atcPercent),
          atcId: atcId || undefined,
          vatTypeId: getPartyDefaultVatTaxId(selectedParty, taxCodes),
        };
      });

      return {
        ...current,
        partyCode,
        partyName,
        paymentDetails: {
          ...current.paymentDetails,
          payee: partyName,
        },
        lineEntries: createAutomaticAccountingEntries(nextEntries, {
          bankAccount: null,
          blankRemarksEntryIds: Array.from(blankRemarksEntryIdsRef.current),
          cashAccount: cashOnHandAccount,
          generatedRemarksOverrides: generatedRemarksOverridesRef.current,
          inputVatAccountsByTaxCode,
          isCashPayment: true,
          paymentMethod: cashPaymentMethod,
          withholdingTaxAccountsByCode,
        }),
      };
    });
    setErrors((current) => ({
      ...current,
      partyCode: undefined,
      partyName: undefined,
    }));
  }

  function createBlankEntry(): CashVoucherLineEntry {
    const refId = "";
    const responsibilityCenter = values.costCenter || "";

    return createBlankCashVoucherLineEntry({
      partyCode: values.partyCode,
      partyName: values.partyName,
      refId,
      remarks: values.remarks,
      responsibilityCenter,
      taxDetails: {
        ...createTaxDetails(0, "0%"),
        refId,
        responsibilityCenter,
      },
    });
  }

  function replaceEntriesWithAutomaticRows(nextEntries: CashVoucherLineEntry[]) {
    nextEntries = preservePaymentVoucherSourceEntries(values.lineEntries, nextEntries, isGeneratedAccountingEntry);
    updateField(CashVoucherLineEntriesField, createAutomaticEntriesForPayment(nextEntries.length > 0 ? nextEntries : [createBlankEntry()]));
  }

  function handleAddEntries(count = 1) {
    updateField(CashVoucherLineEntriesField, [...values.lineEntries, ...createCashVoucherEntryRows(count, createBlankEntry)]);
    setErrors((current) => ({
      ...current,
      entryDraft: undefined,
      lineEntries: undefined,
    }));
  }

  function handleRemoveEntry(entryId: string) {
    if (values.lineEntries.some((entry) => entry.id === entryId && isPaymentVoucherSourceLockedEntry(entry))) return;
    blankRemarksEntryIdsRef.current.delete(entryId);
    delete generatedRemarksOverridesRef.current[entryId];
    replaceEntriesWithAutomaticRows(removeCashVoucherEntryRow(values.lineEntries, entryId));
  }

  function handleUpdateEntry(entryId: string, field: keyof CashVoucherLineEntry, value: string | number) {
    handleUpdateEntryFields(entryId, { [field]: value });
  }

  function handleUpdateEntryFields(entryId: string, updates: Partial<CashVoucherLineEntry>) {
    const sourceEntry = values.lineEntries.find((entry) => entry.id === entryId);
    if (sourceEntry && isPaymentVoucherSourceLockedEntry(sourceEntry)) {
      // Copied Cash Advance release/reimbursement and Fund rows: only Amount and Particulars are editable.
      if (!isAmountEditableSourceEntry(sourceEntry)) return;
      updates = {
        debit: updates.debit ?? sourceEntry.debit,
        credit: updates.credit ?? sourceEntry.credit,
        taxDetails: updates.taxDetails ?? sourceEntry.taxDetails,
        ...(updates.particulars !== undefined ? { particulars: updates.particulars } : {}),
        ...(updates.remarks !== undefined ? { remarks: updates.remarks } : {}),
      };
    }
    const isEditableExpenseEntry = sourceEntry !== undefined && !isGeneratedAccountingEntry(sourceEntry);
    if (sourceEntry && isGeneratedAccountingEntry(sourceEntry) && updates.atcCode !== undefined && sourceEntry.id.startsWith("auto-ewt-")) {
      const sourceExpenseEntryId = sourceEntry.id.slice("auto-ewt-".length);
      const sourceExpenseEntry = values.lineEntries.find((entry) => entry.id === sourceExpenseEntryId && !isGeneratedAccountingEntry(entry));
      if (sourceExpenseEntry) {
        handleUpdateEntryFields(sourceExpenseEntry.id, { atcCode: updates.atcCode, atcId: updates.atcId });
        return;
      }
    }

    const resolvedUpdates = { ...updates };
    if (sourceEntry && updates.atcCode !== undefined) {
      const atcCode = String(updates.atcCode ?? "");
      const selectedTax = taxCodes.find((tax) => tax.id === String(updates.atcId ?? ""));
      resolvedUpdates.atcId = updates.atcId;
      resolvedUpdates.taxDetails = syncTaxDetailsAmount(
        {
          ...(updates.taxDetails ?? sourceEntry.taxDetails),
          atcCode,
          atcPercent: selectedTax ? parsePercentage(selectedTax.taxRate) : getEwtPercentFromCode(atcCode, taxCodes),
        },
        sourceEntry.taxDetails.grossAmount,
        updates.taxRate ?? sourceEntry.taxRate,
      );
    }
    const hasRemarksUpdate =
      Object.prototype.hasOwnProperty.call(updates, "particulars") || Object.prototype.hasOwnProperty.call(updates, "remarks");
    const updatedRemarksValue = updates.particulars !== undefined ? updates.particulars : updates.remarks;

    if (isEditableExpenseEntry && hasRemarksUpdate) {
      if (String(updatedRemarksValue ?? "") === "") {
        blankRemarksEntryIdsRef.current.add(entryId);
      } else {
        blankRemarksEntryIdsRef.current.delete(entryId);
      }
    }

    if (sourceEntry && isGeneratedAccountingEntry(sourceEntry) && hasRemarksUpdate) {
      generatedRemarksOverridesRef.current[entryId] = String(updatedRemarksValue ?? "");
    }

    const nextEntries = values.lineEntries.map((entry) => {
      if (entry.id !== entryId) {
        return entry;
      }

      const nextEntry = normalizeCashVoucherLineEntryFields({
        ...entry,
        ...resolvedUpdates,
      });

      if (Number(nextEntry.debit || 0) > 0) {
        nextEntry.credit = 0;
      }

      if (Number(nextEntry.credit || 0) > 0) {
        nextEntry.debit = 0;
      }

      return hasRemarksUpdate ? nextEntry : syncCashVoucherLineEntryTaxDetails(nextEntry);
    });

    if (isEditableExpenseEntry) {
      handleReplaceLineEntries(createAutomaticEntriesForPayment(nextEntries));
    } else {
      updateField(CashVoucherLineEntriesField, nextEntries);
    }
    setErrors((current) => ({
      ...current,
      entryDraft: undefined,
      lineEntries: undefined,
    }));
  }

  function handleInsertEntry(entryId: string, position: "above" | "below") {
    updateField(CashVoucherLineEntriesField, insertCashVoucherEntryRow(values.lineEntries, entryId, position, createBlankEntry));
    setErrors((current) => ({ ...current, lineEntries: undefined }));
  }

  function handleDuplicateEntry(entryId: string) {
    if (values.lineEntries.some((entry) => entry.id === entryId && isPaymentVoucherSourceLockedEntry(entry))) return;
    updateField(
      CashVoucherLineEntriesField,
      duplicateCashVoucherEntryRow(values.lineEntries, entryId, () => `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    );
    setErrors((current) => ({ ...current, lineEntries: undefined }));
  }

  function handleMoveEntry(fromEntryId: string, toEntryId: string) {
    updateField(CashVoucherLineEntriesField, moveCashVoucherEntryRow(values.lineEntries, fromEntryId, toEntryId));
    setErrors((current) => ({ ...current, lineEntries: undefined }));
  }

  function handleClearEntries(action: ModuleDataEntryClearAction) {
    replaceEntriesWithAutomaticRows(clearCashVoucherEntryRows(values.lineEntries, action));
    setErrors((current) => ({ ...current, lineEntries: undefined }));
  }

  function handleReplaceLineEntries(nextEntries: CashVoucherLineEntry[]) {
    if (values.lineEntries.some((entry) => !isGeneratedAccountingEntry(entry) && isPaymentVoucherSourceLockedEntry(entry))) {
      nextEntries = createAutomaticEntriesForPayment(preservePaymentVoucherSourceEntries(values.lineEntries, nextEntries, isGeneratedAccountingEntry));
    }
    const amount = nextEntries
      .filter((entry) => !isGeneratedAccountingEntry(entry))
      .reduce((sum, entry) => sum + Number(entry.taxDetails.grossAmount || 0), 0);

    updateField(CashVoucherLineEntriesField, nextEntries);
    updateField("amount", hasNonZeroAccountingAmount(amount) ? amount.toFixed(2) : "");
    updateField("taxDetails", syncTaxDetailsAmount(values.taxDetails, amount, values.taxRate));
  }

  function requestCashVoucherSubmit(status: CashVoucherStatus, showConfirmation = true) {
    if (isReadonly || isSubmittingRef.current) return;
    if (mode === CashVoucherFormModes.Edit && !isDirty && status === currentStatus) {
      toast.error("No changes to save.");
      return;
    }
    const releaseSubmitLock = acquireModuleActionLock(
      `cash-disbursements:cash-voucher:submit:${mode}:${params.recordId ?? values.transactionId}`,
    );
    if (!releaseSubmitLock) return;
    submitLockReleaseRef.current = releaseSubmitLock;

    const valuesForSubmit = {
      ...values,
      amount: getCashVoucherCopiedDisburseAmount(values.lineEntries).toFixed(2),
      status,
      transactionId: values.transactionId.trim(),
    };
    const shouldValidate = status !== CashVoucherStatuses.Draft;
    const detailsErrors = shouldValidate ? validateCashVoucherDetails(valuesForSubmit) : {};
    const entryErrors = shouldValidate ? validateCashVoucherEntries(valuesForSubmit) : {};
    const nextErrors = { ...detailsErrors, ...entryErrors };

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please Fill Up the Required Fields!");
      submitLockReleaseRef.current = null;
      releaseSubmitLock();
      return;
    }

    setErrors({});
    if (showConfirmation) setPendingSubmitValues(valuesForSubmit);
    return valuesForSubmit;
  }

  async function confirmCashVoucherSubmit(valuesToSubmit: CashVoucherFormValues | null = pendingSubmitValues, navigateAfterSave = true): Promise<CashVoucherRecord | undefined> {
    if (!valuesToSubmit || isSubmittingRef.current) {
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      let savedVoucher: CashVoucherRecord | undefined;
      if (mode === CashVoucherFormModes.Edit && recordId) {
        savedVoucher = await cashAdvanceReleaseGuard.run((cashAdvanceReleaseConfirmation) => updateCashVoucherApi(recordId, {
          cashAdvanceReleaseConfirmation,
          branchUnitId: activeBranchId ?? undefined,
          voucherDate: valuesToSubmit.voucherDate,
          paymentDueDate: valuesToSubmit.paymentDueDate,
          partyCode: valuesToSubmit.partyCode,
          partyName: valuesToSubmit.partyName,
          cashAdvanceReimbursementId: valuesToSubmit.cashAdvanceReimbursementId,
          fundId: valuesToSubmit.fundId,
          fundSourcePurpose: valuesToSubmit.fundSourcePurpose,
          voucherReferenceNo: valuesToSubmit.voucherReferenceNo,
          invoiceReferenceNo: valuesToSubmit.invoiceReferenceNo,
          costCenter: valuesToSubmit.projectCode || valuesToSubmit.costCenter,
          projectCode: valuesToSubmit.projectCode || valuesToSubmit.costCenter,
          projectName: valuesToSubmit.projectName,
          preparedBy: valuesToSubmit.preparedBy,
          currency: valuesToSubmit.currency,
          exchangeRate: valuesToSubmit.exchangeRate,
          amount: valuesToSubmit.amount,
          remarks: valuesToSubmit.remarks,
          status: valuesToSubmit.status,
          details: valuesToSubmit.lineEntries,
        }, taxCodes));
        if (savedVoucher) toast.success("Cash Voucher updated successfully.");
      } else {
        savedVoucher = await cashAdvanceReleaseGuard.run((cashAdvanceReleaseConfirmation) => createCashVoucherApi({
          cashAdvanceReleaseConfirmation,
          branchUnitId: activeBranchId ?? undefined,
          voucherNo: valuesToSubmit.voucherNo,
          voucherDate: valuesToSubmit.voucherDate,
          partyCode: valuesToSubmit.partyCode,
          partyName: valuesToSubmit.partyName,
          cashAdvanceReimbursementId: valuesToSubmit.cashAdvanceReimbursementId,
          fundId: valuesToSubmit.fundId,
          fundSourcePurpose: valuesToSubmit.fundSourcePurpose,
          voucherReferenceNo: valuesToSubmit.voucherReferenceNo,
          invoiceReferenceNo: valuesToSubmit.invoiceReferenceNo,
          costCenter: valuesToSubmit.projectCode || valuesToSubmit.costCenter,
          projectCode: valuesToSubmit.projectCode || valuesToSubmit.costCenter,
          projectName: valuesToSubmit.projectName,
          preparedBy: valuesToSubmit.preparedBy,
          currency: valuesToSubmit.currency,
          exchangeRate: valuesToSubmit.exchangeRate,
          amount: valuesToSubmit.amount,
          remarks: valuesToSubmit.remarks,
          status: valuesToSubmit.status,
          details: valuesToSubmit.lineEntries,
        }, taxCodes));
        if (savedVoucher) toast.success("Cash Voucher created successfully.");
      }
      // The user cancelled the installment-release confirmation: nothing was saved.
      if (!savedVoucher) {
        cancelCashVoucherSubmit();
        return undefined;
      }
      // The saving user who is the current approver records that approval now.
      savedVoucher = await recordOwnApprovalAfterSave(savedVoucher, "CV", fetchCashVoucherById, activeBranchId, totalDebit);

      void queryClient.invalidateQueries({ queryKey: CashVoucherQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
      draft.suspend();
      setPendingSubmitValues(null);
      submitLockReleaseRef.current?.();
      submitLockReleaseRef.current = null;
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      if (navigateAfterSave) router.push(CashVoucherLink);
      return savedVoucher;
    } catch (error) {
      toast.error(error instanceof Error && error.message.startsWith("VAT code ") ? error.message : getApiErrorMessage(error, "Could not save the Cash Voucher. Please try again."));
      setPendingSubmitValues(null);
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      submitLockReleaseRef.current?.();
      submitLockReleaseRef.current = null;
    }
  }

  async function saveForWorkflow(): Promise<CashVoucherRecord | undefined> {
    if (isReadonly) return existingVoucher;
    if (isSubmittingRef.current) return undefined;
    if (existingVoucher?.status === CashVoucherStatuses.Posted && !isDirty) return existingVoucher;
    const valuesForSubmit = requestCashVoucherSubmit(hasApprovalSetup ? CashVoucherStatuses.ForApproval : CashVoucherStatuses.Posted, false);
    return valuesForSubmit ? confirmCashVoucherSubmit(valuesForSubmit, false) : undefined;
  }

  function cancelCashVoucherSubmit() {
    setPendingSubmitValues(null);
    isSubmittingRef.current = false;
    setIsSubmitting(false);
    submitLockReleaseRef.current?.();
    submitLockReleaseRef.current = null;
  }

  function handleSubmit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    requestCashVoucherSubmit(hasApprovalSetup ? CashVoucherStatuses.ForApproval : CashVoucherStatuses.Posted);
  }

  async function handleUpdateStatus(status: CashVoucherStatus, reason?: string) {
    if (!canUpdateCashVoucherStatus(currentStatus, status)) {
      return;
    }
    const actionRecordId = recordId || values.transactionId;
    if (!actionRecordId) return;
    const releaseActionLock = acquireModuleActionLock(`cash-disbursements:cash-voucher:status:${actionRecordId}:${status}`);
    if (!releaseActionLock) return;

    try {
      const updatedVoucher = await updateCashVoucherStatusApi(actionRecordId, status, reason);
      const finalStatus = updatedVoucher?.status ?? status;
      setValues((currentValues) => ({ ...currentValues, status: finalStatus }));
      void queryClient.invalidateQueries({ queryKey: CashVoucherQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashVoucherQueryKeys.record(actionRecordId, activeCompanyId, activeBranchId) });
      toast.success(`Cash Voucher status updated to ${finalStatus}.`);
      releaseActionLock();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Could not update the Cash Voucher status. Please try again."));
      releaseActionLock();
    }
  }

  function handleCopyFrom(recordIds: string[]) {
    if (isReadonly || recordIds.length === 0) {
      return;
    }
    // Copied source data is never kept as a draft.
    if (mode === CashVoucherFormModes.Add) draft.suspend();

    const fundSelection = findFundPaymentCandidate(fundPaymentCandidates, recordIds);
    if (fundSelection.isFundSelection) {
      if (recordIds.length !== 1 || fundSelection.selected.length !== 1) { toast.error("Select only one fund."); return; }
      copyFromFund(fundSelection.selected[0]);
      return;
    }

    const selectedReimbursements = findPaymentVoucherCopyCandidates(reimbursementCandidates, PaymentVoucherCopyPrefixes.CashAdvanceReimbursement, recordIds);
    if (selectedReimbursements.length > 0) {
      if (recordIds.length !== 1) { toast.error("Select only one Cash Advance reimbursement."); return; }
      copyFromCashAdvanceReimbursement(selectedReimbursements);
      return;
    }

    const selectedRequests = findPaymentVoucherCopyCandidates(rfpCopyFromCandidates, PaymentVoucherCopyPrefixes.RequestForPayment, recordIds);
    if (selectedRequests.length > 0) {
      if (recordIds.length !== 1) {
        toast.error("Select only one Request for Payment.");
        return;
      }
      copyFromRequestForPayment(selectedRequests[0]);
      return;
    }

    const selectedPcrs = findPaymentVoucherCopyCandidates(
      pcrCopyFromCandidates,
      PaymentVoucherCopyPrefixes.PettyCashReplenishment,
      recordIds,
    );
    if (selectedPcrs.length > 0) {
      copyFromPettyCashReplenishment(selectedPcrs);
      return;
    }

    const selectedRfrs = findPaymentVoucherCopyCandidates(
      rfrCopyFromCandidates,
      PaymentVoucherCopyPrefixes.RevolvingFundReplenishment,
      recordIds,
    );
    if (selectedRfrs.length > 0) {
      copyFromRevolvingFundReplenishment(selectedRfrs);
      return;
    }

    const selectedAts = findPaymentVoucherCopyCandidates(atsCopyFromCandidates, PaymentVoucherCopyPrefixes.AdvancesToSuppliers, recordIds);
    if (selectedAts.length > 0) {
      copyFromAdvancesToSuppliers(selectedAts);
      return;
    }

    const selectedEmployeeAdvances = findCashAdvanceCopyCandidates(cashAdvanceCopyFromCandidates, recordIds);
    if (selectedEmployeeAdvances.length > 0) {
      copyFromEmployeeAdvances(selectedEmployeeAdvances);
      return;
    }

    const selectedJournalVouchers = journalVoucherCopyFromCandidates.filter((record) => recordIds.includes(record.id));
    if (selectedJournalVouchers.length > 0) {
      copyFromJournalVouchers(selectedJournalVouchers);
      return;
    }

    const selectedApvs = findPaymentVoucherCopyCandidates(
      apvCopyFromCandidates,
      PaymentVoucherCopyPrefixes.AccountsPayableVoucher,
      recordIds,
    );
    if (selectedApvs.length === 0) {
      toast.error("No valid Accounts Payable Voucher records selected.");
      return;
    }

    const selectionError = validatePaymentVoucherCopySelection({
      copiedReferences: copiedApvReferences,
      duplicateMessage: "The selected Accounts Payable Voucher has already been added.",
      sourceKey: "accountsPayableVoucherId",
      mixedCurrencyMessage: (currency) => `All selected Accounts Payable Vouchers must have the same Currency ("${currency}").`,
      mixedPartyMessage: (partyName) => `All selected Accounts Payable Vouchers must belong to the same Party ("${partyName}").`,
      prefix: PaymentVoucherCopyPrefixes.AccountsPayableVoucher,
      records: selectedApvs,
    });
    if (selectionError) {
      toast.error(selectionError);
      return;
    }

    const firstApv = selectedApvs[0];
    const apvNos = selectedApvs.map((a) => a.transactionNo);
    const apvReferences = apvNos.map((transactionNo) => `APV:${transactionNo}`);
    const purchaseRequestReferences = selectedApvs
      .map((apv) => apv.referenceNo?.trim())
      .filter((referenceNo): referenceNo is string => Boolean(referenceNo && /^PR/i.test(referenceNo)))
      .map((referenceNo) => `PR:${referenceNo}`);

    const copiedEntries: CashVoucherLineEntry[] = selectedApvs.map((apv: AccountsPayableVoucherCopyFromCandidate) => {
      const payableAmount = Number(apv.availableAmount) || 0;
      const refId = `APV:${apv.transactionNo}`;
      const responsibilityCenter = apv.projectCode || apv.projectName || "";
      const particulars = apv.remarks || "";

      return createBlankCashVoucherLineEntry({
        source: { accountsPayableVoucherId: apv.id },
        accountCode: apv.creditAccountCode,
        accountName: apv.creditAccountTitle,
        credit: 0,
        debit: payableAmount,
        atcCode: "",
        particulars,
        partyCode: apv.partyCode,
        partyName: apv.partyName,
        refId,
        remarks: particulars,
        responsibilityCenter,
        status: BalancedEntryStatus,
        taxDetails: {
          ...createTaxDetails(payableAmount, "0%"),
          amount: payableAmount,
          atcAmount: 0,
          atcCode: "",
          atcPercent: 0,
          grossAmount: payableAmount,
          netAmount: payableAmount,
          refId,
          responsibilityCenter,
          vatAmount: 0,
          vatCode: "",
          vatPercent: 0,
          vatType: "",
        },
        taxRate: "0%",
        vatType: "",
      });
    });

    const nextRemarks =
      values.remarks ||
      selectedApvs
        .map((a) => a.remarks)
        .filter(Boolean)
        .join("; ");

    setValues((current) => {
      const nextPartyCode = current.partyCode || firstApv.partyCode || "";
      const nextPartyName = current.partyName || firstApv.partyName || "";
      const nextProjectCode = current.projectCode || firstApv.projectCode || "";
      const nextProjectName = current.projectName || firstApv.projectName || "";
      const nextCurrency = firstApv.currency || current.currency || "PHP";
      const nextExchangeRate = String(firstApv.exchangeRate || current.exchangeRate || "1.00");
      const nextVoucherRefNo = mergeUniqueTextValues(current.voucherReferenceNo, [...apvReferences, ...purchaseRequestReferences]);

      return {
        ...current,
        ...mergeCopiedEntries(current, copiedEntries),
        costCenter: nextProjectCode || current.costCenter,
        currency: nextCurrency,
        exchangeRate: nextExchangeRate,
        partyCode: nextPartyCode,
        partyName: nextPartyName,
        projectCode: nextProjectCode,
        projectName: nextProjectName,
        sourceModule: "ACCOUNTS_PAYABLE_VOUCHER",
        remarks: nextRemarks,
        voucherReferenceNo: nextVoucherRefNo,
      };
    });

    setErrors((current) => ({
      ...current,
      amount: undefined,
      lineEntries: undefined,
      partyCode: undefined,
      partyName: undefined,
      voucherReferenceNo: undefined,
    }));

    toast.success(`Copied ${selectedApvs.length} Accounts Payable Voucher${selectedApvs.length > 1 ? "s" : ""}.`);
  }

  useEffect(() => {
    if (mode !== CashVoucherFormModes.Add || !sourceApvId || autoCopiedApvIdRef.current === sourceApvId) return;
    const sourceRecord = copyFromRecords.find(
      (record) => record.source === "Accounts Payable Voucher" && record.id.endsWith(`:${sourceApvId}`),
    );
    if (!sourceRecord || sourceRecord.disabled) return;
    autoCopiedApvIdRef.current = sourceApvId;
    handleCopyFrom([sourceRecord.id]);
  }, [copyFromRecords, handleCopyFrom, mode, sourceApvId]);

  useEffect(() => {
    if (mode !== CashVoucherFormModes.Add || !sourceCaNo || isReimbursementFlow || autoCopiedCaNoRef.current === sourceCaNo || !workflowCashAdvanceCandidatesQuery.isSuccess) return;
    autoCopiedCaNoRef.current = sourceCaNo;
    const sources = cashAdvanceCopyFromCandidates.filter((candidate) => candidate.transactionNo.toLowerCase() === sourceCaNo.toLowerCase());
    if (!sources.length) {
      toast.error("This Cash Advance is no longer available for payment.");
      return;
    }
    handleCopyFrom([`${PaymentVoucherCopyPrefixes.CashAdvance}:${sources[0].transactionNo}`]);
  }, [mode, sourceCaNo, isReimbursementFlow, workflowCashAdvanceCandidatesQuery.isSuccess, cashAdvanceCopyFromCandidates, handleCopyFrom]);

  useEffect(() => {
    const sourceKey = `${sourceCaNo}:${sourceJvId}`;
    if (mode !== CashVoucherFormModes.Add || !sourceCaNo || !isReimbursementFlow || autoCopiedCaNoRef.current === sourceKey ||
      !reimbursementCandidatesQuery.isSuccess || !reimbursementCandidatesQuery.isFetchedAfterMount || reimbursementCandidatesQuery.isFetching) return;
    autoCopiedCaNoRef.current = sourceKey;
    const source = reimbursementCandidates.find((candidate) => candidate.transactionNo.toLowerCase() === sourceCaNo.toLowerCase());
    if (!source) { toast.error("No reimbursement is currently available for this Cash Advance."); return; }
    handleCopyFrom([`${PaymentVoucherCopyPrefixes.CashAdvanceReimbursement}:${source.id}`]);
  }, [mode, sourceCaNo, sourceJvId, isReimbursementFlow, reimbursementCandidatesQuery.isSuccess,
    reimbursementCandidatesQuery.isFetchedAfterMount, reimbursementCandidatesQuery.isFetching, reimbursementCandidates, handleCopyFrom]);

  useEffect(() => {
    if (mode !== CashVoucherFormModes.Add || !sourceFundId || isFundPaymentCandidatesLoading || autoCopiedFundIdRef.current === sourceFundId) return;
    autoCopiedFundIdRef.current = sourceFundId;
    if (!fundPaymentCandidates.some((fund) => fund.id === sourceFundId)) {
      toast.error("This fund can no longer be funded through a Cash Voucher.");
      return;
    }
    handleCopyFrom([`${FundPaymentCopyPrefix}:${sourceFundId}`]);
  }, [mode, sourceFundId, isFundPaymentCandidatesLoading, fundPaymentCandidates, handleCopyFrom]);

  useEffect(() => {
    if (mode !== CashVoucherFormModes.Add || !(sourcePcrId || sourcePcrNo) || !pettyCashReplenishmentCopyFromCandidatesQuery.isSuccess) return;
    const source = pcrCopyFromCandidates.find((candidate) => sourcePcrId ? candidate.id === sourcePcrId : candidate.transactionNo.toLowerCase() === sourcePcrNo.toLowerCase());
    const sourceKey = sourcePcrId || sourcePcrNo;
    if (autoCopiedPcrIdRef.current === sourceKey) return;
    autoCopiedPcrIdRef.current = sourceKey;
    if (!source) {
      toast.error("This Petty Cash Replenishment is no longer available for payment.");
      return;
    }
    handleCopyFrom([`${PaymentVoucherCopyPrefixes.PettyCashReplenishment}:${source.id}`]);
  }, [mode, sourcePcrId, sourcePcrNo, pettyCashReplenishmentCopyFromCandidatesQuery.isSuccess, pcrCopyFromCandidates, handleCopyFrom]);

  useEffect(() => {
    if (mode !== CashVoucherFormModes.Add || !sourceRfrNo || !revolvingFundReplenishmentCopyFromCandidatesQuery.isSuccess) return;
    const source = rfrCopyFromCandidates.find((candidate) => (!sourceRfrId || candidate.id === sourceRfrId) && candidate.transactionNo.toLowerCase() === sourceRfrNo.toLowerCase());
    const sourceKey = sourceRfrId || sourceRfrNo;
    if (autoCopiedRfrIdRef.current === sourceKey) return;
    autoCopiedRfrIdRef.current = sourceKey;
    if (!source) {
      toast.error("This Revolving Fund Replenishment is no longer available for payment.");
      return;
    }
    handleCopyFrom([`${PaymentVoucherCopyPrefixes.RevolvingFundReplenishment}:${source.id}`]);
  }, [mode, sourceRfrId, sourceRfrNo, revolvingFundReplenishmentCopyFromCandidatesQuery.isSuccess, rfrCopyFromCandidates, handleCopyFrom]);

  function copyFromJournalVouchers(selectedRecords: JournalVoucherCopyFromCandidate[]) {
    if (selectedRecords.some((record) => copiedApvReferences.has(`journalEntryDetailId:${record.journalEntryDetailId}`))) {
      toast.error("The selected Journal Voucher has already been added.");
      return;
    }
    const selectionError = validatePaymentVoucherCopySelection({
      copiedReferences: copiedApvReferences,
      duplicateMessage: "The selected Journal Voucher has already been added.",
      mixedCurrencyMessage: (currency) => `All selected Journal Vouchers must have the same Currency ("${currency}").`,
      mixedPartyMessage: (partyName) => `All selected Journal Vouchers must belong to the same Party ("${partyName}").`,
      prefix: PaymentVoucherCopyPrefixes.JournalVoucher,
      records: selectedRecords,
    });
    if (selectionError) {
      toast.error(selectionError);
      return;
    }

    const firstRecord = selectedRecords[0];
    const copiedEntries = selectedRecords.map((record) =>
      createBlankCashVoucherLineEntry({
        source: { journalEntryDetailId: record.journalEntryDetailId },
        accountCode: record.accountCode,
        accountName: record.accountTitle,
        credit: 0,
        debit: record.availableAmount,
        particulars: record.particulars || `Payment for ${record.id}`,
        partyCode: record.partyCode ?? "",
        partyName: record.partyName ?? "",
        refId: record.id,
        responsibilityCenter: record.responsibilityCenter ?? "",
        status: BalancedEntryStatus,
        taxDetails: {
          ...createTaxDetails(record.availableAmount, "0%"),
          amount: record.availableAmount,
          grossAmount: record.availableAmount,
          netAmount: record.availableAmount,
          refId: record.id,
          responsibilityCenter: record.responsibilityCenter ?? "",
        },
        taxRate: "0%",
      }),
    );

    setValues((current) => {
      return {
        ...current,
        ...mergeCopiedEntries(current, copiedEntries),
        currency: firstRecord.currency || current.currency,
        exchangeRate: String(firstRecord.exchangeRate || current.exchangeRate || "1.00"),
        partyCode: firstRecord.partyCode || current.partyCode,
        partyName: firstRecord.partyName || current.partyName,
        sourceModule: "JOURNAL_VOUCHER",
        remarks: firstRecord.particulars || current.remarks,
        voucherReferenceNo: mergeUniqueTextValues(
          current.voucherReferenceNo,
          selectedRecords.map((record) => record.id),
        ),
      };
    });
    setErrors((current) => ({ ...current, amount: undefined, lineEntries: undefined, partyCode: undefined, partyName: undefined }));
    toast.success(`Copied ${selectedRecords.length} Journal Voucher line${selectedRecords.length > 1 ? "s" : ""}.`);
  }

  /** Pays what is left of an approved Request for Payment; each line keeps its RFP line reference. */
  function copyFromRequestForPayment(request: RequestForPaymentVoucherCandidate) {
    if (request.details.some((line) => copiedApvReferences.has(`requestForPaymentDetailId:${line.id}`))) {
      toast.error("The selected Request for Payment has already been added.");
      return;
    }
    const copiedEntries: CashVoucherLineEntry[] = getRequestForPaymentVoucherCopyLines(request).map((line) =>
      createBlankCashVoucherLineEntry({
        source: { requestForPaymentDetailId: line.requestForPaymentDetailId },
        accountCode: line.accountCode,
        accountName: line.accountName,
        disbursementType: line.disbursementType,
        credit: 0,
        debit: line.disburseAmount,
        atcCode: line.atcCode,
        atcId: line.atcId,
        particulars: line.particulars,
        partyCode: line.partyCode,
        partyName: line.partyName,
        refId: line.refId,
        remarks: line.particulars,
        responsibilityCenter: line.responsibilityCenter,
        status: BalancedEntryStatus,
        taxDetails: {
          ...createTaxDetails(line.grossAmount, `${line.vatPercent}%`),
          amount: line.disburseAmount,
          grossAmount: line.grossAmount,
          netAmount: line.netAmount,
          vatCode: line.vatType,
          vatType: line.vatType,
          vatPercent: line.vatPercent,
          vatAmount: line.vatAmount,
          atcCode: line.atcCode,
          atcTreatment: line.atcTreatment,
          atcPercent: line.atcPercent,
          atcAmount: line.atcAmount,
          refId: line.refId,
          responsibilityCenter: line.responsibilityCenter,
        },
        taxRate: `${line.vatPercent}%`,
        vatType: line.vatType,
        vatTypeId: line.vatTypeId,
      }),
    );
    if (copiedEntries.length === 0) {
      toast.error(`Request for Payment ${request.transactionNo} has nothing left to pay.`);
      return;
    }
    if (isOtherRequestForPaymentPayee(values, request)) {
      toast.error(`Request for Payment ${request.transactionNo} belongs to another payee ("${request.partyName}"). Pay it in a separate voucher.`);
      return;
    }

    setValues((current) => ({
      ...current,
      ...mergeCopiedEntries(current, copiedEntries),
      currency: request.currency || current.currency || "PHP",
      exchangeRate: String(request.exchangeRate || current.exchangeRate || "1.00"),
      // The request's values win over Add defaults; the user may still change them after the copy.
      partyCode: request.partyCode || current.partyCode || "",
      partyName: request.partyName || current.partyName || "",
      projectCode: request.projectCode || current.projectCode || "",
      projectName: request.projectName || current.projectName || "",
      costCenter: request.projectCode || current.projectCode || current.costCenter,
      sourceModule: "REQUEST_FOR_PAYMENT",
      remarks: request.remarks || current.remarks || `Payment for ${request.transactionNo}`,
      voucherReferenceNo: mergeUniqueTextValues(current.voucherReferenceNo, [getRequestForPaymentVoucherReference(request)]),
    }));
    setErrors((current) => ({ ...current, amount: undefined, lineEntries: undefined, partyCode: undefined, partyName: undefined, voucherReferenceNo: undefined }));
    toast.success(`Copied Request for Payment ${request.transactionNo}.`);
  }

  useEffect(() => {
    // Wait for the refetch: cached candidates may still show an RFP balance another voucher has taken.
    if (
      mode !== CashVoucherFormModes.Add ||
      !sourceRfpId ||
      !requestForPaymentCandidatesQuery.isSuccess ||
      requestForPaymentCandidatesQuery.isFetching ||
      autoCopiedRfpIdRef.current === sourceRfpId
    )
      return;
    autoCopiedRfpIdRef.current = sourceRfpId;
    const source = rfpCopyFromCandidates.find((candidate) => candidate.id === sourceRfpId);
    if (!source) {
      toast.error("This Request for Payment is not available for a Cash Voucher. It may be paid already, not approved, or paid by another voucher type.");
      return;
    }
    handleCopyFrom([`${PaymentVoucherCopyPrefixes.RequestForPayment}:${source.id}`]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- copy once per hand-off
  }, [mode, sourceRfpId, requestForPaymentCandidatesQuery.isSuccess, requestForPaymentCandidatesQuery.isFetching, rfpCopyFromCandidates]);

  function copyFromPettyCashReplenishment(selectedPcrs: PettyCashReplenishmentCopyFromCandidate[]) {
    const selectionError = validatePaymentVoucherCopySelection({
      copiedReferences: copiedApvReferences,
      duplicateMessage: "The selected Petty Cash Replenishment has already been added.",
      sourceKey: "pettyCashReplenishmentId",
      mixedCurrencyMessage: (currency) => `All selected Petty Cash Replenishments must have the same Currency ("${currency}").`,
      mixedPartyMessage: (partyName) => `All selected Petty Cash Replenishments must belong to the same Party ("${partyName}").`,
      prefix: PaymentVoucherCopyPrefixes.PettyCashReplenishment,
      records: selectedPcrs,
    });
    if (selectionError) {
      toast.error(selectionError);
      return;
    }

    const firstPcr = selectedPcrs[0];
    const pcrNos = selectedPcrs.map((pcr) => pcr.transactionNo);
    const pcrReferences = pcrNos.map((transactionNo) => `PCR:${transactionNo}`);
    const copiedEntries: CashVoucherLineEntry[] = selectedPcrs.flatMap((pcr) => {
      const refId = `PCR:${pcr.transactionNo}`;
      const sourceDetails = pcr.details && pcr.details.length > 0 ? pcr.details : [];
      const ratio = getPaymentVoucherCopyRatio(pcr);

      if (sourceDetails.length === 0) {
        const disburseAmount = roundHydratedCashVoucherAmount(Number(pcr.availableAmount) || 0);
        const particulars = pcr.remarks || `Payment for PCR ${pcr.transactionNo}`;
        return [
          createBlankCashVoucherLineEntry({
        source: { pettyCashReplenishmentId: pcr.id },
            accountCode: pcr.fundAccountCode ?? "",
            accountName: pcr.fundAccountTitle ?? "",
            credit: 0,
            debit: disburseAmount,
            particulars,
            partyCode: pcr.partyCode,
            partyName: pcr.partyName,
            refId,
            remarks: pcr.remarks || particulars,
            responsibilityCenter: "",
            status: BalancedEntryStatus,
            taxDetails: { ...createTaxDetails(disburseAmount, "0%"), amount: disburseAmount, refId },
            taxRate: "0%",
            vatType: "",
          }),
        ];
      }

      return sourceDetails.flatMap((detail) => {
        const disburseAmount = scalePaymentVoucherCopyAmount(detail.netPayableAmount, ratio, roundHydratedCashVoucherAmount);
        if (disburseAmount <= 0) return [];
        const grossAmount = scalePaymentVoucherCopyAmount(detail.amount, ratio, roundHydratedCashVoucherAmount);
        const storedVatPercent = Number(detail.vatPercent || 0);
        const storedEwtPercent = Number(detail.atcRate || 0);
        const vatPercent = storedVatPercent || (detail.vatType ? getVatPercentFromRate(getVatRateFromCode(detail.vatType, taxCodes)) : 0);
        const copiedAtcTax = taxCodes.find((tax) => tax.id === String(detail.atcId ?? ""));
        const atcPercent = storedEwtPercent || (copiedAtcTax ? parsePercentage(copiedAtcTax.taxRate) : detail.atcCode ? getEwtPercentFromCode(detail.atcCode, taxCodes) : 0);
        const vatAmount = scalePaymentVoucherCopyAmount(detail.vatAmount, ratio, roundHydratedCashVoucherAmount);
        const atcAmount = scalePaymentVoucherCopyAmount(detail.atcAmount, ratio, roundHydratedCashVoucherAmount);
        const responsibilityCenter = detail.responsibilityCenter || pcr.projectCode || pcr.projectName || "";
        const particulars = detail.particulars || "";
        const disbursementAccount = getHistoricalReplenishmentAccount(detail) ?? findReplenishmentDetailDisbursementAccount(defaultAccounts, detail.disbursementType);

        return createBlankCashVoucherLineEntry({
        source: { pettyCashReplenishmentId: pcr.id },
          accountCode: disbursementAccount.accountCode,
          accountName: disbursementAccount.accountName,
          disbursementType: detail.disbursementType || "",
          credit: 0,
          debit: disburseAmount,
          atcCode: detail.atcCode || "",
          atcId: detail.atcId == null ? undefined : String(detail.atcId),
          particulars,
          partyCode: detail.supplierCode || pcr.partyCode,
          partyName: detail.supplierName || pcr.partyName,
          refId,
          remarks: detail.particulars || "",
          responsibilityCenter,
          status: BalancedEntryStatus,
          taxDetails: {
            ...createTaxDetails(grossAmount, `${vatPercent}%`),
            amount: disburseAmount,
            grossAmount,
            netAmount: scalePaymentVoucherCopyAmount(detail.netOfVatAmount, ratio, roundHydratedCashVoucherAmount),
            vatCode: detail.vatType || "",
            vatType: detail.vatType || "",
            vatPercent,
            vatAmount,
            atcCode: detail.atcCode || "",
            atcTreatment: detail.atcTreatment ?? (detail.atcCode ? "Inclusive" : "None"),
            atcPercent,
            atcAmount,
            refId,
            responsibilityCenter,
          },
          taxRate: `${vatPercent}%`,
          vatType: detail.vatType || "",
          vatTypeId: detail.vatTypeId == null ? undefined : String(detail.vatTypeId),
        });
      });
    });

    setValues((current) => {
      return {
        ...current,
        ...mergeCopiedEntries(current, copiedEntries),
        costCenter: current.projectCode || firstPcr.projectCode || firstPcr.projectName || current.costCenter,
        currency: firstPcr.currency || current.currency || "PHP",
        exchangeRate: String(firstPcr.exchangeRate || current.exchangeRate || "1.00"),
        partyCode: current.partyCode || firstPcr.partyCode || "",
        partyName: current.partyName || firstPcr.partyName || "",
        projectCode: current.projectCode || firstPcr.projectCode || "",
        projectName: current.projectName || firstPcr.projectName || "",
        sourceModule: "PETTY_CASH_REPLENISHMENT",
        remarks:
          current.remarks ||
          selectedPcrs
            .map((pcr) => pcr.remarks)
            .filter(Boolean)
            .join("; ") ||
          `Payment for PCR ${pcrNos.join(", ")}`,
        voucherReferenceNo: mergeUniqueTextValues(current.voucherReferenceNo, pcrReferences),
      };
    });
    setErrors((current) => ({
      ...current,
      amount: undefined,
      lineEntries: undefined,
      partyCode: undefined,
      partyName: undefined,
      voucherReferenceNo: undefined,
    }));
    toast.success(`Copied ${selectedPcrs.length} Petty Cash Replenishment${selectedPcrs.length > 1 ? "s" : ""}.`);
  }

  function copyFromRevolvingFundReplenishment(selectedRfrs: RevolvingFundReplenishmentCopyFromCandidate[]) {
    const selectionError = validatePaymentVoucherCopySelection({
      copiedReferences: copiedApvReferences,
      duplicateMessage: "The selected Revolving Fund Replenishment has already been added.",
      sourceKey: "revolvingFundReplenishmentId",
      mixedCurrencyMessage: (currency) => `All selected Revolving Fund Replenishments must have the same Currency ("${currency}").`,
      mixedPartyMessage: (partyName) => `All selected Revolving Fund Replenishments must belong to the same Party ("${partyName}").`,
      prefix: PaymentVoucherCopyPrefixes.RevolvingFundReplenishment,
      records: selectedRfrs,
    });
    if (selectionError) {
      toast.error(selectionError);
      return;
    }

    const firstRfr = selectedRfrs[0];
    const rfrNos = selectedRfrs.map((rfr) => rfr.transactionNo);
    const rfrReferences = rfrNos.map((transactionNo) => `RFR:${transactionNo}`);
    const copiedEntries: CashVoucherLineEntry[] = selectedRfrs.flatMap((rfr) => {
      const refId = `RFR:${rfr.transactionNo}`;
      const sourceDetails = rfr.details && rfr.details.length > 0 ? rfr.details : [];
      const ratio = getPaymentVoucherCopyRatio(rfr);

      if (sourceDetails.length === 0) {
        const disburseAmount = roundHydratedCashVoucherAmount(Number(rfr.availableAmount) || 0);
        const particulars = rfr.remarks || `Payment for RFR ${rfr.transactionNo}`;
        return [
          createBlankCashVoucherLineEntry({
        source: { revolvingFundReplenishmentId: rfr.id },
            accountCode: rfr.creditAccountCode,
            accountName: rfr.creditAccountTitle,
            credit: 0,
            debit: disburseAmount,
            particulars,
            partyCode: rfr.partyCode,
            partyName: rfr.partyName,
            refId,
            remarks: rfr.remarks || particulars,
            responsibilityCenter: "",
            status: BalancedEntryStatus,
            taxDetails: { ...createTaxDetails(disburseAmount, "0%"), amount: disburseAmount, refId },
            taxRate: "0%",
            vatType: "",
          }),
        ];
      }

      return sourceDetails.flatMap((detail) => {
        const disburseAmount = scalePaymentVoucherCopyAmount(detail.disburseAmount, ratio, roundHydratedCashVoucherAmount);
        if (disburseAmount <= 0) return [];
        const grossAmount = scalePaymentVoucherCopyAmount(detail.amount, ratio, roundHydratedCashVoucherAmount);
        const storedVatPercent = Number(detail.vatPercent || 0);
        const storedEwtPercent = Number(detail.atcRate || 0);
        const vatPercent = storedVatPercent || (detail.vatType ? getVatPercentFromRate(getVatRateFromCode(detail.vatType, taxCodes)) : 0);
        const copiedAtcTax = taxCodes.find((tax) => tax.id === String(detail.atcId ?? ""));
        const atcPercent = storedEwtPercent || (copiedAtcTax ? parsePercentage(copiedAtcTax.taxRate) : detail.atcCode ? getEwtPercentFromCode(detail.atcCode, taxCodes) : 0);
        const vatAmount = scalePaymentVoucherCopyAmount(detail.vatAmount, ratio, roundHydratedCashVoucherAmount);
        const atcAmount = scalePaymentVoucherCopyAmount(detail.atcAmount, ratio, roundHydratedCashVoucherAmount);
        const responsibilityCenter = detail.responsibilityCenter || rfr.projectCode || rfr.projectName || "";
        const particulars = detail.particulars || "";
        const disbursementAccount = getHistoricalReplenishmentAccount(detail) ?? findReplenishmentDetailDisbursementAccount(defaultAccounts, detail.disbursementType);

        return createBlankCashVoucherLineEntry({
        source: { revolvingFundReplenishmentId: rfr.id },
          accountCode: disbursementAccount.accountCode,
          accountName: disbursementAccount.accountName,
          disbursementType: detail.disbursementType || "",
          credit: 0,
          debit: disburseAmount,
          atcCode: detail.atcCode || "",
          atcId: detail.atcId == null ? undefined : String(detail.atcId),
          particulars,
          partyCode: detail.supplierCode || rfr.partyCode,
          partyName: detail.supplierName || rfr.partyName,
          refId,
          remarks: detail.particulars || "",
          responsibilityCenter,
          status: BalancedEntryStatus,
          taxDetails: {
            ...createTaxDetails(grossAmount, `${vatPercent}%`),
            amount: disburseAmount,
            grossAmount,
            netAmount: scalePaymentVoucherCopyAmount(detail.netOfVatAmount, ratio, roundHydratedCashVoucherAmount),
            vatCode: detail.vatType || "",
            vatType: detail.vatType || "",
            vatPercent,
            vatAmount,
            atcCode: detail.atcCode || "",
            atcTreatment: detail.atcTreatment ?? (detail.atcCode ? "Inclusive" : "None"),
            atcPercent,
            atcAmount,
            refId,
            responsibilityCenter,
          },
          taxRate: `${vatPercent}%`,
          vatType: detail.vatType || "",
          vatTypeId: detail.vatTypeId == null ? undefined : String(detail.vatTypeId),
        });
      });
    });

    setValues((current) => {
      return {
        ...current,
        ...mergeCopiedEntries(current, copiedEntries),
        costCenter: current.projectCode || firstRfr.projectCode || firstRfr.projectName || current.costCenter,
        currency: firstRfr.currency || current.currency || "PHP",
        exchangeRate: String(firstRfr.exchangeRate || current.exchangeRate || "1.00"),
        partyCode: current.partyCode || firstRfr.partyCode || "",
        partyName: current.partyName || firstRfr.partyName || "",
        projectCode: current.projectCode || firstRfr.projectCode || "",
        projectName: current.projectName || firstRfr.projectName || "",
        sourceModule: "REVOLVING_FUND_REPLENISHMENT",
        remarks:
          current.remarks ||
          selectedRfrs
            .map((rfr) => rfr.remarks)
            .filter(Boolean)
            .join("; ") ||
          `Payment for RFR ${rfrNos.join(", ")}`,
        voucherReferenceNo: mergeUniqueTextValues(current.voucherReferenceNo, rfrReferences),
      };
    });
    setErrors((current) => ({
      ...current,
      amount: undefined,
      lineEntries: undefined,
      partyCode: undefined,
      partyName: undefined,
      voucherReferenceNo: undefined,
    }));
    toast.success(`Copied ${selectedRfrs.length} Revolving Fund Replenishment${selectedRfrs.length > 1 ? "s" : ""}.`);
  }

  function copyFromEmployeeAdvances(selectedAdvances: CashAdvanceCopyFromCandidate[]) {
    const selectionError = validatePaymentVoucherCopySelection({
      allowMixedParties: true,
      copiedReferences: copiedApvReferences,
      duplicateMessage: "The selected Cash Advance has already been added.",
      sourceKey: "cashAdvanceId",
      getReferencePrefix: (advance) => advance.referencePrefix,
      mixedCurrencyMessage: (currency) => `All selected Cash Advances must have the same Currency ("${currency}").`,
      mixedPartyMessage: (partyName) => `All selected Cash Advances must belong to the same Party ("${partyName}").`,
      prefix: PaymentVoucherCopyPrefixes.CashAdvance,
      records: selectedAdvances,
    });
    if (selectionError) {
      toast.error(selectionError);
      return;
    }

    const firstAdvance = selectedAdvances[0];
    const advanceReferences = selectedAdvances.map((advance) => `${advance.referencePrefix}:${advance.transactionNo}`);
    const copiedEntries: CashVoucherLineEntry[] = selectedAdvances.map((advance) => {
      const refId = getCashAdvanceVoucherCopyReference(advance);
      const disburseAmount = Number(advance.availableAmount) || 0;
      const particulars = advance.details[0]?.particulars?.trim() || advance.remarks?.trim() || "";

      return createBlankCashVoucherLineEntry({
        source: { cashAdvanceId: advance.id },
        copiedFrom: "Cash Advance",
        cashAdvanceAvailableAmount: disburseAmount,
        disbursementTypeId: advance.details[0]?.disbursementTypeId || "",
        disbursementType: advance.details[0]?.disbursementType || "",
        // The saved Cash Advance account is authoritative; the backend re-applies it on save.
        accountCode: advance.details[0]?.accountCode || "",
        accountName: advance.details[0]?.accountTitle || "",
        credit: 0,
        debit: disburseAmount,
        particulars,
        partyCode: advance.partyCode,
        partyName: advance.partyName,
        refId,
        remarks: particulars,
        responsibilityCenter: advance.details[0]?.responsibilityCenter || "",
        status: BalancedEntryStatus,
        taxDetails: { ...createTaxDetails(disburseAmount, "0%"), amount: disburseAmount, grossAmount: disburseAmount, refId },
        taxRate: "0%",
        vatType: "",
      });
    });

    setValues((current) => {
      return {
        ...current,
        ...mergeCopiedEntries(current, copiedEntries),
        costCenter: current.projectCode || firstAdvance.projectCode || firstAdvance.projectName || current.costCenter,
        currency: firstAdvance.currency || current.currency || "PHP",
        exchangeRate: String(firstAdvance.exchangeRate || current.exchangeRate || "1.00"),
        partyCode: current.partyCode || firstAdvance.partyCode || "",
        partyName: current.partyName || firstAdvance.partyName || "",
        projectCode: current.projectCode || firstAdvance.projectCode || "",
        projectName: current.projectName || firstAdvance.projectName || "",
        sourceModule: "EMPLOYEE_ADVANCE",
        remarks: Array.from(new Set(selectedAdvances.map((advance) => advance.remarks?.trim()).filter(Boolean))).join("; ") || current.remarks,
        voucherReferenceNo: mergeUniqueTextValues(current.voucherReferenceNo, advanceReferences),
      };
    });
    setErrors((current) => ({
      ...current,
      amount: undefined,
      lineEntries: undefined,
      partyCode: undefined,
      partyName: undefined,
      voucherReferenceNo: undefined,
    }));
    const transactionCount = new Set(selectedAdvances.map((advance) => advance.transactionNo)).size;
    toast.success(`Copied ${transactionCount} Cash Advance${transactionCount > 1 ? "s" : ""}.`);
  }

  /** Pays a fund's establishment or increase. The payee is the custodian and the line debits the fund account; the user enters the amount. */
  function copyFromFund(fund: FundReference) {
    if (values.lineEntries.some((entry) => Number(entry.debit) > 0 || Number(entry.credit) > 0)) {
      toast.error("Create a separate voucher for a fund payment.");
      return;
    }
    const purpose = getFundSourcePurpose(fund);
    const particulars = `${purpose === "ESTABLISHMENT" ? "Establishment" : "Increase"} of ${fund.fundName}`;
    const entry = createBlankCashVoucherLineEntry({
      // The row carries the Fund Account Title: only Amount and Particulars stay editable.
      copiedFrom: "Fund",
      accountCode: fund.fundAccount.code, accountName: fund.fundAccount.title,
      credit: 0, debit: 0, particulars, partyCode: fund.custodian.code, partyName: fund.custodian.name,
      refId: fund.fundCode, remarks: particulars, responsibilityCenter: fund.responsibilityCenter.name, responsibilityCenterId: fund.responsibilityCenter.id, status: BalancedEntryStatus,
      taxDetails: { ...createTaxDetails(0, "0%"), refId: fund.fundCode }, taxRate: "0%", vatType: "",
    });
    setValues((current) => ({
      ...current, ...mergeCopiedEntries(current, [entry]),
      currency: fund.currencyCode, partyCode: fund.custodian.code, partyName: fund.custodian.name,
      sourceModule: "FUND", fundId: fund.id, fundSourcePurpose: purpose, remarks: particulars,
      projectCode: current.projectCode || fund.project?.code || "",
      projectName: current.projectName || fund.project?.name || "",
      costCenter: current.projectCode || fund.project?.code || current.costCenter,
    }));
    toast.success(`Copied ${fund.fundCode}. Enter the amount to pay the custodian.`);
  }

  function copyFromCashAdvanceReimbursement(selected: CashAdvanceSettlementCandidate[]) {
    if (selected.length !== 1 || values.lineEntries.some((entry) => Number(entry.debit) > 0 || Number(entry.credit) > 0)) {
      toast.error("Create a separate voucher for one Cash Advance reimbursement.");
      return;
    }
    const advance = selected[0];
    if (advance.blockedReason) {
      toast.error(advance.blockedReason);
      return;
    }
    const amount = advance.availableAmount;
    // Display text only: the reimbursement is linked on the voucher (cashAdvanceReimbursementId).
    const refId = advance.transactionNo;
    const particulars = advance.remarks ?? "";
    const entry = createBlankCashVoucherLineEntry({
      copiedFrom: "Cash Advance Reimbursement", cashAdvanceAvailableAmount: amount, accountCode: advance.accountCode, accountName: advance.accountTitle,
      disbursementTypeId: advance.disbursementTypeId ?? "", disbursementType: advance.disbursementTypeName ?? "",
      credit: 0, debit: amount, particulars, partyCode: advance.partyCode, partyName: advance.partyName,
      refId, remarks: particulars, status: BalancedEntryStatus,
      taxDetails: { ...createTaxDetails(amount, "0%"), amount, grossAmount: amount, refId }, taxRate: "0%", vatType: "",
    });
    setValues((current) => ({
      ...current, ...mergeCopiedEntries(current, [entry]), currency: advance.currency,
      exchangeRate: String(advance.exchangeRate), partyCode: advance.partyCode, partyName: advance.partyName,
      sourceModule: "CASH_ADVANCE_REIMBURSEMENT", cashAdvanceReimbursementId: advance.id, voucherReferenceNo: `JV:${advance.journalVoucherNo}`,
      // Project of the liquidation JV, else of the Cash Advance.
      projectName: current.projectName || advance.projectName || "",
      projectCode: current.projectCode || advance.projectCode || "",
      costCenter: current.costCenter || advance.projectCode || "",
      remarks: particulars,
    }));
    toast.success(`Copied reimbursement for ${advance.transactionNo}.`);
  }

  function copyFromAdvancesToSuppliers(selectedAtsRecords: AdvanceToSupplierCopyFromCandidate[]) {
    const selectionError = validatePaymentVoucherCopySelection({
      copiedReferences: copiedApvReferences,
      duplicateMessage: "The selected Advances to Suppliers record has already been added.",
      sourceKey: "advancesToSupplierId",
      mixedCurrencyMessage: (currency) => `All selected Advances to Suppliers records must have the same Currency ("${currency}").`,
      mixedPartyMessage: (partyName) => `All selected Advances to Suppliers records must belong to the same Party ("${partyName}").`,
      prefix: PaymentVoucherCopyPrefixes.AdvancesToSuppliers,
      records: selectedAtsRecords,
    });
    if (selectionError) {
      toast.error(selectionError);
      return;
    }

    const firstAts = selectedAtsRecords[0];
    const atsNos = selectedAtsRecords.map((ats) => ats.transactionNo);
    const atsReferences = atsNos.map((transactionNo) => `ATS:${transactionNo}`);
    const copiedEntries: CashVoucherLineEntry[] = selectedAtsRecords.flatMap((ats) => {
      const refId = `ATS:${ats.transactionNo}`;
      const sourceDetails = ats.details && ats.details.length > 0 ? ats.details : [];

      return sourceDetails.map((detail) => {
        const disburseAmount = Number(detail.consumptionAmount || detail.amount || ats.availableAmount || 0);
        const particulars = detail.particulars || ats.remarks || `Payment for ATS ${ats.transactionNo}`;

        return createBlankCashVoucherLineEntry({
        source: { advancesToSupplierId: ats.id },
          accountCode: detail.accountCode || "104-100",
          accountName: detail.accountTitle || "Advances to Suppliers",
          credit: 0,
          debit: disburseAmount,
          particulars,
          partyCode: ats.partyCode,
          partyName: ats.partyName,
          refId,
          remarks: particulars,
          responsibilityCenter: detail.responsibilityCenter || "",
          status: BalancedEntryStatus,
          taxDetails: { ...createTaxDetails(disburseAmount, "0%"), amount: disburseAmount, grossAmount: disburseAmount, refId },
          taxRate: "0%",
          vatType: "",
        });
      });
    });

    setValues((current) => {
      return {
        ...current,
        ...mergeCopiedEntries(current, copiedEntries),
        costCenter: current.projectCode || firstAts.projectCode || firstAts.projectName || current.costCenter,
        currency: firstAts.currency || current.currency || "PHP",
        exchangeRate: String(firstAts.exchangeRate || current.exchangeRate || "1.00"),
        partyCode: current.partyCode || firstAts.partyCode || "",
        partyName: current.partyName || firstAts.partyName || "",
        projectCode: current.projectCode || firstAts.projectCode || "",
        projectName: current.projectName || firstAts.projectName || "",
        sourceModule: "ADVANCES_TO_SUPPLIERS",
        remarks:
          current.remarks ||
          selectedAtsRecords
            .map((ats) => ats.remarks)
            .filter(Boolean)
            .join("; ") ||
          `Payment for ATS ${atsNos.join(", ")}`,
        voucherReferenceNo: mergeUniqueTextValues(current.voucherReferenceNo, atsReferences),
      };
    });
    setErrors((current) => ({
      ...current,
      amount: undefined,
      lineEntries: undefined,
      partyCode: undefined,
      partyName: undefined,
      voucherReferenceNo: undefined,
    }));
    toast.success(`Copied ${selectedAtsRecords.length} Advances to Suppliers record${selectedAtsRecords.length > 1 ? "s" : ""}.`);
  }

  function handleCreateParty(record: Parameters<typeof getPartyDisplayName>[0]) {
    const partyName = getPartyDisplayName(record);

    handlePartyChange(record.partyCodeNo, partyName);
    setIsPartyNameDrawerOpen(false);
  }

  function handleCreateProject(project: ResponsibilityCenter) {
    updateField("projectName", project.name);
    updateField("costCenter", project.code);
    updateField("projectCode", project.code);
    setIsProjectNameDrawerOpen(false);
  }

  function handleOpenResponsibilityCenterDrawer(entryId: string) {
    if (isReadonly) {
      return;
    }

    setPendingResponsibilityCenterEntryId(entryId);
    setIsResponsibilityCenterDrawerOpen(true);
  }

  function handleCloseResponsibilityCenterDrawer() {
    setPendingResponsibilityCenterEntryId(null);
    setIsResponsibilityCenterDrawerOpen(false);
  }

  function handleCreateResponsibilityCenter(center: ResponsibilityCenter) {
    if (pendingResponsibilityCenterEntryId) {
      handleUpdateEntry(pendingResponsibilityCenterEntryId, "responsibilityCenter", center.name);
    }

    handleCloseResponsibilityCenterDrawer();
  }

  const copyFromQueries = [
    copyFromCandidatesQuery,
    advanceToSupplierCopyFromCandidatesQuery,
    cashAdvanceCopyFromCandidatesQuery,
    reimbursementCandidatesQuery,
    pettyCashReplenishmentCopyFromCandidatesQuery,
    revolvingFundReplenishmentCopyFromCandidatesQuery,
    journalVoucherCopyFromCandidatesQuery,
    requestForPaymentCandidatesQuery,
  ];

  useCashProcessAssistantPrefill("CV", mode === CashVoucherFormModes.Add, setValues, applyCashVoucherTransactionPrefill);

  // Detail lines from the chat start as plain expense rows; once the cash and tax accounts load,
  // add the generated accounting rows the same way the detail table does after an edit.
  const assistantLinesSyncedRef = useRef(!assistantPrefill?.expenseLines?.length);
  useEffect(() => {
    if (assistantLinesSyncedRef.current || !defaultAccountsQuery.isFetched || !taxDefaultAccountOptionsQuery.isFetched) return;
    assistantLinesSyncedRef.current = true;
    updateField(CashVoucherLineEntriesField, createAutomaticEntriesForPayment(values.lineEntries));
  });
  return {
    cashAccountCode,
    cashAccountOptions,
    handleCashAccountChange,
    cashAdvanceReleaseGuard,
    discardDraft,
    hasDiscardableChanges: isDirty,
    saveDraft: draft.saveDraft,
    currentStatus,
    currencyOptions: transactionCurrency.currencyOptions,
    copyFromRecords,
    isCopyFromLoading: copyFromQueries.some((query) => query.isFetching),
    refreshCopyFromRecords: () => Promise.all(copyFromQueries.map((query) => query.refetch())),
    sourcePcrId,
    sourceRfrId,
    sourceRfpId,
    sourceCaNo,
    defaultAccounts,
    defaultAccountStore,
    errors,
    existingVoucher,
    hasApprovalSetup,
    isDisbursementTypeDrawerOpen,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    isLoading: recordQuery.isLoading,
    isPartyNameDrawerOpen,
    isProjectNameDrawerOpen,
    isReadonly,
    isTransactionNumberReadonly: isReadonly || !isTransactionNumberManual,
    isRecordMissing,
    isReportPreviewOpen,
    isSubmitting,
    isResponsibilityCenterDrawerOpen,
    mode,
    partyStore,
    partyOptions,
    projectStore,
    responsibilityCenterOptions,
    responsibilityCenterStore,
    returnLink: isRecordMissing ? CashVoucherLink : returnLink,
    selectedTransaction: undefined,
    totalCredit,
    totalDebit,
    values,
    handleAddEntries,
    handleClearEntries,
    handleCopyFrom,
    handleCreateParty,
    handleCreateProject,
    handleCreateResponsibilityCenter,
    handleCurrencyChange,
    handleDuplicateEntry,
    handleInsertEntry,
    handleMoveEntry,
    handleOpenResponsibilityCenterDrawer,
    handlePartyChange,
    handleRemoveEntry,
    handleReplaceLineEntries,
    handleSubmit,
    handleUpdateEntry,
    handleUpdateEntryFields,
    handleUpdateStatus,
    setIsDisbursementTypeDrawerOpen,
    setIsPartyNameDrawerOpen,
    setIsProjectNameDrawerOpen,
    setIsReportPreviewOpen,
    handleCloseResponsibilityCenterDrawer,
    cancelCashVoucherSubmit,
    confirmCashVoucherSubmit,
    saveForWorkflow,
    pendingSubmitStatus: pendingSubmitValues?.status ?? null,
    requestCashVoucherSubmit,
    updateField,
    updatePaymentDetails,
  };
}

function shouldEntryRemarksFollowHeader(entry: CashVoucherLineEntry, previousHeaderRemarks: string) {
  const normalizedEntryRemarks = (entry.particulars || entry.remarks || "").trim();
  const normalizedHeaderRemarks = previousHeaderRemarks.trim();
  const normalizedCreatedRemarks = entry.accountName.trim();

  return (
    normalizedEntryRemarks === "" ||
    normalizedEntryRemarks === normalizedCreatedRemarks ||
    (normalizedHeaderRemarks !== "" && normalizedEntryRemarks === normalizedHeaderRemarks)
  );
}

function restoreCashVoucherAddDraftValues(draftValues: CashVoucherFormValues): CashVoucherFormValues {
  return {
    ...draftValues,
    status: CashVoucherStatuses.Open,
  };
}

function applyMissingPartyTaxDefaultsToEntries(
  entries: CashVoucherLineEntry[],
  partyOptions: CashVoucherPartyDropdownOption[],
  taxCodes: AlphanumericTaxCode[],
) {
  let changed = false;

  const nextEntries = entries.map((entry) => {
    if (isGeneratedAccountingEntry(entry) || isPaymentVoucherCopiedApvEntry(entry)) {
      return entry;
    }

    const partyCode = (entry.partyCode ?? "").trim();
    const partyName = (entry.partyName ?? "").trim();

    if (!partyCode && !partyName) {
      return entry;
    }

    const selectedParty = partyOptions.find(
      (option) => option.value === partyCode || option.label === partyCode || option.name.trim().toLowerCase() === partyName.toLowerCase(),
    );

    if (!selectedParty) {
      return entry;
    }

    const defaultVatCode =
      selectedParty.vatCode || findPartyTaxCode(taxCodes, selectedParty.defaultPurchaseInputVatTaxSourceKey, PurchaseTaxTypeVat);
    const defaultEwtCode =
      selectedParty.atcCode || findPartyTaxCode(taxCodes, selectedParty.defaultPurchaseEwtTaxSourceKey, PurchaseTaxTypeEwt);
    const currentVatCode = entry.taxDetails?.vatCode || entry.vatType || "";
    const currentEwtCode = entry.taxDetails?.atcCode || entry.atcCode || "";
    const nextVatCode = currentVatCode || defaultVatCode;
    const nextEwtCode = currentEwtCode || defaultEwtCode;
    const nextAtcId = entry.atcId || findEwtTaxId(
      taxCodes,
      nextEwtCode,
      !currentEwtCode || currentEwtCode === defaultEwtCode ? selectedParty.defaultPurchaseEwtTaxSourceKey : undefined,
    ) || undefined;
    const nextAtcTax = taxCodes.find((tax) => tax.id === nextAtcId);

    if (currentVatCode === nextVatCode && currentEwtCode === nextEwtCode && entry.atcId === nextAtcId) {
      return entry;
    }

    changed = true;

    const nextTaxRate = nextVatCode ? getVatRateFromCode(nextVatCode, taxCodes) : entry.taxRate;
    const nextVatPercent = nextVatCode ? getVatPercentFromRate(nextTaxRate) : (entry.taxDetails?.vatPercent ?? 0);
    const nextEwtPercent = nextAtcTax
      ? parsePercentage(nextAtcTax.taxRate)
      : nextEwtCode
        ? getEwtPercentFromCode(nextEwtCode, taxCodes)
        : (entry.taxDetails?.atcPercent ?? 0);

    return {
      ...applyPartyTaxDefaults(
        {
          ...entry,
          partyCode: partyCode || selectedParty.label,
          partyName: partyName || selectedParty.name,
        },
        nextVatCode,
        nextEwtCode,
        nextVatPercent,
        nextEwtPercent,
      ),
      atcId: nextAtcId,
      taxRate: nextTaxRate,
      vatTypeId: entry.vatTypeId ?? getPartyDefaultVatTaxId(selectedParty, taxCodes),
    };
  });

  return { changed, entries: nextEntries };
}

function createGeneratedAccountingAccountMap(taxOptions: TaxDefaultAccountOption[]): Record<string, GeneratedAccountingAccount> {
  const accountByKey: Record<string, GeneratedAccountingAccount> = {};

  taxOptions.forEach((taxOption) => {
    if (!taxOption.defaultAccountCode || !taxOption.defaultAccountTitle) {
      return;
    }

    const account = {
      accountCode: taxOption.defaultAccountCode,
      accountName: taxOption.defaultAccountTitle,
    };

    [taxOption.taxCode, taxOption.displayCode, taxOption.sourceKey].forEach((key) => {
      const normalizedKey = key?.trim();
      if (normalizedKey) {
        accountByKey[normalizedKey] = account;
      }
    });
  });

  return accountByKey;
}

function getHydratedCashVoucherGrossAmount(detail: Record<string, unknown>) {
  const storedGrossAmount = getCashVoucherDetailNumber(detail, "grossAmount");
  const debitAmount = getCashVoucherDetailNumber(detail, "debit");
  const vatPercent = getCashVoucherDetailNumber(detail, "vatPercent");

  if (storedGrossAmount > 0 && debitAmount > 0 && vatPercent > 0 && Math.abs(storedGrossAmount - debitAmount) <= 0.01) {
    const netRatio = 1 - vatPercent / 100;

    if (netRatio > 0) {
      return roundHydratedCashVoucherAmount(debitAmount / netRatio);
    }
  }

  return storedGrossAmount || debitAmount;
}

function getCashVoucherDetailNumber(detail: Record<string, unknown>, key: string) {
  const taxDetails = detail.taxDetails as Record<string, unknown> | undefined;
  const value = detail[key] ?? taxDetails?.[key];
  const amount = Number(value || 0);

  return Number.isFinite(amount) ? amount : 0;
}

function getCashVoucherDetailString(detail: Record<string, unknown>, key: string) {
  const taxDetails = detail.taxDetails as Record<string, unknown> | undefined;
  const value = detail[key] ?? taxDetails?.[key];

  return typeof value === "string" ? value : "";
}

function roundHydratedCashVoucherAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

type CashVoucherPartyTaxType = typeof PurchaseTaxTypeEwt | typeof PurchaseTaxTypeVat;

function findPartyTaxCode(taxCodes: AlphanumericTaxCode[], sourceKey: string | undefined, taxType: CashVoucherPartyTaxType) {
  if (!sourceKey) {
    return "";
  }

  const taxCode = taxCodes.find(
    (tax) =>
      tax.sourceKey === sourceKey &&
      (taxType === PurchaseTaxTypeVat
        ? tax.taxType === PurchaseTaxTypeInputVat || tax.taxType === PurchaseTaxTypeVat
        : tax.taxType === PurchaseTaxTypeEwt || tax.taxType === PurchaseTaxTypeCwt),
  );

  return taxCode ? (taxType === PurchaseTaxTypeEwt ? taxCode.officialAtcCode || taxCode.taxCode : taxCode.taxCode) : "";
}

function applyPartyTaxDefaults(entry: CashVoucherLineEntry, vatCode: string, atcCode: string, vatPercent: number, atcPercent: number) {
  const taxDetails = syncTaxDetailsAmount(
    {
      ...entry.taxDetails,
      atcCode,
      atcPercent,
      atcTreatment: atcCode ? "Inclusive" : "None",
      vatCode,
      vatPercent,
      vatType: vatCode,
    },
    parseMoneyNumberInput(entry.taxDetails?.grossAmount ?? entry.debit ?? entry.credit),
    "0%",
  );

  return {
    ...entry,
    atcCode,
    partyCode: entry.partyCode,
    partyName: entry.partyName,
    taxDetails,
    vatType: vatCode,
  };
}

function clearAccountingGridSession() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(CashVoucherAccountingGridSessionStorageKey);
  }
}

type ReplenishmentDisbursementAccountSource = {
  description?: string | null;
  disbursementTypeName: string;
  generatedAccounts: Array<{
    accountCode: string;
    accountTitle: string;
    role: string;
    status: string;
  }>;
  status: string;
  type: string;
};

function findReplenishmentDetailDisbursementAccount(
  defaultAccounts: ReplenishmentDisbursementAccountSource[],
  disbursementType?: string | null,
) {
  const normalizedType = disbursementType?.trim().toLowerCase() ?? "";
  const matchedType = normalizedType
    ? defaultAccounts.find(
        (account) =>
          account.status === DisbursementTypeStatuses.Active &&
          account.type === "EXPENSE" &&
          [account.disbursementTypeName, account.description].some((value) => value?.trim().toLowerCase() === normalizedType),
      )
    : undefined;
  const disbursementAccount = matchedType?.generatedAccounts.find((account) => account.role === "EXPENSE" && account.status === "ACTIVE");

  return {
    accountCode: disbursementAccount?.accountCode ?? "",
    accountName: disbursementAccount?.accountTitle ?? disbursementType?.trim() ?? "Expense",
  };
}

function getCashVoucherCopiedDisburseAmount(entries: CashVoucherLineEntry[]) {
  return getPaymentVoucherCopiedDisburseAmount(entries, isGeneratedAccountingEntry, roundHydratedCashVoucherAmount);
}

function getCashVoucherFormMode(pathname: string): CashVoucherFormMode {
  if (/\/view(?:\/|$)/.test(pathname)) return CashVoucherFormModes.View;
  if (/\/edit(?:\/|$)/.test(pathname)) return CashVoucherFormModes.Edit;
  return CashVoucherFormModes.Add;
}
