"use client";
import { invalidateUsedBankCheckNumbers } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { toVoucherLineEntryId } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-voucher/CashVoucherApi";
import { getHistoricalReplenishmentAccount } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundOpeningData";
import { RequestForPaymentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import type { PaymentVoucherLineSource } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { applyDisbursementVoucherTransactionPrefill } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherAssistantPrefillData";
import { createDisbursementVoucherAssistantExpenseLines } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherAssistantPrefillData";

import { isAmountEditableSourceEntry, isCashAdvanceReleaseEntry, isCashAdvanceSettlementEntry, isPaymentVoucherSourceLockedEntry, preservePaymentVoucherSourceEntries } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCopyFromData";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { recordOwnApprovalAfterSave } from "@gr8books/frontend/products/books/hooks/approval-management/recordOwnApprovalAfterSave";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundOptions";
import {
  buildFundPaymentCopyFromRecords,
  findFundPaymentCandidate,
  FundPaymentCopyPrefix,
  getFundSourcePurpose,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/FundPaymentCopyFromData";
import type { FundReference } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import {
  applyMissingPartyTaxDefaultsToEntries,
  applyPartyTaxDefaults,
  createBlankDisbursementLineEntry,
  ensureDisbursementLineEntries,
  createTaxDetails,
  findPartyTaxCode,
  getDisbursementVoucherDetailString,
  getHydratedDisbursementVoucherGrossAmount,
  getHydratedDisbursementVoucherEwtPercent,
  getHydratedDisbursementVoucherVatPercent,
  roundHydratedDisbursementVoucherAmount,
  syncTaxDetailsAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import {
  canUpdateDisbursementVoucherStatus,
  createInitialDisbursementVoucherFormValues,
  createVoucherActionReturnLink,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherActionData";
import {
  createAutomaticAccountingEntries,
  hasNonZeroAccountingAmount,
  isGeneratedAccountingEntry,
  isPaymentCreditEntry,
  normalizeDisbursementLineEntryFields,
  shouldSyncDisbursementEntryParty,
  syncDisbursementLineEntryTaxDetails,
  syncDisbursementReimbursementParticulars,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import {
  BalancedEntryStatus,
  DisbursementVoucherActionModes,
  DisbursementVoucherCopyFromTarget,
  DisbursementVoucherLink,
  DisbursementVoucherStatuses,
  canEditDisbursementVoucherStatus,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import {
  CashDisbursementAccountingGridSessionStorageKey,
  DisbursementVoucherLineEntriesField,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import {
  validateDisbursementVoucherDetails,
  validateDisbursementVoucherEntries,
} from "@gr8books/frontend/products/books/validations/cash-disbursements/disbursement-voucher/DisbursementVoucherValidation";
import { BankAccountsStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { createCheckNumberFromBank, getBankCheckNumberKey as getCheckNumberKey } from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankAccountsData";
import { AccountStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/disbursement-types/useDisbursementType";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentType";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenter";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { findEwtTaxId, getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode, parsePercentage } from "@gr8books/frontend/shared/data/tax/TaxData";
import type {
  DisbursementLineEntry,
  DisbursementVoucherActionMode,
  DisbursementVoucherBankAccount,
  DisbursementVoucherFormErrors,
  DisbursementVoucherFormValues,
  DisbursementVoucherStatus,
  DisbursementVoucherRecord,
  VoucherCurrency,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import type { ChartAccount } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import type { BankAccounts } from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { mergeUniqueTextValues } from "@gr8books/frontend/shared/utils/string.util";
import { AiAssistantDisbursementVoucherPrefillStorageKey } from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useCashAdvanceReleaseGuard } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceReleaseGuard";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import type { GeneratedAccountingAccount } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { AiAssistantDisbursementVoucherPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import { useUsedBankCheckNumbers, type UsedBankCheckNumbers } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { useDisbursementVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucher";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { DisbursementVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/disbursement-voucher/DisbursementVoucherQueryKeys";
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
import { parseRequestForPaymentVoucherAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentProcessData";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { FetchChartAccountsTree } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { ChartOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { useDisbursementVoucherDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherDetailsLookups";
import {
  fetchAccountsPayableVoucherCopyFromCandidates,
  type AccountsPayableVoucherCopyFromCandidate,
} from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import { AccountsPayableVoucherQueryKeys } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherQueryKeys";
import { useAccountsPayableVoucherRecord } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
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
  createDisbursementVoucherApi,
  fetchDisbursementVoucherById,
  fetchNextDisbursementVoucherTransactionNo,
  updateDisbursementVoucherApi,
  updateDisbursementVoucherStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursements/disbursement-voucher/DisbursementVoucherApi";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import {
  clearDisbursementEntryRows,
  createDisbursementEntryRows,
  duplicateDisbursementEntryRow,
  insertDisbursementEntryRow,
  moveDisbursementEntryRow,
  removeDisbursementEntryRow,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherEntryRowData";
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
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCopyFromData";
import { isCashPaymentClassification } from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";

export function useDisbursementVoucherActionPage(mode: DisbursementVoucherActionMode) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const sourceApvId = searchParams.get("sourceApvId") ?? "";
  const sourceRfpId = searchParams.get("sourceRfpId") ?? "";
  const sourceRfpAmount = parseRequestForPaymentVoucherAmount(searchParams.get("sourceRfpAmount"));
  const sourcePcrId = searchParams.get("sourcePcrId") ?? "";
  const sourceFundId = searchParams.get("sourceFundId") ?? "";
  const sourcePcrNo = searchParams.get("sourcePcrNo") ?? (searchParams.get("assistantSourceCode") === "PCR" ? searchParams.get("assistantSourceNo") ?? "" : "");
  const sourceRfrId = searchParams.get("sourceRfrId") ?? "";
  const sourceRfrNo = searchParams.get("sourceRfrNo") ?? (searchParams.get("assistantSourceCode") === "RFR" ? searchParams.get("assistantSourceNo") ?? "" : "");
  const sourceCaNo = searchParams.get("sourceCaNo") ?? (searchParams.get("assistantSourceCode") === "CA" ? searchParams.get("assistantSourceNo") ?? "" : "");
  const sourceJvId = searchParams.get("sourceJvId") ?? "";
  const isReimbursementFlow = searchParams.get("settlement") === "reimbursement";
  const sourceApvNo = searchParams.get("sourceApvNo") ?? "";
  const sourceApvQuery = useAccountsPayableVoucherRecord(sourceApvId || undefined);
  const workflowApvNo = sourceApvQuery.data?.transactionNo || sourceApvNo;
  const sourcePurchaseOrderId = searchParams.get("sourcePurchaseOrderId") ?? "";
  const sourcePurchaseOrderNo = searchParams.get("sourcePurchaseOrderNo") ?? "";
  const sourcePurchaseRequestId = searchParams.get("sourcePurchaseRequestId") ?? "";
  const sourcePurchaseRequestNo = searchParams.get("sourcePurchaseRequestNo") ?? "";
  const autoCopiedApvIdRef = useRef<string | null>(null);
  const autoCopiedRfpIdRef = useRef<string | null>(null);
  const autoCopiedPcrIdRef = useRef<string | null>(null);
  const autoCopiedFundIdRef = useRef<string | null>(null);
  const autoCopiedRfrIdRef = useRef<string | null>(null);
  const autoCopiedCaNoRef = useRef<string | null>(null);
  const { transactions, vouchers, isLoading: isVoucherListLoading } = useDisbursementVoucherStore();
  const issuedCheckNumbers = useUsedBankCheckNumbers("ISSUED");
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode("DV", activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const routeTransactionId =
    mode === DisbursementVoucherActionModes.Add ? (searchParams.get("transactionId") ?? "") : (params.recordId ?? "");
  const routeTransaction = transactions.find((transaction) => transaction.id === routeTransactionId);
  const listVoucher = vouchers.find((voucher) => voucher.id === routeTransactionId || voucher.transactionId === routeTransactionId);
  const recordQuery = useQuery({
    queryKey: DisbursementVoucherQueryKeys.record(routeTransactionId, activeCompanyId, activeBranchId),
    queryFn: () => fetchDisbursementVoucherById(routeTransactionId),
    enabled: Boolean(routeTransactionId && mode !== DisbursementVoucherActionModes.Add),
  });
  const accountOptionsQuery = usePostingAccountLookup();
  const chartAccountsQuery = useQuery({
    queryKey: ChartOfAccountsQueryKeys.tree(activeCompanyId),
    queryFn: FetchChartAccountsTree,
    enabled: activeCompanyId !== null,
    staleTime: 60_000,
  });
  const routeVoucher = recordQuery.data ?? listVoucher;
  const returnLink = createVoucherActionReturnLink(searchParams.get("from"), routeTransactionId);
  const transactionCurrency = useTransactionCurrency();
  const assistantPrefill =
    mode === DisbursementVoucherActionModes.Add && searchParams.get("assistant") === "1"
      ? loadAssistantDisbursementVoucherPrefill()
      : null;
  const [values, setValues] = useState<DisbursementVoucherFormValues>(() =>
    applyAssistantDisbursementVoucherPrefill(
      createInitialDisbursementVoucherFormValues({
        mode,
        transaction: routeTransaction,
        voucher: routeVoucher,
      }),
      assistantPrefill,
    ),
  );
  const [errors, setErrors] = useState<DisbursementVoucherFormErrors>({});
  const [pendingSubmitValues, setPendingSubmitValues] = useState<DisbursementVoucherFormValues | null>(null);
  const [isBankAccountsDrawerOpen, setIsBankAccountsDrawerOpen] = useState(false);
  const [createdBankAccount, setCreatedBankAccount] = useState<DisbursementVoucherBankAccount | null>(null);
  const [isDisbursementTypeDrawerOpen, setIsDisbursementTypeDrawerOpen] = useState(false);
  const [isPartyNameDrawerOpen, setIsPartyNameDrawerOpen] = useState(false);
  const [isPaymentTypeDrawerOpen, setIsPaymentTypeDrawerOpen] = useState(false);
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
  const bankAccountsStore = useBankAccountsStore();
  const defaultAccountStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const paymentTypeStore = usePaymentTypeStore();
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
  const copyFromPartyName = values.partyName.trim();
  const copyFromPartyCode = copyFromPartyName ? values.partyCode.trim() : "";
  const copyFromCandidatesQuery = useQuery({
    queryKey: AccountsPayableVoucherQueryKeys.copyFromCandidates(
      DisbursementVoucherCopyFromTarget,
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
        target: DisbursementVoucherCopyFromTarget,
      }),
    enabled: false,
  });
  const workflowApvCandidatesQuery = useQuery({
    queryKey: [...AccountsPayableVoucherQueryKeys.copyFromCandidates(DisbursementVoucherCopyFromTarget, activeCompanyId, activeBranchId), "workflow-source", sourceApvId, workflowApvNo],
    queryFn: () => fetchAccountsPayableVoucherCopyFromCandidates({
      branchUnitId: activeBranchId,
      search: workflowApvNo,
      target: DisbursementVoucherCopyFromTarget,
    }),
    enabled: mode === DisbursementVoucherActionModes.Add && activeCompanyId !== null && Boolean(sourceApvId && workflowApvNo),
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
      DisbursementVoucherCopyFromTarget,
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
        target: DisbursementVoucherCopyFromTarget,
      }),
    enabled: false,
  });
  const atsCopyFromCandidates = useMemo(
    () => advanceToSupplierCopyFromCandidatesQuery.data ?? [],
    [advanceToSupplierCopyFromCandidatesQuery.data],
  );
  const cashAdvanceCopyFromCandidatesQuery = useQuery({
    queryKey: CashAdvanceQueryKeys.copyFromCandidates(
      DisbursementVoucherCopyFromTarget,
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
        target: DisbursementVoucherCopyFromTarget,
      }),
    enabled: false,
  });
  const workflowCashAdvanceCandidatesQuery = useQuery({
    queryKey: DisbursementVoucherQueryKeys.disbursementVoucherCandidates(activeCompanyId, activeBranchId, sourceCaNo),
    queryFn: () => fetchCashAdvanceCopyFromCandidates({ branchUnitId: activeBranchId, search: sourceCaNo, target: DisbursementVoucherCopyFromTarget }),
    enabled: activeCompanyId !== null && mode === DisbursementVoucherActionModes.Add && Boolean(sourceCaNo) && !isReimbursementFlow,
  });
  const reimbursementCandidatesQuery = useQuery({
    queryKey: CashAdvanceQueryKeys.settlementCandidates("REIMBURSEMENT", activeCompanyId, activeBranchId, "DV"),
    queryFn: () => fetchCashAdvanceSettlementCandidates("REIMBURSEMENT", activeBranchId, "DV"),
    enabled: activeCompanyId !== null && mode === DisbursementVoucherActionModes.Add && Boolean(sourceCaNo) && isReimbursementFlow,
  });
  const reimbursementCandidates = useMemo(() => mode === DisbursementVoucherActionModes.Add ? reimbursementCandidatesQuery.data ?? [] : [], [mode, reimbursementCandidatesQuery.data]);
  const cashAdvanceCopyFromCandidates = useMemo(
    () => [...(cashAdvanceCopyFromCandidatesQuery.data ?? []), ...(workflowCashAdvanceCandidatesQuery.data ?? [])]
      .filter((candidate, index, candidates) => candidates.findIndex((item) => item.id === candidate.id) === index),
    [cashAdvanceCopyFromCandidatesQuery.data, workflowCashAdvanceCandidatesQuery.data],
  );
  const pettyCashReplenishmentCopyFromCandidatesQuery = useQuery({
    queryKey: [
      ...PettyCashReplenishmentQueryKeys.all,
      "copy-from",
      DisbursementVoucherCopyFromTarget,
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
        target: DisbursementVoucherCopyFromTarget,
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
      DisbursementVoucherCopyFromTarget,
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
        target: DisbursementVoucherCopyFromTarget,
      }),
    enabled: activeCompanyId !== null && Boolean(sourceRfrNo),
  });
  const rfrCopyFromCandidates = useMemo(
    () => revolvingFundReplenishmentCopyFromCandidatesQuery.data ?? [],
    [revolvingFundReplenishmentCopyFromCandidatesQuery.data],
  );
  const requestForPaymentCandidatesQuery = useQuery({
    queryKey: RequestForPaymentVoucherSourceQueryKeys.candidates("DV", activeCompanyId, activeBranchId, { sourceRfpId, recordId: params.recordId }),
    queryFn: () =>
      fetchRequestForPaymentVoucherCandidates({
        voucherType: "DV",
        branchUnitId: activeBranchId,
        requestForPaymentId: sourceRfpId || undefined,
        currentTargetId: params.recordId || undefined,
      }),
    enabled: activeCompanyId !== null && mode === DisbursementVoucherActionModes.Add && Boolean(sourceRfpId),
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
  const journalVoucherCopyFromCandidatesQuery = useQuery({
    queryKey: JournalVoucherQueryKeys.copyFromCandidates(
      DisbursementVoucherCopyFromTarget,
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
        target: DisbursementVoucherCopyFromTarget,
      }),
    enabled: false,
  });
  const journalVoucherCopyFromCandidates = useMemo(
    () => journalVoucherCopyFromCandidatesQuery.data ?? [],
    [journalVoucherCopyFromCandidatesQuery.data],
  );
  const { funds: fundPaymentCandidates, isLoading: isFundPaymentCandidatesLoading } = useFundOptions({ statuses: ["PENDING", "ACTIVE"], forFunding: true, branchUnitId: activeBranchId }, mode !== DisbursementVoucherActionModes.View);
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
  const { partyOptions, paymentTypeOptions, paymentTypeRecords, projectOptions, responsibilityCenterOptions } = useDisbursementVoucherDetailsLookups(values);

  const bankAccounts = useMemo(
    () =>
      bankAccountsStore.banks
        .filter((bank) => bank.status === BankAccountsStatuses.Active)
        .map((bank) => ({
          id: bank.id,
          accountCode: bank.accountCode,
          accountTitle: bank.accountTitle,
          bankName: bank.bankName,
          branch: bank.branch,
          accountName: bank.accountName,
          accountNo: bank.accountNumber,
          isDefault: bank.isDefault,
          seriesDigits: bank.seriesDigits,
          seriesEnd: bank.seriesEnd,
          seriesStart: bank.seriesStart,
        })),
    [bankAccountsStore.banks],
  );
  const selectedTransaction = transactions.find((transaction) => transaction.id === values.transactionId);
  const existingVoucher = routeVoucher ?? vouchers.find((voucher) => voucher.transactionId === values.transactionId);
  const currentStatus = existingVoucher?.status ?? selectedTransaction?.status ?? values.status;
  const isReadonly =
    mode === DisbursementVoucherActionModes.View ||
    (mode === DisbursementVoucherActionModes.Edit && !canEditDisbursementVoucherStatus(currentStatus));
  const totalDebit = useMemo(() => values.lineEntries.reduce((sum, entry) => sum + entry.debit, 0), [values.lineEntries]);
  const totalCredit = useMemo(() => values.lineEntries.reduce((sum, entry) => sum + entry.credit, 0), [values.lineEntries]);
  const selectedBankAccount = bankAccounts.find((account) => account.accountCode === values.paymentDetails.bankAccountCode)
    ?? (createdBankAccount?.accountCode === values.paymentDetails.bankAccountCode ? createdBankAccount : null);
  const selectedPaymentTypeRecord = paymentTypeRecords.find((record) => record.paymentType === values.paymentMethod) ?? null;
  const suggestCheckNo = (bankAccount: DisbursementVoucherBankAccount) =>
    issuedCheckNumbers.isReady ? createCheckNumberFromBank(bankAccount, getUsedCheckNumbersForBank(vouchers, bankAccount.accountCode, issuedCheckNumbers)) : "";
  const pendingCheckBankAccount =
    mode === DisbursementVoucherActionModes.Add &&
    !isReadonly &&
    isCheckPaymentType(values.paymentMethod, selectedPaymentTypeRecord) &&
    !values.paymentDetails.isMultiCheckNumber &&
    !values.paymentDetails.checkNo.trim()
      ? selectedBankAccount
      : null;
  const pendingCheckNo = pendingCheckBankAccount ? suggestCheckNo(pendingCheckBankAccount) : "";
  useEffect(() => {
    if (pendingCheckNo) setValues((current) => ({ ...current, paymentDetails: { ...current.paymentDetails, checkNo: pendingCheckNo } }));
  }, [pendingCheckNo]);
  const isCashPaymentMethod = (paymentMethod: string) =>
    paymentTypeRecords.some((record) => record.paymentType === paymentMethod && record.type === "Cash");
  const isRecordMissing = mode !== DisbursementVoucherActionModes.Add && !recordQuery.isLoading && !existingVoucher;
  const [initialValues, setInitialValues] = useState(values);
  const rawIsDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const isDirty = mode === DisbursementVoucherActionModes.Add ? hasModuleDraftChanges(values, initialValues, ["voucherNo"]) : rawIsDirty;
  const cashAdvanceReleaseGuard = useCashAdvanceReleaseGuard();
  const isSourceDrivenAdd = mode === DisbursementVoucherActionModes.Add && Boolean(assistantPrefill || (
    sourceApvId || sourcePcrId || sourcePcrNo || sourceRfrId || sourceRfrNo || sourceCaNo || sourceRfpId || sourceFundId ||
    sourcePurchaseOrderId || sourcePurchaseRequestId
  ));
  const draft = useModuleDraft({
    enabled: !isReadonly && !isSourceDrivenAdd,
    shouldDiscard: mode === DisbursementVoucherActionModes.Add ? (draftValues) => Boolean(draftValues.sourceModule) : undefined,
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-disbursements:disbursement-voucher", recordId: params.recordId }),
    setValues,
    values,
  });
  const refreshNextTransactionNo = useCallback(async () => {
    try {
      const nextTransactionNo = await fetchNextDisbursementVoucherTransactionNo(activeBranchId ?? undefined);
      if (!nextTransactionNo) return;

      setValues((current) => ({ ...current, voucherNo: nextTransactionNo, transactionId: nextTransactionNo }));
      setInitialValues((current) => ({ ...current, voucherNo: nextTransactionNo, transactionId: nextTransactionNo }));
    } catch {
    }
  }, [activeBranchId]);

  useEffect(() => {
    if (!assistantPrefill) {
      return;
    }

    clearAssistantDisbursementVoucherPrefill();
  }, [assistantPrefill]);

  const assistantLinesSyncedRef = useRef(!assistantPrefill?.expenseLines?.length);
  useEffect(() => {
    if (assistantLinesSyncedRef.current || !chartAccountsQuery.isFetched) return;
    assistantLinesSyncedRef.current = true;
    updateField(DisbursementVoucherLineEntriesField, createAutomaticEntriesForPayment(values.lineEntries));
  });

  useEffect(() => {
    if (!existingVoucher || mode === DisbursementVoucherActionModes.Add) return;

    const rawRecord = existingVoucher as DisbursementVoucherRecord & {
      details?: Array<Record<string, unknown>>;
      detailsEntries?: Array<Record<string, unknown>>;
      lineEntries?: Array<Record<string, unknown>>;
    };
    const rawDetails: Array<Record<string, unknown>> = (
      rawRecord.lineEntries && rawRecord.lineEntries.length > 0
        ? rawRecord.lineEntries
        : rawRecord.details || rawRecord.detailsEntries || []
    ) as Array<Record<string, unknown>>;

    const mappedEntries: DisbursementLineEntry[] = rawDetails.map((d, index) => {
      const savedRefId = (d.refId as string) || "";
      const refId = savedRefId.trim().toUpperCase() === existingVoucher.voucherNo.trim().toUpperCase() ? "" : savedRefId;
      const grossAmount = getHydratedDisbursementVoucherGrossAmount(d);
      const vatPercent = getHydratedDisbursementVoucherVatPercent(d);
      const atcPercent = getHydratedDisbursementVoucherEwtPercent(d);
      const accountName = (d.accountTitle as string) || (d.accountName as string) || "";
      const generatedKind = typeof d.generatedKind === "string" ? d.generatedKind : null;
      // Generated settlement lines carry the voucher's party, not their own.
      const isCashInBankEntry = generatedKind === "credit" || generatedKind === "payment-credit";
      const taxDetails = syncTaxDetailsAmount(
        {
          ...createTaxDetails(grossAmount, "0%"),
          vatType: (d.vatType as string) || "",
          vatCode: getDisbursementVoucherDetailString(d, "vatCode"),
          vatPercent,
          atcCode: getDisbursementVoucherDetailString(d, "atcCode"),
          atcPercent,
          refId,
          responsibilityCenter: (d.responsibilityCenter as string) || "",
        },
        grossAmount,
        "0%",
      );

      return {
        id: d.id ? toVoucherLineEntryId({ id: d.id, generatedKind }) : `entry-${index + 1}`,
        accountCode: (d.accountCode as string) || "",
        accountName,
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
        partyCode: isCashInBankEntry ? existingVoucher.partyCode : (d.partyCode as string) || existingVoucher.partyCode,
        partyName: isCashInBankEntry ? existingVoucher.partyName : (d.partyName as string) || existingVoucher.partyName,
        responsibilityCenter: (d.responsibilityCenter as string) || "",
        responsibilityCenterId: d.responsibilityCenterId as string | undefined,
        refId,
        source: d.source as PaymentVoucherLineSource | undefined,
        requestForPaymentScheduleId: d.requestForPaymentScheduleId as string | undefined,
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
      const nextValues: DisbursementVoucherFormValues = {
        transactionId: existingVoucher.id,
        voucherNo: existingVoucher.voucherNo,
        voucherDate: existingVoucher.voucherDate,
        paymentDueDate: existingVoucher.paymentDueDate || existingVoucher.voucherDate,
        paymentMethod: existingVoucher.paymentMethod || "",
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
        paymentDetails: existingVoucher.paymentDetails || {
          bankAccountCode: "",
          bankAccountName: "",
          bankAccountNo: "",
          bankAccountTitle: "",
          bankBranch: "",
          bankName: "",
          checkDate: "",
          checkNo: "",
          checkStatus: "",
          isMultiCheckNumber: false,
          payee: existingVoucher.partyName || "",
          paymentReferenceNo: "",
          transferAccountName: "",
          transferAccountNo: "",
          transferToBank: "",
          transferTo: "",
        },
        preparedBy: existingVoucher.preparedBy || "",
        status: existingVoucher.status || "Draft",
        lineEntries: mappedEntries.length > 0
          ? mappedEntries
          : createInitialDisbursementVoucherFormValues({ mode }).lineEntries,
        attachments: existingVoucher.attachments || [],
      };
      setValues(nextValues);
      setInitialValues(nextValues);
    });
  }, [existingVoucher, isReadonly, mode, routeTransaction]);

  useEffect(() => {
    if (!existingVoucher || mode === DisbursementVoucherActionModes.Add || partyOptions.length === 0 || taxCodes.length === 0) {
      return;
    }

    if (hydratedPartyTaxDefaultsRecordIdRef.current === existingVoucher.id) {
      return;
    }

    const { changed, entries: nextEntries } = applyMissingPartyTaxDefaultsToEntries(values.lineEntries, partyOptions, taxCodes);

    if (!changed) {
      hydratedPartyTaxDefaultsRecordIdRef.current = existingVoucher.id;
      return;
    }

    hydratedPartyTaxDefaultsRecordIdRef.current = existingVoucher.id;
    setValues((current) => {
      const bankAccount = bankAccounts.find((account) => account.accountCode === current.paymentDetails.bankAccountCode) ?? null;
      return {
        ...current,
        lineEntries: createAutomaticAccountingEntries(nextEntries, {
          bankAccount,
          blankRemarksEntryIds: Array.from(blankRemarksEntryIdsRef.current),
          generatedRemarksOverrides: generatedRemarksOverridesRef.current,
          inputVatAccountsByTaxCode,
          partyCode: current.partyCode,
          partyName: current.partyName,
          paymentMethod: current.paymentMethod,
          isCashPayment: isCashPaymentMethod(current.paymentMethod),
          withholdingTaxAccountsByCode,
        }),
      };
    });
  }, [
    bankAccounts,
    existingVoucher,
    inputVatAccountsByTaxCode,
    mode,
    partyOptions,
    taxCodes,
    values.lineEntries,
    withholdingTaxAccountsByCode,
  ]);

  useEffect(() => {
    if (mode !== DisbursementVoucherActionModes.Add) return;

    queueMicrotask(() => {
      void refreshNextTransactionNo();
    });
  }, [mode, refreshNextTransactionNo]);

  useEffect(() => {
    clearAccountingGridSession();
  }, []);

  useEffect(() => {
    if (mode !== DisbursementVoucherActionModes.Add || !transactionCurrency.isBaseCurrencyResolved || hasEditedCurrencyRef.current) {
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

  function updateField<TKey extends keyof DisbursementVoucherFormValues>(field: TKey, value: DisbursementVoucherFormValues[TKey]) {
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
      const bankAccount = bankAccounts.find((account) => account.accountCode === current.paymentDetails.bankAccountCode) ?? null;

      return {
        ...nextValues,
        lineEntries: createAutomaticAccountingEntries(syncDisbursementReimbursementParticulars(editableEntries, nextRemarks, current.remarks), {
          bankAccount,
          blankRemarksEntryIds: Array.from(blankRemarksEntryIdsRef.current),
          generatedRemarksOverrides: generatedRemarksOverridesRef.current,
          inputVatAccountsByTaxCode,
          partyCode: current.partyCode,
          partyName: current.partyName,
          paymentMethod: current.paymentMethod,
          isCashPayment: isCashPaymentMethod(current.paymentMethod),
          withholdingTaxAccountsByCode,
        }),
      };
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updatePaymentDetails(nextDetails: Partial<DisbursementVoucherFormValues["paymentDetails"]>) {
    const nextPaymentDetails = {
      ...values.paymentDetails,
      ...nextDetails,
    };
    const isSwitchingToSingleCheck = nextDetails.isMultiCheckNumber === false;
    if (
      isSwitchingToSingleCheck &&
      isCheckPaymentType(values.paymentMethod, selectedPaymentTypeRecord) &&
      selectedBankAccount &&
      !nextPaymentDetails.checkNo
    ) {
      nextPaymentDetails.checkNo = createCheckNumberFromBank(
        selectedBankAccount,
        getUsedCheckNumbersForBank(vouchers, selectedBankAccount.accountCode, issuedCheckNumbers),
      );
    }

    updateField("paymentDetails", nextPaymentDetails);
    if (nextDetails.isMultiCheckNumber === true && selectedBankAccount) {
      updateField(
        DisbursementVoucherLineEntriesField,
        createAutomaticEntriesForPayment(
          applyGeneratedMultiCheckNumbers(values.lineEntries, selectedBankAccount, getUsedCheckNumbersForBank(vouchers, selectedBankAccount.accountCode, issuedCheckNumbers)),
        ),
      );
    } else if (isSwitchingToSingleCheck) {
      updateField(
        DisbursementVoucherLineEntriesField,
        values.lineEntries.map((entry) => (entry.checkNo ? { ...entry, checkNo: "" } : entry)),
      );
    }
    setErrors((current) => {
      const nextErrors = { ...current };

      for (const field of Object.keys(nextDetails) as Array<keyof typeof nextDetails>) {
        if (field in nextErrors) {
          delete nextErrors[field as keyof typeof nextErrors];
        }
      }

      return nextErrors;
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

  function createAutomaticEntriesForPayment(
    entries: DisbursementLineEntry[],
    overrides: {
      bankAccount?: DisbursementVoucherBankAccount | null;
      paymentMethod?: string;
      preferSelectedBankAccount?: boolean;
    } = {},
  ) {
    const nextPaymentMethod = overrides.paymentMethod ?? values.paymentMethod;
    const bankAccount = overrides.bankAccount !== undefined ? overrides.bankAccount : selectedBankAccount;
    const chartAccounts = queryClient.getQueryData<ChartAccount[]>(ChartOfAccountsQueryKeys.tree(activeCompanyId))
      ?? chartAccountsQuery.data ?? [];
    const hasValidBankPostingAccount =
      !bankAccount ||
      !chartAccountsQuery.isFetched ||
      isActivePostingChartAccount(chartAccounts, bankAccount.accountCode);
    const hasValidManualPaymentAccount =
      !overrides.preferSelectedBankAccount &&
      Boolean(
        bankAccount &&
          chartAccountsQuery.isFetched &&
          !hasValidBankPostingAccount &&
          entries.some(
            (entry) =>
              isPaymentCreditEntry(entry) &&
              entry.accountCode !== bankAccount.accountCode &&
              isActivePostingChartAccount(chartAccounts, entry.accountCode),
          ),
      );
    const bankAccountForPosting =
      hasValidManualPaymentAccount
        ? null
        : bankAccount && chartAccountsQuery.isFetched && !hasValidBankPostingAccount
        ? { ...bankAccount, accountCode: "", accountTitle: "" }
        : bankAccount;
    const entriesWithResolvedExpenseAccounts = entries.map((entry) => {
      if (bankAccount && chartAccountsQuery.isFetched && !hasValidBankPostingAccount && isPaymentCreditEntry(entry)) {
        const hasValidManualAccount = isActivePostingChartAccount(chartAccounts, entry.accountCode);
        if (!hasValidManualAccount) {
          return { ...entry, accountCode: "", accountName: "" };
        }
      }
      const selectedType = entry.disbursementType?.trim();
      if (!selectedType || isCashAdvanceSettlementEntry(entry)) return entry;

      const configuredAccount = findReplenishmentDetailExpenseAccount(
        defaultAccounts as ReplenishmentExpenseAccountSource[],
        selectedType,
      );
      if (!configuredAccount.accountCode) return entry;

      return {
        ...entry,
        accountCode: configuredAccount.accountCode,
        accountName: configuredAccount.accountName,
      };
    });

    return createAutomaticAccountingEntries(entriesWithResolvedExpenseAccounts, {
      bankAccount: bankAccountForPosting,
      blankRemarksEntryIds: Array.from(blankRemarksEntryIdsRef.current),
      generatedRemarksOverrides: generatedRemarksOverridesRef.current,
      inputVatAccountsByTaxCode,
      partyCode: values.partyCode,
      partyName: values.partyName,
      paymentMethod: nextPaymentMethod,
      isCashPayment: isCashPaymentMethod(nextPaymentMethod),
      withholdingTaxAccountsByCode,
    });
  }

  function handlePartyChange(partyCode: string, partyName: string) {
    if (isReadonly) {
      return;
    }

    const selectedParty =
      partyOptions.find(
        (opt) => opt.value === partyCode || opt.label === partyCode || opt.name.trim().toLowerCase() === partyName.trim().toLowerCase(),
      ) ??
      partyStore.records.find(
        (record) => record.partyCodeNo === partyCode || getPartyDisplayName(record).trim().toLowerCase() === partyName.trim().toLowerCase(),
      );
    const defaultVatCode = findPartyTaxCode(taxCodes, selectedParty?.defaultPurchaseInputVatTaxSourceKey, "VAT");
    const defaultEwtCode = findPartyTaxCode(taxCodes, selectedParty?.defaultPurchaseEwtTaxSourceKey, "EWT");
    const defaultAtcId = findEwtTaxId(taxCodes, defaultEwtCode, selectedParty?.defaultPurchaseEwtTaxSourceKey);
    const defaultAtcTax = taxCodes.find((tax) => tax.id === defaultAtcId);
    const defaultBank = getOptionalText(selectedParty?.defaultBank);
    const defaultBankAccountNo = getOptionalText(selectedParty?.defaultBankAccountNo);
    const defaultPaymentTypeId = getOptionalText(selectedParty?.defaultPaymentTypeId);
    const defaultPaymentType = getOptionalText(selectedParty?.defaultPaymentTypeName);
    const defaultPaymentTypeRecord =
      paymentTypeRecords.find((record) => record.id === defaultPaymentTypeId || record.paymentType === defaultPaymentType) ?? null;
    const nextPaymentType = defaultPaymentTypeRecord?.paymentType ?? defaultPaymentType;
    const usesCompanyBank = defaultPaymentTypeRecord?.type === "Bank Transfer" || defaultPaymentTypeRecord?.type === "Check" || defaultPaymentTypeRecord?.type === "Debit Memo";
    const isBankTransfer = defaultPaymentTypeRecord?.type === "Bank Transfer";
    const isCheck = isCheckPaymentType(defaultPaymentType, defaultPaymentTypeRecord);
    const nextTaxRate = defaultVatCode ? getVatRateFromCode(defaultVatCode, taxCodes) : "0%";
    const vatPercent = defaultVatCode ? getVatPercentFromRate(nextTaxRate) : 0;
    const atcPercent = defaultAtcTax ? parsePercentage(defaultAtcTax.taxRate) : defaultEwtCode ? getEwtPercentFromCode(defaultEwtCode, taxCodes) : 0;

    setValues((current) => {
      const previousPartyCode = current.partyCode;
      const previousPartyName = current.partyName;
      const bankAccount = usesCompanyBank ? bankAccounts.find((account) => account.isDefault) ?? null : null;
      const bankPaymentDetails = bankAccount
        ? {
            bankAccountCode: bankAccount.accountCode,
            bankAccountName: bankAccount.accountName,
            bankAccountNo: bankAccount.accountNo,
            bankAccountTitle: bankAccount.accountTitle,
            bankBranch: bankAccount.branch,
            bankName: bankAccount.bankName,
          }
        : {
            bankAccountCode: "",
            bankAccountName: "",
            bankAccountNo: "",
            bankAccountTitle: "",
            bankBranch: "",
            bankName: "",
          };
      const generatedCheckNo =
        isCheck && bankAccount
          ? suggestCheckNo(bankAccount)
          : "";

      const updatedEntries = current.lineEntries.map((entry) => {
        if (isPaymentVoucherSourceLockedEntry(entry) || !shouldSyncDisbursementEntryParty(entry, previousPartyCode, previousPartyName)) {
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
          ...applyPartyTaxDefaults(
            {
              ...entry,
              partyCode,
              partyName,
            },
            defaultVatCode,
            defaultEwtCode,
            vatPercent,
            atcPercent,
          ),
          atcId: defaultAtcId || undefined,
          taxRate: nextTaxRate,
        };
      });

      return {
        ...current,
        partyCode,
        partyName,
        paymentMethod: nextPaymentType,
        paymentDetails: {
          ...current.paymentDetails,
          ...bankPaymentDetails,
          checkStatus: "",
          checkNo: generatedCheckNo,
          isMultiCheckNumber: false,
          payee: partyName,
          transferAccountName: "",
          transferAccountNo: isBankTransfer ? defaultBankAccountNo : "",
          transferTo: "",
          transferToBank: isBankTransfer ? defaultBank : "",
        },
        lineEntries: createAutomaticAccountingEntries(updatedEntries, {
          bankAccount,
          blankRemarksEntryIds: Array.from(blankRemarksEntryIdsRef.current),
          generatedRemarksOverrides: generatedRemarksOverridesRef.current,
          inputVatAccountsByTaxCode,
          partyCode,
          partyName,
          paymentMethod: nextPaymentType,
          isCashPayment: isCashPaymentMethod(nextPaymentType),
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

  function syncEntriesForPaymentType(paymentMethod: string) {
    updateField(
      DisbursementVoucherLineEntriesField,
      createAutomaticEntriesForPayment(values.lineEntries, {
        bankAccount: selectedBankAccount,
        paymentMethod,
      }),
    );
  }

  function handlePaymentTypeChange(paymentMethod: string) {
    const nextPaymentTypeRecord = paymentTypeRecords.find((record) => record.paymentType === paymentMethod) ?? null;
    const isCheck = nextPaymentTypeRecord?.type === "Check" || paymentMethod.trim().toLowerCase().includes("check");
    const generatedCheckNo =
      isCheck && selectedBankAccount
        ? suggestCheckNo(selectedBankAccount)
        : "";

    updateField("paymentMethod", paymentMethod);
    updatePaymentDetails({
      checkStatus: "",
      checkNo: generatedCheckNo,
      isMultiCheckNumber: false,
      payee: values.partyName,
      paymentReferenceNo: "",
      transferAccountName: "",
      transferAccountNo: "",
      transferTo: "",
      transferToBank: "",
    });
    syncEntriesForPaymentType(paymentMethod);
  }

  function handleBankAccountChange(accountCode: string, savedBank?: BankAccounts) {
    const bankAccount = savedBank
      ? {
          id: savedBank.id,
          accountCode: savedBank.accountCode,
          accountTitle: savedBank.accountTitle,
          bankName: savedBank.bankName,
          branch: savedBank.branch,
          accountName: savedBank.accountName,
          accountNo: savedBank.accountNumber,
          isDefault: savedBank.isDefault,
          seriesDigits: savedBank.seriesDigits,
          seriesEnd: savedBank.seriesEnd,
          seriesStart: savedBank.seriesStart,
        }
      : bankAccounts.find((account) => account.accountCode === accountCode) ?? null;
    if (savedBank) setCreatedBankAccount(bankAccount);

    if (!bankAccount) {
      updatePaymentDetails({
        bankAccountCode: "",
        bankAccountName: "",
        bankAccountNo: "",
        bankAccountTitle: "",
        bankBranch: "",
        bankName: "",
        checkNo: "",
      });
      updateField(
        DisbursementVoucherLineEntriesField,
        createAutomaticEntriesForPayment(values.lineEntries, {
          bankAccount: null,
        }),
      );
      return;
    }

    const isSameAsToBank =
      Boolean(values.paymentDetails.transferToBank) &&
      (values.paymentDetails.transferToBank === bankAccount.bankName || values.paymentDetails.transferAccountNo === bankAccount.accountNo);

    updatePaymentDetails({
      bankAccountCode: bankAccount.accountCode,
      bankAccountName: bankAccount.accountName,
      bankAccountNo: bankAccount.accountNo,
      bankAccountTitle: bankAccount.accountTitle,
      bankBranch: bankAccount.branch,
      bankName: bankAccount.bankName,
      checkNo:
        isCheckPaymentType(values.paymentMethod, selectedPaymentTypeRecord)
          ? (values.paymentDetails.bankAccountCode === accountCode ? values.paymentDetails.checkNo : "") ||
            suggestCheckNo(bankAccount)
          : "",
      ...(isSameAsToBank
        ? {
            transferAccountName: "",
            transferAccountNo: "",
            transferToBank: "",
          }
        : {}),
    });
    updateField(
      DisbursementVoucherLineEntriesField,
      createAutomaticEntriesForPayment(
        values.paymentDetails.isMultiCheckNumber
          ? applyGeneratedMultiCheckNumbers(values.lineEntries, bankAccount, getUsedCheckNumbersForBank(vouchers, bankAccount.accountCode, issuedCheckNumbers))
          : values.lineEntries,
        {
          bankAccount,
          preferSelectedBankAccount: true,
        },
      ),
    );
  }

  function createBlankEntry(): DisbursementLineEntry {
    const refId = "";
    const responsibilityCenter = values.costCenter || selectedTransaction?.costCenter || "";

    return createBlankDisbursementLineEntry({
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

  function replaceEntriesWithAutomaticRows(nextEntries: DisbursementLineEntry[]) {
    nextEntries = preservePaymentVoucherSourceEntries(values.lineEntries, nextEntries, isGeneratedAccountingEntry);
    updateField(
      DisbursementVoucherLineEntriesField,
      createAutomaticEntriesForPayment(nextEntries.length > 0 ? nextEntries : [createBlankEntry()]),
    );
  }

  function handleAddEntries(count = 1) {
    updateField(DisbursementVoucherLineEntriesField, [...values.lineEntries, ...createDisbursementEntryRows(count, createBlankEntry)]);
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
    replaceEntriesWithAutomaticRows(removeDisbursementEntryRow(values.lineEntries, entryId));
  }

  function handleUpdateEntry(entryId: string, field: keyof DisbursementLineEntry, value: string | number) {
    handleUpdateEntryFields(entryId, { [field]: value });
  }

  function handleUpdateEntryFields(entryId: string, updates: Partial<DisbursementLineEntry>) {
    const sourceEntry = values.lineEntries.find((entry) => entry.id === entryId);
    if (sourceEntry && isPaymentVoucherSourceLockedEntry(sourceEntry)) {
      updates = {
        ...(updates.particulars !== undefined ? { particulars: updates.particulars } : {}),
        ...(updates.remarks !== undefined ? { remarks: updates.remarks } : {}),
        ...(isAmountEditableSourceEntry(sourceEntry) ? {
          debit: updates.debit ?? sourceEntry.debit,
          credit: updates.credit ?? sourceEntry.credit,
          taxDetails: updates.taxDetails ?? sourceEntry.taxDetails,
        } : {}),
      };
      if (!Object.keys(updates).length) return;
    }
    const isEditableExpenseEntry = sourceEntry !== undefined && !isGeneratedAccountingEntry(sourceEntry);
    if (sourceEntry && isGeneratedAccountingEntry(sourceEntry)) {
      const sourceExpenseEntryId = updates.vatType !== undefined && sourceEntry.id.startsWith("auto-input-vat-")
        ? sourceEntry.id.slice("auto-input-vat-".length)
        : updates.atcCode !== undefined && sourceEntry.id.startsWith("auto-ewt-")
          ? sourceEntry.id.slice("auto-ewt-".length)
          : "";
      const sourceExpenseEntry = values.lineEntries.find(
        (entry) => entry.id === sourceExpenseEntryId && !isGeneratedAccountingEntry(entry),
      );

      if (sourceExpenseEntry) {
        handleUpdateEntryFields(sourceExpenseEntry.id, {
          ...(updates.vatType !== undefined ? { vatType: updates.vatType } : {}),
          ...(updates.atcCode !== undefined ? { atcCode: updates.atcCode, atcId: updates.atcId } : {}),
        });
        return;
      }
    }

    const resolvedUpdates = { ...updates };
    if (sourceEntry && updates.vatType !== undefined) {
      const vatCode = String(updates.vatType ?? "");
      const taxRate = getVatRateFromCode(vatCode, taxCodes);
      resolvedUpdates.taxRate = taxRate;
      resolvedUpdates.taxDetails = syncTaxDetailsAmount(
        {
          ...sourceEntry.taxDetails,
          vatCode,
          vatPercent: getVatPercentFromRate(taxRate),
          vatType: vatCode,
        },
        sourceEntry.taxDetails.grossAmount,
        taxRate,
      );
    }
    if (sourceEntry && updates.atcCode !== undefined) {
      const atcCode = String(updates.atcCode ?? "");
      const selectedTax = taxCodes.find((tax) => tax.id === String(updates.atcId ?? ""));
      const taxDetails = resolvedUpdates.taxDetails ?? sourceEntry.taxDetails;
      resolvedUpdates.atcId = updates.atcId;
      resolvedUpdates.taxDetails = syncTaxDetailsAmount(
        {
          ...taxDetails,
          atcCode,
          atcPercent: selectedTax ? parsePercentage(selectedTax.taxRate) : getEwtPercentFromCode(atcCode, taxCodes),
        },
        sourceEntry.taxDetails.grossAmount,
        resolvedUpdates.taxRate ?? sourceEntry.taxRate,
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

      const nextEntry = normalizeDisbursementLineEntryFields({
        ...entry,
        ...resolvedUpdates,
      });

      if (Number(nextEntry.debit || 0) > 0) {
        nextEntry.credit = 0;
      }

      if (Number(nextEntry.credit || 0) > 0) {
        nextEntry.debit = 0;
      }

      return hasRemarksUpdate ? nextEntry : syncDisbursementLineEntryTaxDetails(nextEntry);
    });

    if (isEditableExpenseEntry) {
      handleReplaceLineEntries(createAutomaticEntriesForPayment(nextEntries));
    } else {
      updateField(DisbursementVoucherLineEntriesField, nextEntries);
    }
    setErrors((current) => ({
      ...current,
      entryDraft: undefined,
      lineEntries: undefined,
    }));
  }

  function handleInsertEntry(entryId: string, position: "above" | "below") {
    updateField(DisbursementVoucherLineEntriesField, insertDisbursementEntryRow(values.lineEntries, entryId, position, createBlankEntry));
    setErrors((current) => ({ ...current, lineEntries: undefined }));
  }

  function handleDuplicateEntry(entryId: string) {
    if (values.lineEntries.some((entry) => entry.id === entryId && isPaymentVoucherSourceLockedEntry(entry))) return;
    updateField(
      DisbursementVoucherLineEntriesField,
      duplicateDisbursementEntryRow(values.lineEntries, entryId, () => `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    );
    setErrors((current) => ({ ...current, lineEntries: undefined }));
  }

  function handleMoveEntry(fromEntryId: string, toEntryId: string) {
    updateField(DisbursementVoucherLineEntriesField, moveDisbursementEntryRow(values.lineEntries, fromEntryId, toEntryId));
    setErrors((current) => ({ ...current, lineEntries: undefined }));
  }

  function handleClearEntries(action: ModuleDataEntryClearAction) {
    replaceEntriesWithAutomaticRows(clearDisbursementEntryRows(values.lineEntries, action));
    setErrors((current) => ({ ...current, lineEntries: undefined }));
  }

  function handleReplaceLineEntries(nextEntries: DisbursementLineEntry[]) {
    if (values.lineEntries.some((entry) => !isGeneratedAccountingEntry(entry) && isPaymentVoucherSourceLockedEntry(entry))) {
      nextEntries = createAutomaticEntriesForPayment(preservePaymentVoucherSourceEntries(values.lineEntries, nextEntries, isGeneratedAccountingEntry));
    }
    const amount = nextEntries
      .filter((entry) => !isGeneratedAccountingEntry(entry))
      .reduce((sum, entry) => sum + Number(entry.taxDetails.grossAmount || 0), 0);

    updateField(DisbursementVoucherLineEntriesField, nextEntries);
    updateField("amount", hasNonZeroAccountingAmount(amount) ? amount.toFixed(2) : "");
    updateField("taxDetails", syncTaxDetailsAmount(values.taxDetails, amount, values.taxRate));
  }

  function getDisbursementVoucherSubmitErrors(valuesForSubmit: DisbursementVoucherFormValues) {
    const shouldValidate = valuesForSubmit.status !== DisbursementVoucherStatuses.Draft;
    const detailsErrors = shouldValidate
      ? validateDisbursementVoucherDetails(valuesForSubmit, selectedPaymentTypeRecord)
      : {};
    const entryErrors = shouldValidate ? validateDisbursementVoucherEntries(valuesForSubmit) : {};
    const nextErrors = { ...detailsErrors, ...entryErrors };
    if (shouldValidate && valuesForSubmit.sourceModule === "CASH_ADVANCE_REIMBURSEMENT" &&
      valuesForSubmit.voucherReferenceNo.startsWith("JV:") &&
      (selectedPaymentTypeRecord?.type !== "Check" || selectedPaymentTypeRecord.status !== "Active")) {
      nextErrors.paymentMethod = "Select an active Check payment method.";
    }
    return nextErrors;
  }

  /** Validate-only check that runs before a workflow "save first?" confirmation opens. */
  function validateDisbursementVoucherSubmit(status: DisbursementVoucherStatus) {
    const nextErrors = getDisbursementVoucherSubmitErrors({ ...values, status });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) return true;
    toast.error("Please fill in all required fields correctly.");
    return false;
  }

  function requestDisbursementVoucherSubmit(status: DisbursementVoucherStatus, showConfirmation = true) {
    if (isReadonly || isSubmittingRef.current) return;
    if (mode === DisbursementVoucherActionModes.Edit && !isDirty && status === currentStatus) {
      toast.error("No changes to save.");
      return;
    }
    const chartAccounts = queryClient.getQueryData<ChartAccount[]>(ChartOfAccountsQueryKeys.tree(activeCompanyId))
      ?? chartAccountsQuery.data ?? [];
    if (
      status !== DisbursementVoucherStatuses.Draft &&
      selectedBankAccount &&
      chartAccountsQuery.isFetched &&
      !isActivePostingChartAccount(chartAccounts, selectedBankAccount.accountCode) &&
      !values.lineEntries.some(
        (entry) =>
          isPaymentCreditEntry(entry) &&
          isActivePostingChartAccount(chartAccounts, entry.accountCode),
      )
    ) {
      toast.error(
        `The account linked to ${selectedBankAccount.accountTitle} is inactive or unavailable. Select an active Account Title in Accounting Entries, or update this bank account in Bank Accounts.`,
      );
      return;
    }
    const releaseSubmitLock = acquireModuleActionLock(
      `cash-disbursements:disbursement-voucher:submit:${mode}:${params.recordId ?? values.transactionId}`,
    );
    if (!releaseSubmitLock) return;
    submitLockReleaseRef.current = releaseSubmitLock;

    const valuesForSubmit = {
      ...values,
      amount: getDisbursementVoucherCopiedDisburseAmount(values.lineEntries).toFixed(2),
      status,
      transactionId: values.transactionId.trim(),
    };
    const nextErrors = getDisbursementVoucherSubmitErrors(valuesForSubmit);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fill in all required fields correctly.");
      submitLockReleaseRef.current = null;
      releaseSubmitLock();
      return;
    }

    setErrors({});
    if (showConfirmation) setPendingSubmitValues(valuesForSubmit);
    return valuesForSubmit;
  }

  async function confirmDisbursementVoucherSubmit(
    valuesToSubmit: DisbursementVoucherFormValues | null = pendingSubmitValues,
    navigateAfterSave = true,
    /** The final approver chose Save and Approve (decision 2026-12-22). */
    approveNow = false,
  ): Promise<DisbursementVoucherRecord | undefined> {
    if (!valuesToSubmit || isSubmittingRef.current) return undefined;

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const payload = {
        branchUnitId: activeBranchId ?? undefined,
        voucherNo: valuesToSubmit.voucherNo,
        voucherDate: valuesToSubmit.voucherDate,
        paymentDueDate: valuesToSubmit.paymentDueDate,
        partyCode: valuesToSubmit.partyCode,
        partyName: valuesToSubmit.partyName,
        creditAccountCode: valuesToSubmit.paymentDetails.bankAccountCode.trim() || undefined,
        cashAdvanceReimbursementId: valuesToSubmit.cashAdvanceReimbursementId,
        fundId: valuesToSubmit.fundId,
        fundSourcePurpose: valuesToSubmit.fundSourcePurpose,
        voucherReferenceNo: valuesToSubmit.voucherReferenceNo,
        invoiceReferenceNo: valuesToSubmit.invoiceReferenceNo,
        paymentMethod: valuesToSubmit.paymentMethod,
        paymentDetails: valuesToSubmit.paymentDetails,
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
        // The API rejects unknown fields; `satisfies` makes the type check catch one here. The copied APV is linked per line.
      } satisfies Parameters<typeof createDisbursementVoucherApi>[0];

      const isEdit = mode === DisbursementVoucherActionModes.Edit && existingVoucher;
      let savedVoucher = await cashAdvanceReleaseGuard.run((cashAdvanceReleaseConfirmation) =>
        isEdit
          ? updateDisbursementVoucherApi(existingVoucher.id, { ...payload, cashAdvanceReleaseConfirmation })
          : createDisbursementVoucherApi({ ...payload, cashAdvanceReleaseConfirmation }),
      );
      if (!savedVoucher) {
        setPendingSubmitValues(null);
        isSubmittingRef.current = false;
        setIsSubmitting(false);
        submitLockReleaseRef.current?.();
        submitLockReleaseRef.current = null;
        return undefined;
      }
      toast.success(isEdit ? "Disbursement Voucher updated successfully." : "Disbursement Voucher created successfully.");
      if (approveNow) {
        savedVoucher = await recordOwnApprovalAfterSave(savedVoucher, "DV", fetchDisbursementVoucherById, activeBranchId, Number(valuesToSubmit.amount) || 0);
      }
      void queryClient.invalidateQueries({ queryKey: DisbursementVoucherQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
      void invalidateUsedBankCheckNumbers(queryClient);
      draft.suspend();
      setPendingSubmitValues(null);
      submitLockReleaseRef.current?.();
      submitLockReleaseRef.current = null;
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      if (navigateAfterSave) router.push(returnLink);
      return savedVoucher;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the Disbursement Voucher. Please try again."));
      setPendingSubmitValues(null);
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      submitLockReleaseRef.current?.();
      submitLockReleaseRef.current = null;
      return undefined;
    }
  }

  async function saveForWorkflow(submissionStatus?: DisbursementVoucherStatus): Promise<DisbursementVoucherRecord | undefined> {
    if (isReadonly) return existingVoucher;
    if (isSubmittingRef.current) return undefined;
    if (submissionStatus) {
      if (existingVoucher && !isDirty && existingVoucher.status === submissionStatus) return existingVoucher;
      const valuesForSubmit = requestDisbursementVoucherSubmit(submissionStatus, false);
      if (!valuesForSubmit) return undefined;
      return confirmDisbursementVoucherSubmit(valuesForSubmit, false);
    }
    if (mode === DisbursementVoucherActionModes.Add && sourceApvId && !values.lineEntries.some(isPaymentVoucherCopiedApvEntry)) {
      toast.error(workflowApvCandidatesQuery.isFetching
        ? "Wait for the AP Voucher to finish copying before leaving this DV."
        : "The AP Voucher has not been copied into this DV. Check that it is approved and available for payment.");
      return undefined;
    }

    const releaseSubmitLock = acquireModuleActionLock(
      `cash-disbursements:disbursement-voucher:submit:${mode}:${params.recordId ?? values.transactionId}`,
    );
    if (!releaseSubmitLock) return undefined;
    submitLockReleaseRef.current = releaseSubmitLock;

    const status = mode === DisbursementVoucherActionModes.Add ? DisbursementVoucherStatuses.Draft : currentStatus;
    const valuesForSubmit = {
      ...values,
      amount: getDisbursementVoucherCopiedDisburseAmount(values.lineEntries).toFixed(2),
      status,
      transactionId: values.transactionId.trim(),
    };
    return confirmDisbursementVoucherSubmit(valuesForSubmit, false);
  }

  function cancelDisbursementVoucherSubmit() {
    setPendingSubmitValues(null);
    isSubmittingRef.current = false;
    setIsSubmitting(false);
    submitLockReleaseRef.current?.();
    submitLockReleaseRef.current = null;
  }

  function handleSubmit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    requestDisbursementVoucherSubmit(
      mode === DisbursementVoucherActionModes.Edit ? currentStatus : DisbursementVoucherStatuses.ForApproval,
    );
  }

  async function handleUpdateStatus(status: DisbursementVoucherStatus) {
    if (!canUpdateDisbursementVoucherStatus(currentStatus, status)) {
      return;
    }
    const actionRecordId = existingVoucher?.id ?? selectedTransaction?.id;
    if (!actionRecordId) return;
    const releaseActionLock = acquireModuleActionLock(`cash-disbursements:disbursement-voucher:status:${actionRecordId}:${status}`);
    if (!releaseActionLock) return;

    try {
      await updateDisbursementVoucherStatusApi(actionRecordId, status);
      setValues((currentValues) => ({ ...currentValues, status }));
      void queryClient.invalidateQueries({ queryKey: DisbursementVoucherQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
      void invalidateUsedBankCheckNumbers(queryClient);
      void queryClient.invalidateQueries({
        queryKey: DisbursementVoucherQueryKeys.record(actionRecordId, activeCompanyId, activeBranchId),
      });
      toast.success(`Disbursement Voucher status updated to ${status}.`);
      releaseActionLock();
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not update the Disbursement Voucher. Please try again."));
      releaseActionLock();
    }
  }

  async function resetAddValuesWithNextTransactionNo() {
    const nextValues = createInitialDisbursementVoucherFormValues({
      mode: "add",
      transaction: routeTransaction,
      voucher: routeVoucher,
    });

    try {
      const nextTransactionNo = await fetchNextDisbursementVoucherTransactionNo(activeBranchId ?? undefined);
      if (nextTransactionNo) {
        nextValues.voucherNo = nextTransactionNo;
        nextValues.transactionId = nextTransactionNo;
      }
    } catch {
    }

    setValues(nextValues);
    setInitialValues(nextValues);
  }

  function discardDraft() {
    draft.clearDraft();

    if (mode === DisbursementVoucherActionModes.Add) {
      void resetAddValuesWithNextTransactionNo();
      return;
    }

    draft.discardDraft();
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

  function handleCopyFrom(recordIds: string[]) {
    if (isReadonly || recordIds.length === 0) {
      return;
    }
    if (mode === DisbursementVoucherActionModes.Add) draft.suspend();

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

    const copiedEntries: DisbursementLineEntry[] = selectedApvs.map((apv: AccountsPayableVoucherCopyFromCandidate) => {
      const payableAmount = Number(apv.availableAmount) || 0;
      const refId = `APV:${apv.transactionNo}`;
      const responsibilityCenter = apv.projectCode || apv.projectName || "";
      const particulars = apv.remarks || `Payment for APV ${apv.transactionNo}`;

      return createBlankDisbursementLineEntry({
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
      const nextCurrency = (firstApv.currency as VoucherCurrency) || current.currency || "PHP";
      const nextExchangeRate = String(firstApv.exchangeRate || current.exchangeRate || "1.00");
      const nextVoucherRefNo = mergeUniqueTextValues(current.voucherReferenceNo, [...apvReferences, ...purchaseRequestReferences]);

      const existingEditableEntries = getEditablePaymentVoucherCopyEntries(current.lineEntries, isGeneratedAccountingEntry);
      const mergedEntries = existingEditableEntries.length > 0 ? [...existingEditableEntries, ...copiedEntries] : copiedEntries;
      const automaticEntries = createAutomaticEntriesForPayment(mergedEntries);
      const nextAmount = getDisbursementVoucherCopiedDisburseAmount(mergedEntries);

      return {
        ...current,
        amount: nextAmount.toFixed(2),
        costCenter: nextProjectCode || current.costCenter,
        currency: nextCurrency,
        exchangeRate: nextExchangeRate,
        lineEntries: automaticEntries,
        partyCode: nextPartyCode,
        partyName: nextPartyName,
        paymentDetails: {
          ...current.paymentDetails,
          payee: current.paymentDetails.payee || nextPartyName,
        },
        projectCode: nextProjectCode,
        projectName: nextProjectName,
        sourceModule: "ACCOUNTS_PAYABLE_VOUCHER",
        remarks: nextRemarks,
        taxDetails: createTaxDetails(nextAmount, "0%"),
        taxRate: "0%",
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
    if (mode !== DisbursementVoucherActionModes.Add || !sourceApvId || autoCopiedApvIdRef.current === sourceApvId) {
      return;
    }

    const sourceRecord = copyFromRecords.find(
      (record) => record.source === "Accounts Payable Voucher" && record.id.endsWith(`:${sourceApvId}`),
    );
    if (!sourceRecord) return;

    if (sourceRecord.disabled) return;

    autoCopiedApvIdRef.current = sourceApvId;
    handleCopyFrom([sourceRecord.id]);
  }, [copyFromRecords, handleCopyFrom, mode, sourceApvId]);

  useEffect(() => {
    if (mode !== DisbursementVoucherActionModes.Add || !sourceCaNo || isReimbursementFlow || autoCopiedCaNoRef.current === sourceCaNo ||
      !workflowCashAdvanceCandidatesQuery.isSuccess || bankAccountsStore.isLoading || paymentTypeStore.isLoading || isVoucherListLoading) return;
    autoCopiedCaNoRef.current = sourceCaNo;
    const sources = cashAdvanceCopyFromCandidates.filter((candidate) => candidate.transactionNo.toLowerCase() === sourceCaNo.toLowerCase());
    if (!sources.length) {
      toast.error("This Cash Advance is no longer available for payment.");
      return;
    }
    handleCopyFrom([`${PaymentVoucherCopyPrefixes.CashAdvance}:${sources[0].transactionNo}`]);
  }, [mode, sourceCaNo, isReimbursementFlow, workflowCashAdvanceCandidatesQuery.isSuccess, bankAccountsStore.isLoading,
    paymentTypeStore.isLoading, isVoucherListLoading, cashAdvanceCopyFromCandidates, handleCopyFrom]);

  useEffect(() => {
    const sourceKey = `${sourceCaNo}:${sourceJvId}`;
    if (mode !== DisbursementVoucherActionModes.Add || !sourceCaNo || !isReimbursementFlow || autoCopiedCaNoRef.current === sourceKey ||
      !reimbursementCandidatesQuery.isSuccess || !reimbursementCandidatesQuery.isFetchedAfterMount || reimbursementCandidatesQuery.isFetching || paymentTypeStore.isLoading) return;
    autoCopiedCaNoRef.current = sourceKey;
    const source = reimbursementCandidates.find((candidate) => candidate.transactionNo.toLowerCase() === sourceCaNo.toLowerCase());
    if (!source) { toast.error("No reimbursement is currently available for this Cash Advance."); return; }
    handleCopyFrom([`${PaymentVoucherCopyPrefixes.CashAdvanceReimbursement}:${source.id}`]);
  }, [mode, sourceCaNo, sourceJvId, isReimbursementFlow, reimbursementCandidatesQuery.isSuccess,
    reimbursementCandidatesQuery.isFetchedAfterMount, reimbursementCandidatesQuery.isFetching, reimbursementCandidates, paymentTypeStore.isLoading, handleCopyFrom]);

  useEffect(() => {
    if (mode !== DisbursementVoucherActionModes.Add || !sourceFundId || isFundPaymentCandidatesLoading || autoCopiedFundIdRef.current === sourceFundId) return;
    autoCopiedFundIdRef.current = sourceFundId;
    if (!fundPaymentCandidates.some((fund) => fund.id === sourceFundId)) {
      toast.error("This fund can no longer be funded through a Disbursement Voucher.");
      return;
    }
    handleCopyFrom([`${FundPaymentCopyPrefix}:${sourceFundId}`]);
  }, [mode, sourceFundId, isFundPaymentCandidatesLoading, fundPaymentCandidates, handleCopyFrom]);

  useEffect(() => {
    if (mode !== DisbursementVoucherActionModes.Add || !(sourcePcrId || sourcePcrNo) || !pettyCashReplenishmentCopyFromCandidatesQuery.isSuccess) return;
    const source = pcrCopyFromCandidates.find((candidate) => sourcePcrId ? candidate.id === sourcePcrId : candidate.transactionNo.toLowerCase() === sourcePcrNo.toLowerCase());
    const sourceKey = sourcePcrId || sourcePcrNo;
    if (autoCopiedPcrIdRef.current === sourceKey) return;
    autoCopiedPcrIdRef.current = sourceKey;
    if (!source) {
      toast.error("This Petty Cash Replenishment is no longer available for disbursement.");
      return;
    }
    handleCopyFrom([`${PaymentVoucherCopyPrefixes.PettyCashReplenishment}:${source.id}`]);
  }, [mode, sourcePcrId, sourcePcrNo, pettyCashReplenishmentCopyFromCandidatesQuery.isSuccess, pcrCopyFromCandidates, handleCopyFrom]);

  useEffect(() => {
    if (mode !== DisbursementVoucherActionModes.Add || !sourceRfrNo || !revolvingFundReplenishmentCopyFromCandidatesQuery.isSuccess) return;
    const source = rfrCopyFromCandidates.find((candidate) => (!sourceRfrId || candidate.id === sourceRfrId) && candidate.transactionNo.toLowerCase() === sourceRfrNo.toLowerCase());
    const sourceKey = sourceRfrId || sourceRfrNo;
    if (autoCopiedRfrIdRef.current === sourceKey) return;
    autoCopiedRfrIdRef.current = sourceKey;
    if (!source) {
      toast.error("This Revolving Fund Replenishment is no longer available for disbursement.");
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
      createBlankDisbursementLineEntry({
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
      const existingEditableEntries = getEditablePaymentVoucherCopyEntries(current.lineEntries, isGeneratedAccountingEntry);
      const mergedEntries = existingEditableEntries.length > 0 ? [...existingEditableEntries, ...copiedEntries] : copiedEntries;
      const automaticEntries = createAutomaticEntriesForPayment(mergedEntries);
      const nextAmount = getPaymentVoucherCopiedDisburseAmount(
        mergedEntries,
        isGeneratedAccountingEntry,
        roundHydratedDisbursementVoucherAmount,
      );

      return {
        ...current,
        amount: nextAmount.toFixed(2),
        currency: (firstRecord.currency || current.currency) as VoucherCurrency,
        exchangeRate: String(firstRecord.exchangeRate || current.exchangeRate || "1.00"),
        lineEntries: automaticEntries,
        partyCode: firstRecord.partyCode || current.partyCode,
        partyName: firstRecord.partyName || current.partyName,
        sourceModule: "JOURNAL_VOUCHER",
        remarks: firstRecord.particulars || current.remarks,
        taxDetails: createTaxDetails(nextAmount, "0%"),
        taxRate: "0%",
        voucherReferenceNo: mergeUniqueTextValues(
          current.voucherReferenceNo,
          selectedRecords.map((record) => record.id),
        ),
      };
    });
    setErrors((current) => ({ ...current, amount: undefined, lineEntries: undefined, partyCode: undefined, partyName: undefined }));
    toast.success(`Copied ${selectedRecords.length} Journal Voucher line${selectedRecords.length > 1 ? "s" : ""}.`);
  }

  function copyFromRequestForPayment(request: RequestForPaymentVoucherCandidate, requestedAmount?: number) {
    const schedule = request.nextPaymentSchedule;
    const paymentAmount = requestedAmount ?? schedule?.amount;
    if (request.details.some((line) => copiedApvReferences.has(`requestForPaymentDetailId:${line.id}`))) {
      toast.error("The selected Request for Payment has already been added.");
      return;
    }
    const copiedEntries: DisbursementLineEntry[] = getRequestForPaymentVoucherCopyLines(request, paymentAmount).map((line) =>
      createBlankDisbursementLineEntry({
        source: { requestForPaymentDetailId: line.requestForPaymentDetailId },
        requestForPaymentScheduleId: schedule?.id,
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
    if (
      schedule &&
      schedule.dueDate !== (values.paymentDetails.checkDate || values.voucherDate) &&
      getEditablePaymentVoucherCopyEntries(values.lineEntries, isGeneratedAccountingEntry).length > 0
    ) {
      toast.error(`The next check of Request for Payment ${request.transactionNo} has a different Check Date. Pay it in a separate voucher.`);
      return;
    }

    const scheduledCheckDate = schedule ? { checkDate: schedule.dueDate } : {};
    const requestPaymentMethod = paymentTypeRecords.some((record) => record.paymentType === request.paymentTypeName) ? request.paymentTypeName ?? "" : "";
    setValues((current) => {
      const existingEditableEntries = getEditablePaymentVoucherCopyEntries(current.lineEntries, isGeneratedAccountingEntry);
      const mergedEntries = existingEditableEntries.length > 0 ? [...existingEditableEntries, ...copiedEntries] : copiedEntries;
      const nextAmount = getDisbursementVoucherCopiedDisburseAmount(mergedEntries);
      const nextPaymentMethod = requestPaymentMethod || current.paymentMethod || "";
      const isPaymentMethodChanged = nextPaymentMethod !== current.paymentMethod;
      const isCheck =
        paymentTypeRecords.find((record) => record.paymentType === nextPaymentMethod)?.type === "Check" ||
        nextPaymentMethod.trim().toLowerCase().includes("check");
      const payee = request.partyName || current.paymentDetails.payee || "";
      return {
        ...current,
        amount: nextAmount.toFixed(2),
        currency: (request.currency as VoucherCurrency) || current.currency || "PHP",
        exchangeRate: String(request.exchangeRate || current.exchangeRate || "1.00"),
        lineEntries: createAutomaticEntriesForPayment(mergedEntries, { paymentMethod: nextPaymentMethod }),
        partyCode: request.partyCode || current.partyCode || "",
        partyName: request.partyName || current.partyName || "",
        paymentMethod: nextPaymentMethod,
        paymentDetails: isPaymentMethodChanged
          ? {
              ...current.paymentDetails,
              ...scheduledCheckDate,
              checkStatus: "",
              checkNo:
                isCheck && selectedBankAccount
                  ? suggestCheckNo(selectedBankAccount)
                  : "",
              isMultiCheckNumber: false,
              payee,
              paymentReferenceNo: "",
              transferAccountName: "",
              transferAccountNo: "",
              transferTo: "",
              transferToBank: "",
            }
          : { ...current.paymentDetails, ...scheduledCheckDate, payee },
        projectCode: request.projectCode || current.projectCode || "",
        projectName: request.projectName || current.projectName || "",
        costCenter: request.projectCode || current.projectCode || current.costCenter,
        sourceModule: "REQUEST_FOR_PAYMENT",
        remarks: request.remarks || current.remarks || `Payment for ${request.transactionNo}`,
        taxDetails: createTaxDetails(nextAmount, "0%"),
        taxRate: "0%",
        voucherReferenceNo: mergeUniqueTextValues(current.voucherReferenceNo, [getRequestForPaymentVoucherReference(request)]),
      };
    });
    setErrors((current) => ({ ...current, amount: undefined, lineEntries: undefined, partyCode: undefined, partyName: undefined, voucherReferenceNo: undefined }));
    const requestBalance = Number(request.availableAmount) || 0;
    toast.success(
      paymentAmount && paymentAmount < requestBalance
        ? `Copied Request for Payment ${request.transactionNo}: paying ${formatAmount(paymentAmount)} of ${formatAmount(requestBalance)}.`
        : `Copied Request for Payment ${request.transactionNo}.`,
    );
  }

  useEffect(() => {
    if (
      mode !== DisbursementVoucherActionModes.Add ||
      !sourceRfpId ||
      !requestForPaymentCandidatesQuery.isSuccess ||
      requestForPaymentCandidatesQuery.isFetching ||
      autoCopiedRfpIdRef.current === sourceRfpId
    )
      return;
    autoCopiedRfpIdRef.current = sourceRfpId;
    const source = rfpCopyFromCandidates.find((candidate) => candidate.id === sourceRfpId);
    if (!source) {
      toast.error("This Request for Payment is not available for a Disbursement Voucher. It may be paid already, not approved, or paid by another voucher type.");
      return;
    }
    // Same as the Copy From dialog's RFP branch, plus the partial amount the hand-off asked for.
    draft.suspend();
    copyFromRequestForPayment(source, sourceRfpAmount);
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
    const copiedEntries: DisbursementLineEntry[] = selectedPcrs.flatMap((pcr) => {
      const refId = `PCR:${pcr.transactionNo}`;
      const sourceDetails = pcr.details && pcr.details.length > 0 ? pcr.details : [];
      const ratio = getPaymentVoucherCopyRatio(pcr);

      if (sourceDetails.length === 0) {
        const disburseAmount = roundHydratedDisbursementVoucherAmount(Number(pcr.availableAmount) || 0);
        const particulars = pcr.remarks || `Payment for PCR ${pcr.transactionNo}`;
        return [
          createBlankDisbursementLineEntry({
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
        const disburseAmount = scalePaymentVoucherCopyAmount(detail.netPayableAmount, ratio, roundHydratedDisbursementVoucherAmount);
        if (disburseAmount <= 0) return [];
        const grossAmount = scalePaymentVoucherCopyAmount(detail.amount, ratio, roundHydratedDisbursementVoucherAmount);
        const storedVatPercent = getHydratedDisbursementVoucherVatPercent({
          vatPercent: detail.vatPercent,
          vatType: detail.vatType,
        });
        const vatRate = detail.vatType ? getVatRateFromCode(detail.vatType, taxCodes) : "0%";
        const vatPercent = storedVatPercent || getVatPercentFromRate(vatRate);
        const storedEwtPercent = getHydratedDisbursementVoucherEwtPercent({
          atcPercent: detail.atcRate,
          atcCode: detail.atcCode,
        });
        const copiedAtcTax = taxCodes.find((tax) => tax.id === String(detail.atcId ?? ""));
        const atcPercent = storedEwtPercent || (copiedAtcTax ? parsePercentage(copiedAtcTax.taxRate) : detail.atcCode ? getEwtPercentFromCode(detail.atcCode, taxCodes) : 0);
        const copiedTaxDetails = {
          ...createTaxDetails(grossAmount, `${vatPercent}%`),
          amount: disburseAmount,
          grossAmount,
          netAmount: scalePaymentVoucherCopyAmount(detail.netOfVatAmount, ratio, roundHydratedDisbursementVoucherAmount),
          vatCode: detail.vatType || "",
          vatType: detail.vatType || "",
          vatPercent,
          vatAmount: scalePaymentVoucherCopyAmount(detail.vatAmount, ratio, roundHydratedDisbursementVoucherAmount),
          atcCode: detail.atcCode || "",
          atcTreatment: detail.atcTreatment ?? (detail.atcCode ? "Inclusive" : "None"),
          atcPercent,
          atcAmount: scalePaymentVoucherCopyAmount(detail.atcAmount, ratio, roundHydratedDisbursementVoucherAmount),
        };
        const responsibilityCenter = detail.responsibilityCenter || pcr.projectCode || pcr.projectName || "";
        const particulars = detail.particulars || "";
        const expenseAccount = getHistoricalReplenishmentAccount(detail) ?? findReplenishmentDetailExpenseAccount(defaultAccounts, detail.disbursementType);

        return createBlankDisbursementLineEntry({
        source: { pettyCashReplenishmentId: pcr.id },
          accountCode: expenseAccount.accountCode,
          accountName: expenseAccount.accountName,
          disbursementType: detail.disbursementType || "",
          credit: 0,
          debit: disburseAmount,
          atcCode: detail.atcCode || "",
          atcId: detail.atcId ?? undefined,
          particulars,
          partyCode: detail.supplierCode || pcr.partyCode,
          partyName: detail.supplierName || pcr.partyName,
          refId,
          remarks: detail.particulars || "",
          responsibilityCenter,
          status: BalancedEntryStatus,
          taxDetails: {
            ...copiedTaxDetails,
            amount: disburseAmount,
            grossAmount,
            refId,
            responsibilityCenter,
          },
          taxRate: `${vatPercent}%`,
          vatType: detail.vatType || "",
        });
      });
    });

    setValues((current) => {
      const existingEditableEntries = getEditablePaymentVoucherCopyEntries(current.lineEntries, isGeneratedAccountingEntry);
      const mergedEntries = existingEditableEntries.length > 0 ? [...existingEditableEntries, ...copiedEntries] : copiedEntries;
      const automaticEntries = createAutomaticEntriesForPayment(mergedEntries);
      const nextAmount = getDisbursementVoucherCopiedDisburseAmount(mergedEntries);

      return {
        ...current,
        amount: nextAmount.toFixed(2),
        costCenter: current.projectCode || firstPcr.projectCode || firstPcr.projectName || current.costCenter,
        currency: (firstPcr.currency as VoucherCurrency) || current.currency || "PHP",
        exchangeRate: String(firstPcr.exchangeRate || current.exchangeRate || "1.00"),
        lineEntries: automaticEntries,
        partyCode: current.partyCode || firstPcr.partyCode || "",
        partyName: current.partyName || firstPcr.partyName || "",
        paymentDetails: {
          ...current.paymentDetails,
          payee: current.paymentDetails.payee || firstPcr.partyName || "",
        },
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
        taxDetails: createTaxDetails(nextAmount, "0%"),
        taxRate: "0%",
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
    const copiedEntries: DisbursementLineEntry[] = selectedRfrs.flatMap((rfr) => {
      const refId = `RFR:${rfr.transactionNo}`;
      const sourceDetails = rfr.details && rfr.details.length > 0 ? rfr.details : [];
      const ratio = getPaymentVoucherCopyRatio(rfr);

      if (sourceDetails.length === 0) {
        const disburseAmount = roundHydratedDisbursementVoucherAmount(Number(rfr.availableAmount) || 0);
        const particulars = rfr.remarks || `Payment for RFR ${rfr.transactionNo}`;
        return [
          createBlankDisbursementLineEntry({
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
        const disburseAmount = scalePaymentVoucherCopyAmount(detail.disburseAmount, ratio, roundHydratedDisbursementVoucherAmount);
        if (disburseAmount <= 0) return [];
        const grossAmount = scalePaymentVoucherCopyAmount(detail.amount, ratio, roundHydratedDisbursementVoucherAmount);
        const storedVatPercent = getHydratedDisbursementVoucherVatPercent({
          vatPercent: detail.vatPercent,
          vatType: detail.vatType,
        });
        const vatRate = detail.vatType ? getVatRateFromCode(detail.vatType, taxCodes) : "0%";
        const vatPercent = storedVatPercent || getVatPercentFromRate(vatRate);
        const storedEwtPercent = getHydratedDisbursementVoucherEwtPercent({
          atcPercent: detail.atcRate,
          atcCode: detail.atcCode,
        });
        const copiedAtcTax = taxCodes.find((tax) => tax.id === String(detail.atcId ?? ""));
        const atcPercent = storedEwtPercent || (copiedAtcTax ? parsePercentage(copiedAtcTax.taxRate) : detail.atcCode ? getEwtPercentFromCode(detail.atcCode, taxCodes) : 0);
        const copiedTaxDetails = {
          ...createTaxDetails(grossAmount, `${vatPercent}%`),
          amount: disburseAmount,
          grossAmount,
          netAmount: scalePaymentVoucherCopyAmount(detail.netOfVatAmount, ratio, roundHydratedDisbursementVoucherAmount),
          vatCode: detail.vatType || "",
          vatType: detail.vatType || "",
          vatPercent,
          vatAmount: scalePaymentVoucherCopyAmount(detail.vatAmount, ratio, roundHydratedDisbursementVoucherAmount),
          atcCode: detail.atcCode || "",
          atcTreatment: detail.atcTreatment ?? (detail.atcCode ? "Inclusive" : "None"),
          atcPercent,
          atcAmount: scalePaymentVoucherCopyAmount(detail.atcAmount, ratio, roundHydratedDisbursementVoucherAmount),
        };
        const responsibilityCenter = detail.responsibilityCenter || rfr.projectCode || rfr.projectName || "";
        const particulars = detail.particulars || "";
        const expenseAccount = getHistoricalReplenishmentAccount(detail) ?? findReplenishmentDetailExpenseAccount(defaultAccounts, detail.disbursementType);

        return createBlankDisbursementLineEntry({
        source: { revolvingFundReplenishmentId: rfr.id },
          accountCode: expenseAccount.accountCode,
          accountName: expenseAccount.accountName,
          disbursementType: detail.disbursementType || "",
          credit: 0,
          debit: disburseAmount,
          atcCode: detail.atcCode || "",
          atcId: detail.atcId ?? undefined,
          particulars,
          partyCode: detail.supplierCode || rfr.partyCode,
          partyName: detail.supplierName || rfr.partyName,
          refId,
          remarks: detail.particulars || "",
          responsibilityCenter,
          status: BalancedEntryStatus,
          taxDetails: {
            ...copiedTaxDetails,
            amount: disburseAmount,
            grossAmount,
            refId,
            responsibilityCenter,
          },
          taxRate: `${vatPercent}%`,
          vatType: detail.vatType || "",
        });
      });
    });

    setValues((current) => {
      const existingEditableEntries = getEditablePaymentVoucherCopyEntries(current.lineEntries, isGeneratedAccountingEntry);
      const mergedEntries = existingEditableEntries.length > 0 ? [...existingEditableEntries, ...copiedEntries] : copiedEntries;
      const automaticEntries = createAutomaticEntriesForPayment(mergedEntries);
      const nextAmount = getDisbursementVoucherCopiedDisburseAmount(mergedEntries);

      return {
        ...current,
        amount: nextAmount.toFixed(2),
        costCenter: current.projectCode || firstRfr.projectCode || firstRfr.projectName || current.costCenter,
        currency: (firstRfr.currency as VoucherCurrency) || current.currency || "PHP",
        exchangeRate: String(firstRfr.exchangeRate || current.exchangeRate || "1.00"),
        lineEntries: automaticEntries,
        partyCode: current.partyCode || firstRfr.partyCode || "",
        partyName: current.partyName || firstRfr.partyName || "",
        paymentDetails: {
          ...current.paymentDetails,
          payee: current.paymentDetails.payee || firstRfr.partyName || "",
        },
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
        taxDetails: createTaxDetails(nextAmount, "0%"),
        taxRate: "0%",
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
    const copiedPaymentMethods = [...new Set(selectedAdvances.map((advance) => advance.paymentMethod?.trim()).filter(Boolean))];
    const selectionError = validatePaymentVoucherCopySelection({
      allowMixedParties: true,
      copiedReferences: copiedApvReferences,
      duplicateMessage: "The selected Employee Advance has already been added.",
      sourceKey: "cashAdvanceId",
      getReferencePrefix: (advance) => advance.referencePrefix,
      mixedCurrencyMessage: (currency) => `All selected Employee Advances must have the same Currency ("${currency}").`,
      mixedPartyMessage: (partyName) => `All selected Employee Advances must belong to the same Party ("${partyName}").`,
      prefix: PaymentVoucherCopyPrefixes.CashAdvance,
      records: selectedAdvances,
    });
    if (selectionError) {
      toast.error(selectionError);
      return;
    }

    const firstAdvance = selectedAdvances[0];
    const advanceReferences = selectedAdvances.map((advance) => `${advance.referencePrefix}:${advance.transactionNo}`);
    const copiedEntries: DisbursementLineEntry[] = selectedAdvances.map((advance) => {
      const refId = getCashAdvanceVoucherCopyReference(advance);
      const disburseAmount = Number(advance.availableAmount) || 0;
      const particulars = advance.details[0]?.particulars?.trim() || advance.remarks?.trim() || "";

      return createBlankDisbursementLineEntry({
        source: { cashAdvanceId: advance.id },
        copiedFrom: "Cash Advance",
        cashAdvanceAvailableAmount: disburseAmount,
        disbursementTypeId: advance.details[0]?.disbursementTypeId || "",
        disbursementType: advance.details[0]?.disbursementType || "",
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
      const existingEditableEntries = getEditablePaymentVoucherCopyEntries(current.lineEntries, isGeneratedAccountingEntry);
      const mergedEntries = existingEditableEntries.length > 0 ? [...existingEditableEntries, ...copiedEntries] : copiedEntries;
      const copiedPaymentType = paymentTypeRecords.find((record) => record.paymentType.trim().toLowerCase() === copiedPaymentMethods[0]?.trim().toLowerCase());
      const copiedPaymentMethod = copiedPaymentMethods.length === 1 && !isCashPaymentClassification(copiedPaymentType?.type)
        ? copiedPaymentMethods[0]
        : "";
      const paymentMethod = copiedPaymentMethod || current.paymentMethod;
      const fromBankAccount = bankAccounts.find((account) => account.id === firstAdvance.fromBankId) ?? null;
      const paymentType = paymentTypeRecords.find((record) => record.paymentType === paymentMethod);
      const checkNo = fromBankAccount && isCheckPaymentType(paymentMethod, paymentType) && !current.paymentDetails.isMultiCheckNumber
        ? (current.paymentDetails.bankAccountCode === fromBankAccount.accountCode ? current.paymentDetails.checkNo : "") ||
          suggestCheckNo(fromBankAccount)
        : current.paymentDetails.checkNo;
      const automaticEntries = createAutomaticEntriesForPayment(mergedEntries, { paymentMethod, bankAccount: fromBankAccount });
      const nextAmount = getDisbursementVoucherCopiedDisburseAmount(mergedEntries);
      const nextPartyName = current.partyName || firstAdvance.partyName || "";

      return {
        ...current,
        amount: nextAmount.toFixed(2),
        costCenter: current.projectCode || firstAdvance.projectCode || firstAdvance.projectName || current.costCenter,
        currency: firstAdvance.currency || current.currency || "PHP",
        exchangeRate: String(firstAdvance.exchangeRate || current.exchangeRate || "1.00"),
        lineEntries: automaticEntries,
        partyCode: current.partyCode || firstAdvance.partyCode || "",
        partyName: nextPartyName,
        paymentMethod,
        paymentDetails: {
          ...current.paymentDetails,
          checkNo,
          payee: current.paymentDetails.payee || nextPartyName,
          ...(fromBankAccount ? {
            bankAccountCode: fromBankAccount.accountCode, bankAccountName: fromBankAccount.accountName,
            bankAccountNo: fromBankAccount.accountNo, bankAccountTitle: fromBankAccount.accountTitle,
            bankBranch: fromBankAccount.branch, bankName: fromBankAccount.bankName,
          } : {}),
          transferToBank: firstAdvance.toBank || current.paymentDetails.transferToBank,
          transferAccountNo: firstAdvance.toAccountNo || current.paymentDetails.transferAccountNo,
        },
        projectCode: current.projectCode || firstAdvance.projectCode || "",
        projectName: current.projectName || firstAdvance.projectName || "",
        sourceModule: "EMPLOYEE_ADVANCE",
        remarks: Array.from(new Set(selectedAdvances.map((advance) => advance.remarks?.trim()).filter(Boolean))).join("; ") || current.remarks,
        taxDetails: createTaxDetails(nextAmount, "0%"),
        taxRate: "0%",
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
    toast.success(`Copied ${transactionCount} Employee Advance${transactionCount > 1 ? "s" : ""}.`);
  }

  function copyFromFund(fund: FundReference) {
    if (values.lineEntries.some((entry) => Number(entry.debit) > 0 || Number(entry.credit) > 0)) {
      toast.error("Create a separate voucher for a fund payment.");
      return;
    }
    const purpose = getFundSourcePurpose(fund);
    const particulars = `${purpose === "ESTABLISHMENT" ? "Establishment" : "Increase"} of ${fund.fundName}`;
    const amount = fund.remainingFundingAmount ?? 0;
    const entry = createBlankDisbursementLineEntry({
      copiedFrom: "Fund",
      accountCode: fund.fundAccount.code, accountName: fund.fundAccount.title,
      credit: 0, debit: amount, particulars, partyCode: fund.custodian.code, partyName: fund.custodian.name,
      refId: fund.fundCode, remarks: particulars, responsibilityCenter: fund.responsibilityCenter.name, responsibilityCenterId: fund.responsibilityCenter.id, status: BalancedEntryStatus,
      taxDetails: { ...createTaxDetails(amount, "0%"), amount, grossAmount: amount, refId: fund.fundCode }, taxRate: "0%", vatType: "",
    });
    setValues((current) => ({
      ...current, lineEntries: createAutomaticEntriesForPayment([entry], { paymentMethod: current.paymentMethod }),
      currency: fund.currencyCode, partyCode: fund.custodian.code, partyName: fund.custodian.name,
      sourceModule: "FUND", fundId: fund.id, fundSourcePurpose: purpose, remarks: particulars,
      projectCode: current.projectCode || fund.project?.code || "",
      projectName: current.projectName || fund.project?.name || "",
      costCenter: current.projectCode || fund.project?.code || current.costCenter,
    }));
    toast.success(`${fund.fundName} copied successfully. Remaining authorized amount: ${formatAmount(amount)}.`);
  }

  function copyFromCashAdvanceReimbursement(selected: CashAdvanceSettlementCandidate[]) {
    if (selected.length !== 1 || values.lineEntries.some((entry) => !isGeneratedAccountingEntry(entry) && (Number(entry.debit) > 0 || Number(entry.credit) > 0))) {
      toast.error("Create a separate voucher for one Cash Advance reimbursement.");
      return;
    }
    const advance = selected[0];
    if (advance.blockedReason) {
      toast.error(advance.blockedReason);
      return;
    }
    if (!advance.journalVoucherNo || advance.employeePayableAmount === undefined) {
      toast.error("Copy a posted Cash Advance liquidation Journal Voucher for reimbursement.");
      return;
    }
    const amount = advance.availableAmount;
    const remarks = advance.remarks ?? "";
    const refId = advance.transactionNo;
    const entry = createBlankDisbursementLineEntry({
      copiedFrom: "Cash Advance Reimbursement",
      cashAdvanceAvailableAmount: amount,
      accountCode: advance.accountCode, accountName: advance.accountTitle,
      disbursementTypeId: advance.disbursementTypeId ?? "", disbursementType: advance.disbursementTypeName ?? "",
      debit: amount, particulars: remarks, partyCode: advance.partyCode, partyName: advance.partyName,
      refId, remarks, status: BalancedEntryStatus,
      taxDetails: { ...createTaxDetails(amount, "0%"), refId },
    });
    setValues((current) => {
      const checkPaymentTypes = paymentTypeRecords.filter((record) => record.type === "Check" && record.status === "Active");
      const checkPaymentType = checkPaymentTypes.find((record) => record.paymentType === current.paymentMethod) ?? checkPaymentTypes[0];
      const paymentMethod = checkPaymentType?.paymentType ?? "";
      const lineEntries = createAutomaticEntriesForPayment([entry], { paymentMethod });
      return {
        ...current, amount: amount.toFixed(2), currency: advance.currency, exchangeRate: String(advance.exchangeRate),
        lineEntries, partyCode: advance.partyCode, partyName: advance.partyName,
        paymentMethod, paymentDetails: { ...current.paymentDetails, payee: advance.partyName },
        sourceModule: "CASH_ADVANCE_REIMBURSEMENT", cashAdvanceReimbursementId: advance.id, voucherReferenceNo: `JV:${advance.journalVoucherNo}`,
        projectName: current.projectName || advance.projectName || "",
        projectCode: current.projectCode || advance.projectCode || "",
        costCenter: current.costCenter || advance.projectCode || "",
        remarks, taxDetails: createTaxDetails(amount, "0%"), taxRate: "0%",
      };
    });
    toast.success(`Copied ${advance.journalVoucherNo} for reimbursement.`);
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
    const copiedEntries: DisbursementLineEntry[] = selectedAtsRecords.flatMap((ats) => {
      const refId = `ATS:${ats.transactionNo}`;
      const sourceDetails = ats.details && ats.details.length > 0 ? ats.details : [];

      return sourceDetails.map((detail) => {
        const disburseAmount = Number(detail.consumptionAmount || detail.amount || ats.availableAmount || 0);
        const particulars = detail.particulars || ats.remarks || `Payment for ATS ${ats.transactionNo}`;

        return createBlankDisbursementLineEntry({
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
      const existingEditableEntries = getEditablePaymentVoucherCopyEntries(current.lineEntries, isGeneratedAccountingEntry);
      const mergedEntries = existingEditableEntries.length > 0 ? [...existingEditableEntries, ...copiedEntries] : copiedEntries;
      const automaticEntries = createAutomaticEntriesForPayment(mergedEntries);
      const nextAmount = getDisbursementVoucherCopiedDisburseAmount(mergedEntries);

      return {
        ...current,
        amount: nextAmount.toFixed(2),
        costCenter: current.projectCode || firstAts.projectCode || firstAts.projectName || current.costCenter,
        currency: (firstAts.currency as VoucherCurrency) || current.currency || "PHP",
        exchangeRate: String(firstAts.exchangeRate || current.exchangeRate || "1.00"),
        lineEntries: automaticEntries,
        partyCode: current.partyCode || firstAts.partyCode || "",
        partyName: current.partyName || firstAts.partyName || "",
        paymentDetails: {
          ...current.paymentDetails,
          payee: current.paymentDetails.payee || firstAts.partyName || "",
        },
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
        taxDetails: createTaxDetails(nextAmount, "0%"),
        taxRate: "0%",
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

  useCashProcessAssistantPrefill("DV", mode === DisbursementVoucherActionModes.Add, setValues, applyDisbursementVoucherTransactionPrefill);
  return {
    cashAdvanceReleaseGuard,
    discardDraft,
    hasDiscardableChanges: isDirty,
    saveDraft: draft.saveDraft,
    bankAccounts,
    chartAccounts: chartAccountsQuery.data ?? [],
    chartAccountOptions: accountOptionsQuery.data ?? [],
    copyFromRecords,
    isCopyFromLoading: copyFromQueries.some((query) => query.isFetching),
    refreshCopyFromRecords: () => Promise.all(copyFromQueries.map((query) => query.refetch())),
    currentStatus,
    currencyOptions: transactionCurrency.currencyOptions,
    defaultAccounts,
    defaultAccountStore,
    errors,
    existingVoucher,
    isBankAccountsDrawerOpen,
    isDisbursementTypeDrawerOpen,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    isPartyNameDrawerOpen,
    isPaymentTypeDrawerOpen,
    isProjectNameDrawerOpen,
    isReadonly,
    isTransactionNumberReadonly: isReadonly || !isTransactionNumberManual,
    isRecordMissing,
    isReportPreviewOpen,
    isSubmitting,
    isResponsibilityCenterDrawerOpen,
    mode,
    partyOptions,
    partyStore,
    paymentTypeOptions,
    paymentTypeStore,
    paymentTypeRecords,
    projectOptions,
    projectStore,
    responsibilityCenterOptions,
    responsibilityCenterStore,
    returnLink: isRecordMissing ? DisbursementVoucherLink : returnLink,
    sourceApvId,
    sourceApvNo,
    sourcePcrId,
    sourceCaNo,
    sourceRfrId,
    sourceRfpId,
    sourcePurchaseOrderId,
    sourcePurchaseOrderNo,
    sourcePurchaseRequestId,
    sourcePurchaseRequestNo,
    selectedBankAccount,
    selectedPaymentTypeRecord,
    selectedTransaction,
    taxCodes,
    totalCredit,
    totalDebit,
    values,
    bankAccountsStore,
    handleAddEntries,
    handleBankAccountChange,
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
    handlePaymentTypeChange,
    handlePartyChange,
    handleRemoveEntry,
    handleReplaceLineEntries,
    handleSubmit,
    handleUpdateEntry,
    handleUpdateEntryFields,
    handleUpdateStatus,
    setIsBankAccountsDrawerOpen,
    setIsDisbursementTypeDrawerOpen,
    setIsPartyNameDrawerOpen,
    setIsPaymentTypeDrawerOpen,
    setIsProjectNameDrawerOpen,
    setIsReportPreviewOpen,
    handleCloseResponsibilityCenterDrawer,
    cancelDisbursementVoucherSubmit,
    confirmDisbursementVoucherSubmit,
    pendingSubmitStatus: pendingSubmitValues?.status ?? null,
    requestDisbursementVoucherSubmit,
    validateDisbursementVoucherSubmit,
    saveForWorkflow,
    updateField,
    updatePaymentDetails,
  };
}

function isCheckPaymentType(paymentMethod: string, paymentTypeRecord?: { type?: string } | null) {
  return paymentTypeRecord?.type === "Check" || paymentMethod.trim().toLowerCase().includes("check");
}

function getUsedCheckNumbersForBank(
  vouchers: DisbursementVoucherRecord[],
  bankAccountCode: string,
  issuedCheckNumbers: UsedBankCheckNumbers,
) {
  const usedCheckNumbers = new Set<string>(issuedCheckNumbers.byAccountCode.get(bankAccountCode));

  for (const voucher of vouchers) {
    if (voucher.paymentDetails?.bankAccountCode !== bankAccountCode) {
      continue;
    }

    const paymentCheckNo = voucher.paymentDetails?.checkNo?.trim();
    if (paymentCheckNo) {
      usedCheckNumbers.add(getCheckNumberKey(paymentCheckNo));
    }

    for (const entry of voucher.lineEntries) {
      const entryCheckNo = entry.checkNo?.trim();
      if (entryCheckNo) {
        usedCheckNumbers.add(getCheckNumberKey(entryCheckNo));
      }
    }
  }

  return usedCheckNumbers;
}

function applyGeneratedMultiCheckNumbers(
  entries: DisbursementLineEntry[],
  bankAccount: DisbursementVoucherBankAccount,
  usedCheckNumbers: Set<string>,
) {
  const checkNoByDisbursementId = new Map<string, string>();
  const reservedCheckNumbers = new Set(usedCheckNumbers);

  return entries.map((entry) => {
    if (isGeneratedAccountingEntry(entry) || (entry.checkNo ?? "").trim()) {
      if (entry.checkNo?.trim()) {
        reservedCheckNumbers.add(getCheckNumberKey(entry.checkNo));
      }
      return entry;
    }

    const existingCheckNo = checkNoByDisbursementId.get(entry.id);
    const checkNo = existingCheckNo ?? createCheckNumberFromBank(bankAccount, reservedCheckNumbers);

    if (!checkNo) {
      return entry;
    }

    checkNoByDisbursementId.set(entry.id, checkNo);
    reservedCheckNumbers.add(getCheckNumberKey(checkNo));
    return {
      ...entry,
      checkNo,
    };
  });
}

function getOptionalText(value: unknown) {
  return typeof value === "string" ? value : "";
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

function shouldEntryRemarksFollowHeader(entry: DisbursementLineEntry, previousHeaderRemarks: string) {
  const normalizedEntryRemarks = (entry.particulars || entry.remarks || "").trim();
  const normalizedHeaderRemarks = previousHeaderRemarks.trim();
  const normalizedCreatedRemarks = entry.accountName.trim();

  return (
    normalizedEntryRemarks === "" ||
    normalizedEntryRemarks === normalizedCreatedRemarks ||
    (normalizedHeaderRemarks !== "" && normalizedEntryRemarks === normalizedHeaderRemarks)
  );
}

function clearAccountingGridSession() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(CashDisbursementAccountingGridSessionStorageKey);
  }
}

type ReplenishmentExpenseAccountSource = {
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

function isActivePostingChartAccount(accounts: ChartAccount[], accountCode?: string | null): boolean {
  const normalizedCode = accountCode?.trim();
  if (!normalizedCode) return false;

  return accounts.some((account) =>
    (account.accountNumber === normalizedCode &&
      account.status === AccountStatuses.Active &&
      account.accountLevel === "SPECIFIC" &&
      account.isPostingAccount) ||
    isActivePostingChartAccount(account.children ?? [], normalizedCode),
  );
}

function findReplenishmentDetailExpenseAccount(
  defaultAccounts: ReplenishmentExpenseAccountSource[],
  disbursementType?: string | null,
) {
  const normalizedType = disbursementType?.trim().toLowerCase() ?? "";
  const matchedType = normalizedType
    ? defaultAccounts.find(
        (account) =>
          account.status === AccountStatuses.Active &&
          account.type === "EXPENSE" &&
          [account.disbursementTypeName, account.description].some((value) => value?.trim().toLowerCase() === normalizedType),
      )
    : undefined;
  const expenseAccount = matchedType?.generatedAccounts.find((account) => account.role === "EXPENSE" && account.status === "ACTIVE");

  return {
    accountCode: expenseAccount?.accountCode ?? "",
    accountName: expenseAccount?.accountTitle ?? disbursementType?.trim() ?? "Expense",
  };
}

function getDisbursementVoucherCopiedDisburseAmount(entries: DisbursementLineEntry[]) {
  return getPaymentVoucherCopiedDisburseAmount(entries, isGeneratedAccountingEntry, roundHydratedDisbursementVoucherAmount);
}

function loadAssistantDisbursementVoucherPrefill(): AiAssistantDisbursementVoucherPrefill | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = window.localStorage.getItem(AiAssistantDisbursementVoucherPrefillStorageKey);

    return stored ? (JSON.parse(stored) as AiAssistantDisbursementVoucherPrefill) : null;
  } catch {
    return null;
  }
}

function clearAssistantDisbursementVoucherPrefill() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(AiAssistantDisbursementVoucherPrefillStorageKey);
  }
}

function applyAssistantDisbursementVoucherPrefill(
  values: DisbursementVoucherFormValues,
  prefill: AiAssistantDisbursementVoucherPrefill | null,
): DisbursementVoucherFormValues {
  if (!prefill) {
    return values;
  }

  const projectCode = prefill.projectCode?.trim() || "";
  const projectName = prefill.projectName?.trim() || "";
  const centerName = prefill.responsibilityCenterName?.trim() || "";

  return {
    ...values,
    partyCode: prefill.partyCode?.trim() || values.partyCode,
    partyName: prefill.partyName?.trim() || values.partyName,
    paymentMethod: prefill.paymentMethod?.trim() || values.paymentMethod,
    remarks: prefill.purpose?.trim() || values.remarks,
    ...(projectName ? { projectName, projectCode: projectCode || values.projectCode, costCenter: projectCode || values.costCenter } : {}),
    lineEntries: prefill.expenseLines?.length
      ? ensureDisbursementLineEntries(
          createDisbursementVoucherAssistantExpenseLines(prefill.expenseLines, {
            partyCode: prefill.partyCode?.trim() || values.partyCode,
            partyName: prefill.partyName?.trim() || values.partyName,
            responsibilityCenter: centerName,
            responsibilityCenterId: prefill.responsibilityCenterId,
          }),
        )
      : centerName
      ? values.lineEntries.map((entry) => ({
          ...entry,
          responsibilityCenter: centerName,
          responsibilityCenterId: prefill.responsibilityCenterId || entry.responsibilityCenterId,
          taxDetails: { ...entry.taxDetails, responsibilityCenter: centerName },
        }))
      : values.lineEntries,
    paymentDetails: {
      ...values.paymentDetails,
      payee: prefill.partyName?.trim() || values.paymentDetails.payee,
    },
  };
}
