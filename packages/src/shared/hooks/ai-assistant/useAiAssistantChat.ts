"use client";

import { PurchaseJournalHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { CashAdvanceAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { RequestForPaymentAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import {
  fetchRequestForPaymentVoucherCandidates,
  RequestForPaymentVoucherSourceQueryKeys,
  type RequestForPaymentVoucherCandidate,
} from "@gr8books/frontend/products/books/services/cash-disbursement/request-for-payment/RequestForPaymentVoucherSourceService";
import { createRequestForPaymentVoucherQuery } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentProcessData";
import { createRequestForPaymentAssistantDisbursementTypeOptions } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentAssistantPrefillData";
import { fetchDisbursementTypeLookupOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/disbursement-type/DisbursementTypeLookupApi";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { AcknowledgementReceiptAssistant } from "@gr8books/frontend/products/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptAssistantData";
import { CollectionReceiptAssistant } from "@gr8books/frontend/products/books/data/cash-receipt/collection-receipt/CollectionReceiptAssistantData";
import { OfficialReceiptAssistant } from "@gr8books/frontend/products/books/data/cash-receipt/official-receipt/OfficialReceiptAssistantData";
import { ProvisionalReceiptAssistant } from "@gr8books/frontend/products/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptAssistantData";
import { fetchProvisionalReceipts, mapApiProvisionalReceipt } from "@gr8books/frontend/products/books/services/cash-receipt/provisional-receipt/ProvisionalReceiptApi";
import { ProvisionalReceiptQueryKeys } from "@gr8books/frontend/products/books/services/cash-receipt/provisional-receipt/ProvisionalReceiptQueryKeys";
import type { CashReceiptAssistantConfig } from "@gr8books/frontend/products/books/types/cash-receipt/CashReceiptAssistantTypes";
import type { ProvisionalReceiptRecord } from "@gr8books/frontend/products/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import {
  fetchCashAdvanceCopyFromCandidates,
  fetchCashAdvanceSettlementCandidates,
  type CashAdvanceCopyFromCandidate,
  type CashAdvanceSettlementCandidate,
} from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { PettyCashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-voucher/PettyCashVoucherQueryKeys";
import { RevolvingFundQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/revolving-fund/RevolvingFundQueryKeys";
import { fetchCashAdvanceList } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import {
  describeCashAdvanceSettlement,
  type CashAdvanceAssistantSettlementAction,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceAssistantSettlementData";
import {
  describeFundProcess,
  NewFundVoucherActionValue,
  PettyCashFundProcess,
  type FundProcessConfig,
  type PettyCashAssistantAction,
} from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-voucher/PettyCashAssistantFundData";
import { RevolvingFundProcess } from "@gr8books/frontend/products/books/data/cash-disbursement/revolving-fund/RevolvingFundAssistantFundData";
import {
  fetchRevolvingFundCopyFromCandidates,
  fetchRevolvingFundList,
} from "@gr8books/frontend/products/books/services/cash-disbursement/revolving-fund/RevolvingFundApi";
import { fetchRevolvingFundReplenishmentCopyFromCandidates, fetchRevolvingFundReplenishmentList } from "@gr8books/frontend/products/books/services/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
import { RevolvingFundAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import {
  fetchFundBalance,
  fetchFundOptions,
  FundMaintenanceQueryKeys,
  type FundReference,
} from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import {
  fetchPettyCashVoucherCopyFromCandidates,
  fetchPettyCashVoucherList,
} from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-voucher/PettyCashVoucherApi";
import { getCountSettlementAmounts } from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundDocumentCopyFromData";
import { fetchPcfRfCountSheetList } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetApi";
import { fetchPettyCashReplenishmentCopyFromCandidates, fetchPettyCashReplenishmentList } from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentApi";
import { FundClassificationLabels, FundMaintenanceHref } from "@gr8books/frontend/products/books/constants/financial-maintenance/fund-maintenance/FundMaintenanceConstants";
import { PettyCashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import type { CashAdvanceRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { fetchDisbursementVoucherList } from "@gr8books/frontend/products/books/services/cash-disbursement/disbursement-voucher/DisbursementVoucherApi";
import { fetchCashAdvanceTypes, type CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";
import { useCashAdvanceMaintenanceAccess } from "@gr8books/frontend/products/books/hooks/financial-maintenance/useCashAdvanceMaintenanceAccess";
import { fetchCashVoucherList } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-voucher/CashVoucherApi";
import { fetchJournalVoucherPaymentSourceUsage } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import { isJournalVoucherPaymentSourceAvailable } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import {
  CashAdvanceTypeResponseDtoStatus,
  type FundMaintenanceControllerFindOptionsV1StatusesItem,
  PartyAccountingAccountOptionResponseDtoStatus,
  ResponsibilityCenterClassificationResponseDtoStatus,
  ResponsibilityCenterTypeResponseDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { fetchAccountsPayableVoucherPayableAccountOptions } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import type { AiAssistantPurchaseJournalPayableAccount } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import {
  AiAssistantFallbackErrorMessage,
  AiAssistantChatInputFocusDelayMs,
  AiAssistantChatScrollBottomThresholdPx,
  AiAssistantNavigationStartEvent,
} from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import {
  AiAssistantInitialMessages,
  LoadAiAssistantChatMessages,
  LoadAiAssistantChatOpenState,
  SaveAiAssistantPurchaseOrderPrefill,
  SaveAiAssistantDisbursementVoucherPrefill,
  SaveAiAssistantChatMessages,
  SaveAiAssistantChatOpenState,
  SaveAiAssistantTransactionPrefill,
  SaveAiAssistantCashVoucherPrefill,
  SaveAiAssistantCashAdvancePrefill,
  SaveAiAssistantRequestForPaymentPrefill,
  SaveAiAssistantPurchaseJournalPrefill,
  SaveAiAssistantPurchaseRequestPrefill,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import { DispatchAiAssistantAction } from "@gr8books/frontend/shared/services/ai-assistant/AiAssistantActionDispatcher";
import {
  AiAssistantAccentColorNames,
  getAiAssistantAccentColorLabel,
  parseAiAssistantPreferenceIntent,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantPreferenceIntentData";
import { useAccountPreferences } from "@gr8books/frontend/platform/hooks/account/useAccountPreferences";
import { SendAiAssistantMessage } from "@gr8books/frontend/shared/services/ai-assistant/AiAssistantApi";
import {
  DisbursementVoucherAddLink,
  DisbursementVoucherCopyFromTarget,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { AccountsPayableVoucherHref } from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import {
  PurchaseOrderHref,
  PurchaseOrderTypeOptions,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import {
  PurchaseRequestHref,
  PurchaseRequestTypeOptions,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import {
  ItemActiveStatus,
  ItemTypeOptions,
} from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { PaymentTypeStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/payment-type/PaymentTypeConstants";
import { PartyInformationActiveStatus } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { ProjectMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/project-maintenance/ProjectMaintenanceConstants";
import { ResponsibilityCenterStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/responsibility-center/ResponsibilityCenterConstants";
import {
  fetchPartyLookupOptions,
  fetchVendorLookupOptions,
} from "@gr8books/frontend/products/books/services/party-management/PartyLookupApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import {
  PartyInformationInitialFormValues,
  applyPartyDefaultAccountingAccounts,
  createPartyInformationRecord,
  getPartyDisplayName,
} from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { fetchPartyManagementAccountingOptions } from "@gr8books/frontend/products/books/services/party-management/PartyManagementApi";
import { PartyEntityTypeOptions } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import {
  getPartyManagementNumberSetup,
  getNextPartyCodePreview,
  isPartyCodeAutoGenerated,
} from "@gr8books/frontend/products/books/services/party-management/PartyManagementNumbering";
import { ItemInitialFormValues, createItemRecord } from "@gr8books/frontend/products/books/data/item-management/items/ItemManagementData";
import { ItemCategoryHref, ItemsHref } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import {
  UnitOfMeasurementHref,
  UnitOfMeasurementQuantityModeOptions,
} from "@gr8books/frontend/products/books/constants/item-management/unit-of-measurement/UnitOfMeasurementConstants";
import { createUnitOfMeasurementFormValues } from "@gr8books/frontend/products/books/data/item-management/unit-of-measurement/UnitOfMeasurementData";
import { createUnitOfMeasurement } from "@gr8books/frontend/products/books/services/item-management/unit-of-measurement/UnitOfMeasurementApi";
import { UnitOfMeasurementQueryKeys } from "@gr8books/frontend/products/books/services/item-management/unit-of-measurement/UnitOfMeasurementQueryKeys";
import { validateUnitOfMeasurementForm } from "@gr8books/frontend/products/books/validations/item-management/unit-of-measurement/UnitOfMeasurementValidation";
import type { UnitOfMeasurementFormValues } from "@gr8books/frontend/products/books/types/item-management/unit-of-measurement/UnitOfMeasurementTypes";
import { fetchItemCategoryOptions } from "@gr8books/frontend/products/books/services/item-management/item-category/ItemCategoryApi";
import {
  fetchItemUnitOptions,
  createItem,
  itemSaveError,
} from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementApi";
import {
  getItemNumberSetup,
  getNextItemCodePreview,
  isItemCodeAutoGenerated,
} from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementNumbering";
import { fetchPaymentTypes } from "@gr8books/frontend/products/books/services/financial-maintenance/payment-type/PaymentTypeApi";
import { PaymentTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/payment-type/PaymentTypeQueryKeys";
import {
  createResponsibilityCenter,
  fetchResponsibilityCenterClassifications,
  fetchResponsibilityCenterTypes,
  fetchResponsibilityCenters,
} from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import { ResponsibilityCenterInitialFormValues } from "@gr8books/frontend/products/books/data/financial-maintenance/responsibility-center/ResponsibilityCenterData";
import { validateResponsibilityCenterForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/responsibility-center/ResponsibilityCenterValidation";
import { ResponsibilityCenterQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterQueryKeys";
import { fetchJournalVoucherMaintenanceTypes } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { DisbursementVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/disbursement-voucher/DisbursementVoucherQueryKeys";
import { createPaymentVoucherMaintenanceTypeAccountOptions } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherMaintenanceTypeData";
import { fetchDisbursementTypes } from "@gr8books/frontend/products/books/services/financial-maintenance/disbursement-type/DisbursementTypeApi";
import { DisbursementTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/disbursement-type/DisbursementTypeQueryKeys";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import {
  applyAssistantDvDisbursementType,
  createAssistantDvLineDraft,
  formatAssistantDvLines,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantDvLineData";
import {
  formatAssistantGuidedSummary,
  getAssistantGuidedProgress,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantGuidedProgressData";
import { validateAssistantDvLineDrafts } from "@gr8books/frontend/shared/validations/ai-assistant/AiAssistantDvValidation";
import type {
  ResponsibilityCenter,
  ResponsibilityCenterFormValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import {
  fetchAccountsPayableVoucherCopyFromCandidates,
  fetchAccountsPayableVoucherPostingAccountOptions,
} from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import { ChartsOfAccountsHref } from "@gr8books/frontend/products/books/constants/financial-maintenance/charts-of-accounts/ChartsOfAccountsConstants";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import {
  createAssistantApvLineDraft,
  formatAssistantApvAmount,
  formatAssistantApvLines,
  getActiveAssistantApvAccounts,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantApvLineData";
import { validateAssistantApvForm, validateAssistantPjForm } from "@gr8books/frontend/shared/validations/ai-assistant/AiAssistantApvValidation";
import { AccountsPayableVoucherQueryKeys } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherQueryKeys";
import type { AccountsPayableVoucherCopyFromCandidate } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import { ItemManagementQueryKeys } from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementQueryKeys";
import { fetchPurchasableItemOptions } from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementApi";
import { PurchaseOrderQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderQueryKeys";
import { fetchPurchaseOrders } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderApi";
import { fetchPurchaseRequests } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestApi";
import { getPurchaseOrderUsedSourceNos } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { PurchaseRequestQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestQueryKeys";
import type { PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import { createProject, fetchProjectOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/project-maintenance/ProjectMaintenanceApi";
import { ProjectMaintenanceInitialFormValues } from "@gr8books/frontend/products/books/data/financial-maintenance/project-maintenance/ProjectMaintenanceData";
import { validateProjectMaintenanceForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/project-maintenance/ProjectMaintenanceValidation";
import { ProjectMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/project-maintenance/ProjectMaintenanceQueryKeys";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type {
  AiAssistantApvLineDraft,
  AiAssistantDvLineDraft,
  AiAssistantChatMessage,
  AiAssistantPurchaseRequestItemPrefill,
  AiAssistantSuggestedChoice,
} from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { PartyLookupOption } from "@gr8books/frontend/products/books/types/party-management/PartyLookupTypes";
import type { PartyInformationFormValues, PartyType } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { ItemFormValues, ItemType } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type {
  ProjectMaintenanceFormValues,
  ProjectMaintenanceLookupOption,
} from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import {
  describeCashAdvanceSettings,
  parseCashAdvanceSettingsIntent,
  type CashAdvanceAssistantSettingsTopic,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceAssistantSettingsData";
import { describeCashAdvanceProcess, parseCashAdvanceProcessIntent } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceAssistantProcessData";
import { CashAdvanceSettingsPermissionCode } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceSettingsConstants";
import { fetchCashAdvanceSettingsLayers } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettingsApi";
import { fetchModuleSettings } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";

const QuickStartChoices: AiAssistantSuggestedChoice[] = [
  { label: "List of Transactions", value: "prepare_purchase_documents", document: "choose_purchase_document" },
];

const GuidedDocuments = {
  PurchaseRequest: "purchase_request",
  PurchaseOrder: "purchase_order",
  AccountsPayableVoucher: "accounts_payable_voucher",
  DisbursementVoucher: "disbursement_voucher",
  PurchaseJournal: "purchase_journal",
  CashVoucher: "cash_voucher",
  CashAdvance: "cash_advance",
  CashAdvanceSettlement: "cash_advance_settlement",
  RequestForPayment: "request_for_payment",
  JournalVoucher: "journal_voucher",
  AcknowledgementReceipt: AcknowledgementReceiptAssistant.document,
  CollectionReceipt: CollectionReceiptAssistant.document,
  OfficialReceipt: OfficialReceiptAssistant.document,
  ProvisionalReceipt: ProvisionalReceiptAssistant.document,
  PettyCashVoucher: "petty_cash_voucher",
  PettyCashReplenishment: "petty_cash_replenishment",
  PettyCashFundStatus: "petty_cash_fund_status",
  RevolvingFund: "revolving_fund",
  RevolvingFundReplenishment: "revolving_fund_replenishment",
  RevolvingFundProcess: "revolving_fund_process",
} as const;

// Variants (settlement type, receipt type, fund steps) are asked after the click, so labels stay module names only.
const TransactionGroupChoices: Record<string, AiAssistantSuggestedChoice[]> = {
  cash_advance_group: [
    { label: "Cash Advance", value: "prepare_cash_advance", document: GuidedDocuments.CashAdvance },
    { label: "Cash Advance Settlement", value: "prepare_cash_advance_settlement", document: GuidedDocuments.CashAdvanceSettlement },
    // A direct reply, not a guided flow: handled in selectSuggestedChoice before startGuidedSession.
    { label: "Cash Advance Process", value: "check_cash_advance_process", document: "cash_advance_process" },
  ],
  petty_cash_group: [
    { label: "Petty Cash Voucher", value: "prepare_petty_cash_voucher", document: GuidedDocuments.PettyCashVoucher },
    { label: "Petty Cash Replenishment", value: "prepare_petty_cash_replenishment", document: GuidedDocuments.PettyCashReplenishment },
    { label: "Petty Cash Process", value: "check_petty_cash_fund", document: GuidedDocuments.PettyCashFundStatus },
  ],
  // Each receipt is its own module (products/books/data/cash-receipt/<receipt>/*AssistantData.ts).
  cash_receipt_group: [
    { label: "Acknowledgement Receipt", value: "prepare_acknowledgement_receipt", document: GuidedDocuments.AcknowledgementReceipt },
    { label: "Collection Receipt", value: "prepare_collection_receipt", document: GuidedDocuments.CollectionReceipt },
    { label: "Official Receipt", value: "prepare_official_receipt", document: GuidedDocuments.OfficialReceipt },
    { label: "Provisional Receipt", value: "prepare_provisional_receipt", document: GuidedDocuments.ProvisionalReceipt },
  ],
  revolving_fund_group: [
    { label: "Revolving Fund", value: "prepare_revolving_fund", document: GuidedDocuments.RevolvingFund },
    { label: "Revolving Fund Replenishment", value: "prepare_revolving_fund_replenishment", document: GuidedDocuments.RevolvingFundReplenishment },
    { label: "Revolving Fund Process", value: "check_revolving_fund", document: GuidedDocuments.RevolvingFundProcess },
  ],
};

const PurchaseDocumentChoices: AiAssistantSuggestedChoice[] = [
  { label: "Purchase Request", value: "prepare_purchase_request", document: GuidedDocuments.PurchaseRequest },
  { label: "Purchase Order", value: "prepare_purchase_order", document: GuidedDocuments.PurchaseOrder },
  { label: "Accounts Payable Voucher", value: "prepare_accounts_payable_voucher", document: GuidedDocuments.AccountsPayableVoucher },
  { label: "Disbursement Voucher", value: "prepare_disbursement_voucher", document: GuidedDocuments.DisbursementVoucher },
  { label: "Purchase Journal", value: "prepare_purchase_journal", document: GuidedDocuments.PurchaseJournal },
  { label: "Cash Voucher", value: "prepare_cash_voucher", document: GuidedDocuments.CashVoucher },
  { label: "Cash Advance", value: "cash_advance_group", document: "choose_purchase_document" },
  { label: "Request for Payment", value: "prepare_request_for_payment", document: GuidedDocuments.RequestForPayment },
  { label: "Journal Voucher", value: "prepare_journal_voucher", document: GuidedDocuments.JournalVoucher },
  { label: "Cash Receipt", value: "cash_receipt_group", document: "choose_purchase_document" },
  { label: "Petty Cash", value: "petty_cash_group", document: "choose_purchase_document" },
  { label: "Revolving Fund", value: "revolving_fund_group", document: "choose_purchase_document" },
];

const GuidedSteps = {
  PurchaseType: "purchase_type",
  ItemDescription: "item_description",
  ItemDescriptionCustom: "item_description_custom",
  Quantity: "quantity",
  Uom: "uom",
  Cost: "cost",
  ItemReview: "item_review",
  Supplier: "supplier",
  SupplierCustom: "supplier_custom",
  PurchaseOrderSupplierCustom: "purchase_order_supplier_custom",
  ProjectCustom: "project_custom",
  PurchaseOrderSupplier: "po_supplier",
  PoSourceChoice: "po_source_choice",
  SelectPurchaseRequest: "select_purchase_request",
  Project: "project",
  ResponsibilityCenter: "responsibility_center",
  PurchaseRequestConfirm: "purchase_request_confirm",
  PurchaseOrderConfirm: "purchase_order_confirm",
  ApvSourceChoice: "apv_source_choice",
  SelectPurchaseOrder: "select_purchase_order",
  ApvLines: "apv_lines",
  DvSourceChoice: "dv_source_choice",
  SelectApv: "select_apv",
  DvPayee: "dv_payee",
  DvPaymentMethod: "dv_payment_method",
  DisbursementVoucherConfirm: "disbursement_voucher_confirm",
  DvLines: "dv_lines",
  PjInvoice: "pj_invoice",
  PjLines: "pj_lines",
  SelectCashAdvance: "select_cash_advance",
  SelectRequestForPayment: "select_request_for_payment",
  SelectCaToSettle: "select_ca_to_settle",
  CaSettlementAction: "ca_settlement_action",
  CaType: "ca_type",
  CaAmount: "ca_amount",
  CaPurpose: "ca_purpose",
  CashAdvanceConfirm: "cash_advance_confirm",
  JvSourceChoice: "jv_source_choice",
  SelectJvSourceVoucher: "select_jv_source_voucher",
  CrSourceChoice: "cr_source_choice",
  SelectJvSettlement: "select_jv_settlement",
  SelectReceiptDraft: "select_receipt_draft",
  ReceiptAmount: "receipt_amount",
  ReceiptPurpose: "receipt_purpose",
  ReceiptConfirm: "receipt_confirm",
  SelectPcFund: "select_pc_fund",
  PcvAmount: "pcv_amount",
  PcvPurpose: "pcv_purpose",
  PettyCashVoucherConfirm: "petty_cash_voucher_confirm",
  SelectPcvForPcr: "select_pcv_for_pcr",
  PcFundAction: "pc_fund_action",
} as const;

type RequestedItem = { name: string; quantity?: number };

type GuidedDocument = (typeof GuidedDocuments)[keyof typeof GuidedDocuments];
type GuidedStep = (typeof GuidedSteps)[keyof typeof GuidedSteps];

type GuidedFlow = {
  document: GuidedDocument;
  step: GuidedStep;
  purchaseType?: string;
  description?: string;
  itemId?: string;
  itemCode?: string;
  barcode?: string;
  quantity?: number;
  uom?: string;
  cost?: number;
  items?: AiAssistantPurchaseRequestItemPrefill[];
  requestedItems?: RequestedItem[];
  requestedItemIndex?: number;
  supplierName?: string;
  supplierId?: string;
  supplierCode?: string;
  projectId?: string;
  projectCode?: string;
  projectName?: string;
  responsibilityCenterId?: string;
  responsibilityCenterCode?: string;
  responsibilityCenterName?: string;
  partyId?: string;
  partyCode?: string;
  partyName?: string;
  defaultPaymentTypeId?: string;
  defaultPaymentTypeName?: string;
  paymentMethod?: string;
  invoiceNo?: string;
  cashAdvanceTypeId?: string;
  cashAdvanceTypeName?: string;
  /** The Cash Advance Type's default Payment Method. */
  cashAdvancePaymentMethod?: string;
  amount?: number;
  purpose?: string;
  /** Receipt update: the Draft receipt the chat prefills changes into. Customer, amount and purpose left unset keep their values. */
  receiptRecordId?: string;
  receiptRecordNo?: string;
  /** Liquidation JV source: a posted Cash Voucher or Disbursement Voucher release. */
  jvSourceKind?: "CV" | "DV";
  /** CA settlement: the chosen Cash Advance, where it stands, and the next steps the chat can open. */
  settlementCaNo?: string;
  settlementMessage?: string;
  settlementActions?: CashAdvanceAssistantSettlementAction[];
  /** Petty cash or revolving fund: the chosen fund, where it stands, and the next steps the chat can open. */
  fund?: FundReference;
  fundName?: string;
  pcMessage?: string;
  pcActions?: PettyCashAssistantAction[];
};

type GuidedSourceRecord = NonNullable<AiAssistantSuggestedChoice["record"]>;
type GuidedParty = NonNullable<AiAssistantSuggestedChoice["party"]>;
type GuidedProject = NonNullable<AiAssistantSuggestedChoice["project"]>;

export function useAiAssistantChat() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeBranchName = useAppStore((state) => state.activeBranchName);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const savedScrollTopRef = useRef(0);
  const shouldStickToBottomRef = useRef(true);
  // Bumped by New Chat so replies to requests sent before it are dropped.
  const chatSessionRef = useRef(0);
  const [isOpen, setIsOpen] = useState(() => LoadAiAssistantChatOpenState());
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<AiAssistantChatMessage[]>(() => LoadAiAssistantChatMessages());
  const [guidedFlow, setGuidedFlow] = useState<GuidedFlow | null>(null);
  const [suggestedChoices, setSuggestedChoices] = useState<AiAssistantSuggestedChoice[]>(QuickStartChoices);
  const [itemSearchText, setItemSearchText] = useState("");
  const [sourceSearchText, setSourceSearchText] = useState("");
  const [guidedLookupSearchText, setGuidedLookupSearchText] = useState("");
  const [isMissingItemFormActive, setIsMissingItemFormActive] = useState(false);
  const [missingItemName, setMissingItemName] = useState("");
  const [missingItemCode, setMissingItemCode] = useState("");
  const [missingItemType, setMissingItemType] = useState<ItemType>("Goods");
  const [missingItemCategoryId, setMissingItemCategoryId] = useState("");
  const [missingItemUomId, setMissingItemUomId] = useState("");
  const [missingItemCost, setMissingItemCost] = useState("");
  const [missingItemWholesalePrice, setMissingItemWholesalePrice] = useState("");
  const [isCreatingItem, setIsCreatingItem] = useState(false);
  const [missingItemError, setMissingItemError] = useState("");
  const [isMissingProjectFormActive, setIsMissingProjectFormActive] = useState(false);
  const [missingProjectValues, setMissingProjectValues] = useState<ProjectMaintenanceFormValues>(ProjectMaintenanceInitialFormValues);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [missingProjectError, setMissingProjectError] = useState("");
  const [isMissingResponsibilityCenterFormActive, setIsMissingResponsibilityCenterFormActive] = useState(false);
  const [missingResponsibilityCenterValues, setMissingResponsibilityCenterValues] =
    useState<ResponsibilityCenterFormValues>(ResponsibilityCenterInitialFormValues);
  const [isCreatingResponsibilityCenter, setIsCreatingResponsibilityCenter] = useState(false);
  const [missingResponsibilityCenterError, setMissingResponsibilityCenterError] = useState("");
  const [isMissingUomFormActive, setIsMissingUomFormActive] = useState(false);
  const [missingUomValues, setMissingUomValues] = useState<UnitOfMeasurementFormValues>(() => createUnitOfMeasurementFormValues());
  const [isCreatingUom, setIsCreatingUom] = useState(false);
  const [missingUomError, setMissingUomError] = useState("");
  const [isMissingPartyFormActive, setIsMissingPartyFormActive] = useState(false);
  const [missingPartyName, setMissingPartyName] = useState("");
  const [missingPartyCode, setMissingPartyCode] = useState("");
  const [missingPartyClassification, setMissingPartyClassification] = useState<"Individual" | "Non-Individual">("Non-Individual");
  const [missingPartyType, setMissingPartyType] = useState<PartyType>("Vendor");
  // Undefined until the user picks one: the company's default Employee Payable Account applies.
  const [missingPartyEmployeePayableChoice, setMissingPartyEmployeePayableChoice] = useState<string | undefined>(undefined);
  const [missingPartyFirstName, setMissingPartyFirstName] = useState("");
  const [missingPartyLastName, setMissingPartyLastName] = useState("");
  const [missingPartyEntityType, setMissingPartyEntityType] = useState("Corporation");
  const [isCreatingParty, setIsCreatingParty] = useState(false);
  const [missingPartyError, setMissingPartyError] = useState("");
  const [apvLineDrafts, setApvLineDrafts] = useState<AiAssistantApvLineDraft[]>(() => [createAssistantApvLineDraft()]);
  const [apvLinesError, setApvLinesError] = useState("");
  const [dvLineDrafts, setDvLineDrafts] = useState<AiAssistantDvLineDraft[]>(() => [createAssistantDvLineDraft()]);
  const [dvLinesError, setDvLinesError] = useState("");
  // Line waiting for a Disbursement Type created from the chat; null when the drawer is closed.
  const [dvTypeDrawerLineKey, setDvTypeDrawerLineKey] = useState<string | null>(null);
  const partyManagement = usePartyManagementStore();
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const itemNumberSetup = useMemo(
    () => getItemNumberSetup(transactionNumberSetup.setups, activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const itemCodeAutoGenerated = isItemCodeAutoGenerated(itemNumberSetup);
  const partyNumberSetup = useMemo(
    () => getPartyManagementNumberSetup(transactionNumberSetup.setups, activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const partyCodeAutoGenerated = isPartyCodeAutoGenerated(partyNumberSetup);
  const partyCodePreview = getNextPartyCodePreview(partyNumberSetup);
  const isItemPickerActive =
    (guidedFlow?.document === GuidedDocuments.PurchaseRequest || guidedFlow?.document === GuidedDocuments.PurchaseOrder) &&
    guidedFlow.step === GuidedSteps.ItemDescription &&
    guidedFlow.purchaseType !== "Services";
  const isCustomItemStepActive =
    (guidedFlow?.document === GuidedDocuments.PurchaseRequest || guidedFlow?.document === GuidedDocuments.PurchaseOrder) &&
    guidedFlow.step === GuidedSteps.ItemDescriptionCustom &&
    guidedFlow.purchaseType !== "Services";
  const isPurchaseOrderSourcePickerActive = guidedFlow?.step === GuidedSteps.SelectPurchaseOrder;
  const isPurchaseRequestSourcePickerActive = guidedFlow?.step === GuidedSteps.SelectPurchaseRequest;
  const isApvSourcePickerActive = guidedFlow?.step === GuidedSteps.SelectApv;
  const isPartyPickerActive = guidedFlow?.step === GuidedSteps.Supplier || guidedFlow?.step === GuidedSteps.PurchaseOrderSupplier;
  const isProjectPickerActive = guidedFlow?.step === GuidedSteps.Project;
  const isResponsibilityCenterPickerActive = guidedFlow?.step === GuidedSteps.ResponsibilityCenter;
  // The CA's Advance Recipient uses the payee picker, limited to employees.
  const isDvPartyPickerActive =
    (isDvLikeDocument(guidedFlow?.document) || guidedFlow?.document === GuidedDocuments.CashAdvance || isCashReceiptDocument(guidedFlow?.document)) &&
    guidedFlow?.step === GuidedSteps.DvPayee;
  // A receipt's customer uses the same picker, limited to customers.
  const payeePartyType =
    guidedFlow?.document === GuidedDocuments.CashAdvance ? "EMPLOYEE" : isCashReceiptDocument(guidedFlow?.document) ? "CUSTOMER" : "ALL";
  const isCaTypePickerActive = guidedFlow?.document === GuidedDocuments.CashAdvance && guidedFlow.step === GuidedSteps.CaType;
  const isCashAdvanceSourcePickerActive = guidedFlow?.step === GuidedSteps.SelectCashAdvance;
  // A liquidation JV's settlement: a reimbursement for a DV/CV, or a refund (return fund) for a receipt.
  const isJvSettlementPickerActive = guidedFlow?.step === GuidedSteps.SelectJvSettlement;
  const settlementReceipt = getCashReceiptAssistant(guidedFlow?.document);
  const jvSettlementPurpose = settlementReceipt ? "REFUND" : "REIMBURSEMENT";
  // PVR never copies a CA return (its config has no JV step).
  const jvSettlementDocumentType =
    settlementReceipt && settlementReceipt.code !== "PVR"
      ? settlementReceipt.code
      : guidedFlow?.document === GuidedDocuments.CashVoucher
      ? "CV"
      : "DV";
  const isJvSourcePickerActive = guidedFlow?.step === GuidedSteps.SelectJvSourceVoucher;
  const isReceiptDraftPickerActive = guidedFlow?.step === GuidedSteps.SelectReceiptDraft;
  const jvSourceKind = guidedFlow?.jvSourceKind ?? "CV";
  const isCaSettlementPickerActive = guidedFlow?.step === GuidedSteps.SelectCaToSettle;
  const isPcFundPickerActive = guidedFlow?.step === GuidedSteps.SelectPcFund;
  const isPcvForPcrPickerActive = guidedFlow?.step === GuidedSteps.SelectPcvForPcr;
  const fundProcess = getFundProcess(guidedFlow?.document);
  // A new PCV/RF needs an active fund; the fund status covers every fund that is not closed.
  const pcFundStatuses: FundMaintenanceControllerFindOptionsV1StatusesItem[] =
    guidedFlow && isFundVoucherDocument(guidedFlow.document) ? ["ACTIVE"] : ["PENDING", "ACTIVE", "SUSPENDED", "FOR_CLOSURE"];
  const cashAdvanceSourceTarget = guidedFlow?.document === GuidedDocuments.CashVoucher ? "cash-voucher" : DisbursementVoucherCopyFromTarget;
  const isPaymentMethodPickerActive =
    (guidedFlow?.document === GuidedDocuments.DisbursementVoucher || guidedFlow?.document === GuidedDocuments.RequestForPayment) &&
    guidedFlow.step === GuidedSteps.DvPaymentMethod;
  // Process assist: approved Requests for Payment that the CV or DV being prepared can still pay.
  const isRequestForPaymentSourcePickerActive = guidedFlow?.step === GuidedSteps.SelectRequestForPayment;
  const requestForPaymentVoucherType = guidedFlow?.document === GuidedDocuments.CashVoucher ? "CV" : "DV";
  const isPjLinesFormActive = guidedFlow?.document === GuidedDocuments.PurchaseJournal && guidedFlow.step === GuidedSteps.PjLines;
  // The PJ reuses the APV lines form (account, particulars, amount) and adds the payable (credit) account.
  const isApvLinesFormActive =
    (guidedFlow?.document === GuidedDocuments.AccountsPayableVoucher && guidedFlow.step === GuidedSteps.ApvLines) || isPjLinesFormActive;
  // The CV reuses the DV lines form (Disbursement Type, particulars, gross amount).
  const isDvLinesFormActive = isDvLikeDocument(guidedFlow?.document) && guidedFlow?.step === GuidedSteps.DvLines;
  const [pjPayableAccountChoice, setPjPayableAccountChoice] = useState<AiAssistantPurchaseJournalPayableAccount | null | undefined>(undefined);
  const purchasableItemsQuery = useQuery({
    queryKey: ItemManagementQueryKeys.transactionOptions(activeCompanyId),
    queryFn: fetchPurchasableItemOptions,
    enabled: (isItemPickerActive || isCustomItemStepActive) && activeCompanyId !== null,
    staleTime: 60_000,
    retry: 1,
  });
  const itemCodePreview = getNextItemCodePreview(itemNumberSetup, (purchasableItemsQuery.data ?? []).map((item) => item.code));
  const itemCategoriesQuery = useQuery({
    queryKey: [...ItemManagementQueryKeys.itemCategoryOptions(), activeCompanyId],
    queryFn: fetchItemCategoryOptions,
    enabled: isMissingItemFormActive && activeCompanyId !== null,
    retry: 1,
    // Setup links open in a new tab; refresh options when the user returns.
    refetchOnWindowFocus: true,
  });
  const itemUnitsQuery = useQuery({
    queryKey: [...ItemManagementQueryKeys.items(activeCompanyId), "unit-options"],
    queryFn: fetchItemUnitOptions,
    enabled: isMissingItemFormActive && activeCompanyId !== null,
    retry: 1,
    refetchOnWindowFocus: true,
  });
  const activeItemCategoryOptions = (itemCategoriesQuery.data ?? []).filter((category) => category.status === ItemActiveStatus);
  const itemUomOptions = itemUnitsQuery.data ?? [];
  const itemRegistrationReferencesReady =
    activeCompanyId !== null && !itemCategoriesQuery.isLoading && !itemUnitsQuery.isLoading && !itemCategoriesQuery.error && !itemUnitsQuery.error;
  const sourcePurchaseOrdersQuery = useQuery({
    queryKey: PurchaseOrderQueryKeys.orders(),
    queryFn: fetchPurchaseOrders,
    // Also loaded for the PR picker, to hide PRs already copied into a Purchase Order.
    enabled: (isPurchaseOrderSourcePickerActive || isPurchaseRequestSourcePickerActive) && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  const sourcePurchaseRequestsQuery = useQuery({
    queryKey: [...PurchaseRequestQueryKeys.requests(), activeCompanyId],
    queryFn: fetchPurchaseRequests,
    enabled: isPurchaseRequestSourcePickerActive && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  const sourceApvCandidatesQuery = useQuery({
    queryKey: AccountsPayableVoucherQueryKeys.copyFromCandidates(
      DisbursementVoucherCopyFromTarget,
      activeCompanyId,
      activeBranchId,
      undefined,
      undefined,
      sourceSearchText.trim(),
    ),
    queryFn: () =>
      fetchAccountsPayableVoucherCopyFromCandidates({
        branchUnitId: activeBranchId,
        search: sourceSearchText.trim() || undefined,
        target: DisbursementVoucherCopyFromTarget,
      }),
    enabled: isApvSourcePickerActive && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  // Approved Cash Advances that a DV or CV can still release (same list as the form's Copy From).
  const sourceCashAdvanceCandidatesQuery = useQuery({
    queryKey: [
      ...CashAdvanceQueryKeys.copyFromCandidates(cashAdvanceSourceTarget, activeCompanyId, activeBranchId),
      "ai-assistant",
      sourceSearchText.trim(),
    ],
    queryFn: () =>
      fetchCashAdvanceCopyFromCandidates({
        branchUnitId: activeBranchId,
        search: sourceSearchText.trim() || undefined,
        target: cashAdvanceSourceTarget,
      }),
    enabled: isCashAdvanceSourcePickerActive && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  // Same list as the CV/DV form's "Request for Payment" Copy From (the backend applies the voucher-type rule).
  const sourceRequestForPaymentCandidatesQuery = useQuery({
    queryKey: [
      ...RequestForPaymentVoucherSourceQueryKeys.candidates(requestForPaymentVoucherType, activeCompanyId, activeBranchId, {}),
      "ai-assistant",
      sourceSearchText.trim(),
    ],
    queryFn: () =>
      fetchRequestForPaymentVoucherCandidates({
        voucherType: requestForPaymentVoucherType,
        branchUnitId: activeBranchId,
        search: sourceSearchText.trim() || undefined,
      }),
    enabled: isRequestForPaymentSourcePickerActive && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  // Same candidates as the DV/CV reimbursement and the receipts' "Cash Advance Refund" Copy From.
  const jvSettlementCandidatesQuery = useQuery({
    queryKey: [...CashAdvanceQueryKeys.settlementCandidates(jvSettlementPurpose, activeCompanyId, activeBranchId, jvSettlementDocumentType), "ai-assistant"],
    queryFn: () => fetchCashAdvanceSettlementCandidates(jvSettlementPurpose, activeBranchId, jvSettlementDocumentType),
    enabled: isJvSettlementPickerActive && activeCompanyId !== null && activeBranchId !== null,
    staleTime: 30_000,
    retry: false,
  });
  // Draft Provisional Receipts: the only status the backend lets the user edit.
  const receiptDraftsQuery = useQuery({
    queryKey: [...ProvisionalReceiptQueryKeys.all, "ai-assistant-drafts", activeCompanyId, activeBranchId, sourceSearchText.trim()],
    queryFn: async () =>
      (
        await fetchProvisionalReceipts({ status: "Draft", branchUnitId: activeBranchId, limit: 50, search: sourceSearchText.trim() || undefined })
      ).receipts.map(mapApiProvisionalReceipt),
    enabled: isReceiptDraftPickerActive && activeCompanyId !== null,
    // A Draft saved or submitted from the form the chat opened must not be offered again.
    staleTime: 0,
    retry: false,
  });
  // Posted Cash Vouchers a Journal Voucher can still copy (same availability rule as the JV's Copy From).
  // Posted Cash or Disbursement Voucher releases a JV can still copy (same availability rule as the JV's Copy From).
  const jvSourceVouchersQuery = useQuery({
    queryKey: [
      ...JournalVoucherQueryKeys.paymentSourceUsage(activeCompanyId, activeBranchId),
      `ai-assistant-${jvSourceKind.toLowerCase()}-sources`,
      sourceSearchText.trim(),
    ],
    queryFn: async () => {
      const params = { branchUnitId: activeBranchId ?? undefined, limit: 50, page: 1, status: "Posted", search: sourceSearchText.trim() || undefined };
      const [vouchers, usages] = await Promise.all([
        jvSourceKind === "DV" ? fetchDisbursementVoucherList(params) : fetchCashVoucherList(params),
        fetchJournalVoucherPaymentSourceUsage(activeBranchId),
      ]);
      return vouchers.data
        .filter((voucher) => isJournalVoucherPaymentSourceAvailable(jvSourceKind, voucher, usages))
        .map((voucher): GuidedJvSourceVoucher => ({
          kind: jvSourceKind,
          id: voucher.id,
          voucherNo: voucher.voucherNo,
          partyName: voucher.partyName,
          currency: String(voucher.currency || "PHP"),
          amount: Number(voucher.amount) || 0,
        }));
    },
    enabled: isJvSourcePickerActive && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  // Posted (open) Cash Advances to settle; the settlement step reads each one's server summary.
  const settlementCashAdvancesQuery = useQuery({
    queryKey: [...CashAdvanceQueryKeys.all, "ai-assistant-settlement", activeCompanyId, activeBranchId, sourceSearchText.trim()],
    queryFn: async () =>
      (await fetchCashAdvanceList({ status: "POSTED", page: 1, limit: 50, search: sourceSearchText.trim() || undefined })).data,
    enabled: isCaSettlementPickerActive && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  const fundsQuery = useQuery({
    queryKey: [
      ...FundMaintenanceQueryKeys.options(activeCompanyId, { classification: fundProcess.fundType, branchUnitId: activeBranchId, statuses: pcFundStatuses }),
      "ai-assistant",
    ],
    queryFn: () => fetchFundOptions({ classification: fundProcess.fundType, branchUnitId: activeBranchId, statuses: pcFundStatuses }),
    enabled: isPcFundPickerActive && activeCompanyId !== null,
    // Fund status changes as the forms the chat opens are saved: reopening the picker reads it fresh.
    staleTime: 0,
    retry: false,
  });
  // Released PCVs/RFs a replenishment can still copy (same list as the PCR/RFR form's Copy From).
  const pcvForPcrCandidatesQuery = useQuery({
    queryKey: [
      ...(fundProcess === RevolvingFundProcess ? RevolvingFundQueryKeys.all : PettyCashVoucherQueryKeys.all),
      "copy-from",
      "ai-assistant",
      activeCompanyId,
      activeBranchId,
      sourceSearchText.trim(),
    ],
    queryFn: (): Promise<FundVoucherCandidate[]> =>
      (fundProcess === RevolvingFundProcess ? fetchRevolvingFundCopyFromCandidates : fetchPettyCashVoucherCopyFromCandidates)({
        branchUnitId: activeBranchId,
        search: sourceSearchText.trim() || undefined,
      }),
    enabled: isPcvForPcrPickerActive && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  // Same default accounts as Party Management's drawer, so a party added in the chat gets its required accounts.
  const partyAccountingOptionsQuery = useQuery({
    queryKey: PartyManagementQueryKeys.accountingOptions(),
    queryFn: fetchPartyManagementAccountingOptions,
    enabled: isMissingPartyFormActive && activeCompanyId !== null,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  const partyEmployeePayableAccountOptions = useMemo(
    () => (partyAccountingOptionsQuery.data?.accountOptions.employeePayableAccount ?? []).filter((account) => account.status === PartyAccountingAccountOptionResponseDtoStatus.Active),
    [partyAccountingOptionsQuery.data],
  );
  const missingPartyEmployeePayableAccount =
    missingPartyEmployeePayableChoice ?? partyAccountingOptionsQuery.data?.defaultAccounts.employeePayableAccount ?? "";
  const cashAdvanceTypeAccess = useCashAdvanceMaintenanceAccess();
  const [isCaTypeDrawerOpen, setIsCaTypeDrawerOpen] = useState(false);
  const cashAdvanceTypesQuery = useQuery({
    queryKey: [...CashAdvanceQueryKeys.types(), activeCompanyId],
    queryFn: fetchCashAdvanceTypes,
    enabled: isCaTypePickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  // Same rule as the CA form: active types with an Advance Account.
  const activeCashAdvanceTypes = useMemo(
    () =>
      (cashAdvanceTypesQuery.data ?? []).filter(
        (type) => type.status === CashAdvanceTypeResponseDtoStatus.ACTIVE && Boolean(type.advanceAccountId),
      ),
    [cashAdvanceTypesQuery.data],
  );
  const vendorLookupQuery = useQuery({
    queryKey: [
      ...PartyManagementQueryKeys.lookups({
        detail: "complete",
        partyType: "VENDOR",
        search: guidedLookupSearchText.trim(),
      }),
      activeCompanyId,
    ],
    queryFn: () => fetchVendorLookupOptions({ search: guidedLookupSearchText.trim() || undefined }),
    enabled: isPartyPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const dvPartyLookupQuery = useQuery({
    queryKey: [
      ...PartyManagementQueryKeys.lookups({
        detail: "complete",
        partyType: payeePartyType,
        search: guidedLookupSearchText.trim(),
      }),
      activeCompanyId,
    ],
    queryFn: () =>
      fetchPartyLookupOptions({
        detail: "complete",
        partyType: payeePartyType,
        search: guidedLookupSearchText.trim() || undefined,
      }),
    enabled: isDvPartyPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const paymentTypesQuery = useQuery({
    queryKey: [...PaymentTypeQueryKeys.paymentTypes({ status: PaymentTypeStatuses.Active }), activeCompanyId],
    queryFn: async () => (await fetchPaymentTypes({ status: PaymentTypeStatuses.Active })).paymentTypes,
    enabled: isPaymentMethodPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const projectLookupQuery = useQuery({
    queryKey: ProjectMaintenanceQueryKeys.options(activeCompanyId),
    queryFn: fetchProjectOptions,
    enabled: isProjectPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  // Same source as the PR form's Responsibility Center dropdown.
  const responsibilityCenterQuery = useQuery({
    queryKey: ResponsibilityCenterQueryKeys.centers(),
    queryFn: fetchResponsibilityCenters,
    enabled: isResponsibilityCenterPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const isResponsibilityCenterFormOpen = isMissingResponsibilityCenterFormActive && isResponsibilityCenterPickerActive;
  const responsibilityCenterClassificationsQuery = useQuery({
    queryKey: ResponsibilityCenterQueryKeys.classifications(),
    queryFn: fetchResponsibilityCenterClassifications,
    enabled: isResponsibilityCenterFormOpen && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const responsibilityCenterTypesQuery = useQuery({
    queryKey: ResponsibilityCenterQueryKeys.types(),
    queryFn: () => fetchResponsibilityCenterTypes(),
    enabled: isResponsibilityCenterFormOpen && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const activeResponsibilityCenters = useMemo(
    () => (responsibilityCenterQuery.data?.centers ?? []).filter((center) => center.status === ResponsibilityCenterStatuses.Active && center.code.trim()),
    [responsibilityCenterQuery.data],
  );
  const isRfpLinesFormActive = isDvLinesFormActive && guidedFlow?.document === GuidedDocuments.RequestForPayment;
  // Same Disbursement Type options as the DV detail table.
  const dvMaintenanceTypesQuery = useQuery({
    queryKey: DisbursementVoucherQueryKeys.voucherMaintenanceTypes(activeCompanyId),
    queryFn: fetchJournalVoucherMaintenanceTypes,
    enabled: isDvLinesFormActive && !isRfpLinesFormActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: true,
  });
  // The RFP saves a line's Disbursement Type by id from its own lookup, so its lines use that list.
  const rfpDisbursementTypesQuery = useQuery({
    queryKey: [...DisbursementTypeQueryKeys.lookups({}, "disbursement"), activeCompanyId],
    queryFn: () => fetchDisbursementTypeLookupOptions({}, "disbursement"),
    enabled: isRfpLinesFormActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: true,
  });
  const activeDisbursementTypesQuery = isRfpLinesFormActive ? rfpDisbursementTypesQuery : dvMaintenanceTypesQuery;
  const dvDisbursementTypeOptions = useMemo(
    () =>
      isRfpLinesFormActive
        ? createRequestForPaymentAssistantDisbursementTypeOptions(rfpDisbursementTypesQuery.data ?? [])
        : createPaymentVoucherMaintenanceTypeAccountOptions(dvMaintenanceTypesQuery.data ?? []),
    [isRfpLinesFormActive, rfpDisbursementTypesQuery.data, dvMaintenanceTypesQuery.data],
  );
  // Same options as the APV Account / Allocation column.
  const apvAccountLookupQuery = useQuery({
    queryKey: AccountsPayableVoucherQueryKeys.lookup("posting-accounts", activeCompanyId, activeBranchId),
    queryFn: fetchAccountsPayableVoucherPostingAccountOptions,
    enabled: isApvLinesFormActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
    // Chart of Accounts opens in a new tab; refresh the accounts when the user returns.
    refetchOnWindowFocus: true,
  });
  // Same payable account list as the APV form; the first one is the company's default.
  const pjPayableAccountsQuery = useQuery({
    queryKey: AccountsPayableVoucherQueryKeys.lookup("payable-accounts", activeCompanyId, activeBranchId),
    queryFn: fetchAccountsPayableVoucherPayableAccountOptions,
    enabled: isPjLinesFormActive && activeCompanyId !== null,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const pjPayableAccountOptions = useMemo(() => {
    const payableAccounts = getActiveAssistantApvAccounts(pjPayableAccountsQuery.data?.accountOptions?.defaultPayableAccount ?? []);
    return payableAccounts.length ? payableAccounts : getActiveAssistantApvAccounts(apvAccountLookupQuery.data ?? []);
  }, [apvAccountLookupQuery.data, pjPayableAccountsQuery.data]);
  // Undefined means not chosen yet: use the default payable account. Null means the user cleared it.
  const pjPayableAccount: AiAssistantPurchaseJournalPayableAccount | null =
    pjPayableAccountChoice !== undefined
      ? pjPayableAccountChoice
      : pjPayableAccountOptions[0]
        ? createPjPayableAccount(pjPayableAccountOptions[0])
        : null;
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
  // Same rule as Chart of Accounts: only admins may add accounts.
  const canCreateChartAccount = effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN";
  // Same permission the DV detail table uses for "Add Disbursement Type".
  const disbursementTypeCompanyId = authProfileQuery.data?.activeCompanyId ?? null;
  const disbursementTypeListQuery = useQuery({
    queryKey: DisbursementTypeQueryKeys.list(disbursementTypeCompanyId, "disbursement"),
    queryFn: () => fetchDisbursementTypes("disbursement"),
    enabled: isDvLinesFormActive && Boolean(disbursementTypeCompanyId),
    retry: false,
  });
  const canCreateDisbursementType = Boolean(disbursementTypeListQuery.data?.permissions.canCreate);
  const disbursementTypePermissions = disbursementTypeListQuery.data?.permissions;
  const canCreateResponsibilityCenter = canCreateChartAccount || Boolean(responsibilityCenterQuery.data?.permissions.canCreate);
  // Hides fund process next steps the user can't take; the forms and the server still enforce access.
  const fundPermissions = useMemo(() => {
    const permissions = GetAuthProfileAccess(authProfileQuery.data)?.permissions;
    const can = (moduleCode: string) => canCreateChartAccount || hasAssistantModulePermission(permissions, moduleCode, "create");
    return {
      canCreateVoucher: can(fundProcess.voucherCode),
      canCreateReplenishment: can(fundProcess.replenishmentCode),
      canCreateCv: can("CV"),
      canCreateDv: can("DV"),
      canCreateCountSheet: can("PRCS"),
      canCreateOr: can("OR"),
      canCreateAr: can("AR"),
      canCreateCr: can("CR"),
    };
  }, [authProfileQuery.data, canCreateChartAccount, fundProcess]);
  const responsibilityCenterClassificationOptions = (responsibilityCenterClassificationsQuery.data ?? []).filter(
    (classification) => classification.status === ResponsibilityCenterClassificationResponseDtoStatus.ACTIVE,
  );
  const responsibilityCenterTypeOptions = (responsibilityCenterTypesQuery.data ?? []).filter(
    (type) => type.status === ResponsibilityCenterTypeResponseDtoStatus.ACTIVE && type.classificationId === missingResponsibilityCenterValues.classificationId,
  );
  const matchingPurchaseRequestItems = useMemo(() => {
    const search = itemSearchText.trim().toLocaleLowerCase();

    return (purchasableItemsQuery.data ?? [])
      .filter((item) => item.status === ItemActiveStatus && item.purchasable && !item.service)
      .filter((item) => {
        if (!search) {
          return true;
        }

        return [item.name, item.code, item.skuCode, item.barcode, item.description].some((value) =>
          value?.toLocaleLowerCase().includes(search),
        );
      })
      .sort((left, right) => {
        const leftExact = [left.name, left.code, left.skuCode, left.barcode].some((value) => value?.trim().toLocaleLowerCase() === search);
        const rightExact = [right.name, right.code, right.skuCode, right.barcode].some(
          (value) => value?.trim().toLocaleLowerCase() === search,
        );
        return Number(rightExact) - Number(leftExact) || left.name.localeCompare(right.name);
      });
  }, [itemSearchText, purchasableItemsQuery.data]);
  const itemPickerChoices = useMemo<AiAssistantSuggestedChoice[]>(() => {
    const search = itemSearchText.trim().toLocaleLowerCase();
    const hasExactMatch =
      Boolean(search) &&
      matchingPurchaseRequestItems.some((item) =>
        [item.name, item.code, item.skuCode, item.barcode].some((value) => value?.trim().toLocaleLowerCase() === search),
      );
    const showCreateChoice = search.length > 1 && !hasExactMatch;

    return [
      ...matchingPurchaseRequestItems.slice(0, showCreateChoice ? 2 : 3).map(createPurchaseRequestItemChoice),
      ...(showCreateChoice ? [{ label: `Add “${itemSearchText.trim()}” to Item Management`, value: "__register_item__" }] : []),
      { label: "Type my own", value: "__enter_item__" },
    ];
  }, [itemSearchText, matchingPurchaseRequestItems]);
  const sourcePickerChoices = useMemo<AiAssistantSuggestedChoice[]>(() => {
    if (isPurchaseRequestSourcePickerActive) {
      const search = sourceSearchText.trim().toLocaleLowerCase();
      // Same rule as the PO form's Copy From: a PR can be copied into only one Purchase Order.
      const { usedPrNos } = getPurchaseOrderUsedSourceNos(sourcePurchaseOrdersQuery.data ?? []);
      return (sourcePurchaseRequestsQuery.data ?? [])
        .filter((request) => request.status === "Closed" && !/TMP-/i.test(request.transNo))
        .filter((request) => !usedPrNos.has(request.transNo.trim().toLowerCase()))
        .filter((request) => !search || [request.transNo, request.vceName].some((value) => value.toLocaleLowerCase().includes(search)))
        .sort((left, right) => right.prDate.localeCompare(left.prDate))
        .slice(0, 3)
        .map(createPurchaseRequestSourceChoice);
    }
    if (isPurchaseOrderSourcePickerActive) {
      const search = sourceSearchText.trim().toLocaleLowerCase();
      return (sourcePurchaseOrdersQuery.data ?? [])
        .filter((order) => order.status === "Closed")
        .filter((order) => !search || [order.transNo, order.vceName].some((value) => value.toLocaleLowerCase().includes(search)))
        .sort((left, right) => right.documentDate.localeCompare(left.documentDate))
        .slice(0, 3)
        .map((order) => createPurchaseOrderSourceChoice(order));
    }

    if (isApvSourcePickerActive) {
      return (sourceApvCandidatesQuery.data ?? [])
        .filter((candidate) => Number(candidate.availableAmount) > 0)
        .slice(0, 3)
        .map((candidate) => createApvSourceChoice(candidate));
    }

    if (isCashAdvanceSourcePickerActive) {
      return groupCashAdvanceCandidates(sourceCashAdvanceCandidatesQuery.data ?? [])
        .filter((advance) => advance.availableAmount > 0)
        .slice(0, 3)
        .map(createCashAdvanceSourceChoice);
    }

    if (isJvSourcePickerActive) {
      return (jvSourceVouchersQuery.data ?? []).slice(0, 3).map(createJvSourceVoucherChoice);
    }

    if (isCaSettlementPickerActive) {
      return (settlementCashAdvancesQuery.data ?? []).slice(0, 4).map(createCashAdvanceSettlementChoice);
    }

    if (isPcFundPickerActive) {
      const search = sourceSearchText.trim().toLocaleLowerCase();
      return (fundsQuery.data ?? [])
        .filter((fund) => !search || [fund.fundCode, fund.fundName, fund.custodian.name].some((value) => value.toLocaleLowerCase().includes(search)))
        .slice(0, 3)
        .map(createFundChoice);
    }

    if (isPcvForPcrPickerActive) {
      return (pcvForPcrCandidatesQuery.data ?? [])
        .filter((candidate) => candidate.availableAmount > 0)
        .slice(0, 3)
        .map((candidate) => createFundVoucherSourceChoice(candidate, getFundVoucherDocument(fundProcess)));
    }

    if (isRequestForPaymentSourcePickerActive) {
      return (sourceRequestForPaymentCandidatesQuery.data ?? [])
        .filter((candidate) => Number(candidate.availableAmount) > 0)
        .slice(0, 3)
        .map(createRequestForPaymentSourceChoice);
    }

    if (isJvSettlementPickerActive) {
      const search = sourceSearchText.trim().toLocaleLowerCase();
      return (jvSettlementCandidatesQuery.data ?? [])
        .filter((candidate) => candidate.availableAmount > 0)
        .filter(
          (candidate) =>
            !search ||
            [candidate.transactionNo, candidate.journalVoucherNo, candidate.partyName].some((value) => value?.toLocaleLowerCase().includes(search)),
        )
        .slice(0, 3)
        .map(createJvSettlementChoice);
    }

    if (isReceiptDraftPickerActive) {
      return (receiptDraftsQuery.data ?? []).slice(0, 4).map(createReceiptDraftChoice);
    }

    return [];
  }, [
    isReceiptDraftPickerActive,
    receiptDraftsQuery.data,
    isJvSettlementPickerActive,
    jvSettlementCandidatesQuery.data,
    isApvSourcePickerActive,
    isCashAdvanceSourcePickerActive,
    isJvSourcePickerActive,
    isRequestForPaymentSourcePickerActive,
    sourceRequestForPaymentCandidatesQuery.data,
    isCaSettlementPickerActive,
    settlementCashAdvancesQuery.data,
    isPcFundPickerActive,
    fundsQuery.data,
    isPcvForPcrPickerActive,
    pcvForPcrCandidatesQuery.data,
    fundProcess,
    sourceCashAdvanceCandidatesQuery.data,
    jvSourceVouchersQuery.data,
    isPurchaseOrderSourcePickerActive,
    isPurchaseRequestSourcePickerActive,
    sourcePurchaseRequestsQuery.data,
    sourceApvCandidatesQuery.data,
    sourcePurchaseOrdersQuery.data,
    sourceSearchText,
  ]);
  const guidedLookupChoices = useMemo<AiAssistantSuggestedChoice[]>(() => {
    const search = guidedLookupSearchText.trim().toLocaleLowerCase();

    if (isDvPartyPickerActive) {
      return (dvPartyLookupQuery.data ?? [])
        .filter((party) => party.status === PartyInformationActiveStatus)
        .filter(
          (party) =>
            !search ||
            [party.partyName, party.partyCode, party.name, party.value].some((value) =>
              String(value ?? "")
                .toLocaleLowerCase()
                .includes(search),
            ),
        )
        .slice(0, 4)
        .map(createPartyChoice);
    }

    if (isCaTypePickerActive) {
      return activeCashAdvanceTypes
        .filter((type) => !search || [type.name, type.code].some((value) => value.toLocaleLowerCase().includes(search)))
        .slice(0, 4)
        .map((type) => ({ label: type.name, value: type.id }));
    }

    if (isPaymentMethodPickerActive) {
      const defaultTypeId = guidedFlow?.defaultPaymentTypeId?.trim().toLocaleLowerCase();
      const defaultTypeName = guidedFlow?.defaultPaymentTypeName?.trim().toLocaleLowerCase();
      return (paymentTypesQuery.data ?? [])
        .filter((paymentType) => isGuidedPaymentType(guidedFlow?.document, paymentType))
        .filter(
          (paymentType) =>
            !search || [paymentType.paymentType, paymentType.type].some((value) => value.toLocaleLowerCase().includes(search)),
        )
        .sort((left, right) => {
          const leftIsDefault = left.id.toLocaleLowerCase() === defaultTypeId || left.paymentType.toLocaleLowerCase() === defaultTypeName;
          const rightIsDefault =
            right.id.toLocaleLowerCase() === defaultTypeId || right.paymentType.toLocaleLowerCase() === defaultTypeName;
          return (
            Number(rightIsDefault) - Number(leftIsDefault) ||
            left.sortOrder - right.sortOrder ||
            left.paymentType.localeCompare(right.paymentType)
          );
        })
        .slice(0, 3)
        .map((paymentType) => createPaymentMethodChoice(paymentType, isDefaultPaymentType(paymentType, defaultTypeId, defaultTypeName)));
    }

    if (isPartyPickerActive) {
      const limit = guidedFlow?.step === GuidedSteps.Supplier ? 2 : 4;
      return (vendorLookupQuery.data ?? [])
        .filter((party) => party.status === PartyInformationActiveStatus)
        .filter((party) => !party.partyTypes?.length || party.partyTypes.some((type) => type.trim().toUpperCase() === "VENDOR"))
        .filter(
          (party) =>
            !search ||
            [party.partyName, party.partyCode, party.name, party.value].some((value) =>
              String(value ?? "")
                .toLocaleLowerCase()
                .includes(search),
            ),
        )
        .slice(0, limit)
        .map(createVendorChoice);
    }

    if (isProjectPickerActive) {
      return (projectLookupQuery.data ?? [])
        .filter((project) => project.status === ProjectMaintenanceStatuses.Active)
        .filter(
          (project) =>
            !search || [project.projectName, project.projectCode, project.name].some((value) => value.toLocaleLowerCase().includes(search)),
        )
        .slice(0, 3)
        .map(createProjectChoice);
    }

    if (isResponsibilityCenterPickerActive) {
      return activeResponsibilityCenters
        .filter((center) => !search || [center.name, center.code].some((value) => value.toLocaleLowerCase().includes(search)))
        .slice(0, 3)
        .map(createResponsibilityCenterChoice);
    }

    return [];
  }, [
    guidedFlow?.step,
    guidedFlow?.defaultPaymentTypeId,
    guidedFlow?.defaultPaymentTypeName,
    guidedLookupSearchText,
    isDvPartyPickerActive,
    isCaTypePickerActive,
    activeCashAdvanceTypes,
    isPaymentMethodPickerActive,
    isPartyPickerActive,
    isProjectPickerActive,
    isResponsibilityCenterPickerActive,
    activeResponsibilityCenters,
    dvPartyLookupQuery.data,
    paymentTypesQuery.data,
    projectLookupQuery.data,
    vendorLookupQuery.data,
  ]);
  const guidedLookupLoading = isDvPartyPickerActive
    ? dvPartyLookupQuery.isLoading
    : isCaTypePickerActive
      ? cashAdvanceTypesQuery.isLoading
    : isPaymentMethodPickerActive
      ? paymentTypesQuery.isLoading
      : isPartyPickerActive
        ? vendorLookupQuery.isLoading
        : isProjectPickerActive
          ? projectLookupQuery.isLoading
          : isResponsibilityCenterPickerActive && responsibilityCenterQuery.isLoading;
  const guidedLookupError = isDvPartyPickerActive
    ? Boolean(dvPartyLookupQuery.error)
    : isCaTypePickerActive
      ? Boolean(cashAdvanceTypesQuery.error)
    : isPaymentMethodPickerActive
      ? Boolean(paymentTypesQuery.error)
      : isPartyPickerActive
        ? Boolean(vendorLookupQuery.error)
        : isProjectPickerActive
          ? Boolean(projectLookupQuery.error)
          : isResponsibilityCenterPickerActive && Boolean(responsibilityCenterQuery.error);
  const guidedLookupCompanyUnavailable = activeCompanyId === null;
  const guidedLookupNoMatches = !guidedLookupLoading && guidedLookupChoices.length === 0;
  const guidedLookupSearchPlaceholder = isDvPartyPickerActive
    ? payeePartyType === "EMPLOYEE"
      ? "Search employees by name or code"
      : payeePartyType === "CUSTOMER"
      ? "Search customers by name or code"
      : "Search Parties by name or code"
    : isCaTypePickerActive
      ? "Search Cash Advance Types"
    : isPaymentMethodPickerActive
      ? "Search Payment Methods"
      : isPartyPickerActive
        ? "Search Vendors by name or code"
        : isResponsibilityCenterPickerActive
          ? "Search Responsibility Centers by name or code"
          : "Search Projects by name or code";
  const partyLookupSource = isDvPartyPickerActive ? (dvPartyLookupQuery.data ?? []) : (vendorLookupQuery.data ?? []);
  const searchedPartyName = guidedLookupSearchText.trim().toLocaleLowerCase();
  const canOfferProjectCreation =
    isProjectPickerActive &&
    searchedPartyName.length > 1 &&
    !(projectLookupQuery.data ?? []).some((project) =>
      [project.projectName, project.projectCode, project.name].some((value) => value.trim().toLocaleLowerCase() === searchedPartyName),
    );
  const canOfferResponsibilityCenterCreation =
    isResponsibilityCenterPickerActive &&
    canCreateResponsibilityCenter &&
    searchedPartyName.length > 1 &&
    !activeResponsibilityCenters.some((center) =>
      [center.name, center.code].some((value) => value.trim().toLocaleLowerCase() === searchedPartyName),
    );
  const canOfferPartyCreation =
    (isDvPartyPickerActive || isPartyPickerActive) &&
    searchedPartyName.length > 1 &&
    !partyLookupSource.some((party) =>
      [party.partyName, party.partyCode, party.name, party.value].some(
        (value) =>
          String(value ?? "")
            .trim()
            .toLocaleLowerCase() === searchedPartyName,
      ),
    );

  useEffect(() => {
    SaveAiAssistantChatMessages(messages);
  }, [messages]);

  useEffect(() => {
    SaveAiAssistantChatOpenState(isOpen);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    window.requestAnimationFrame(() => {
      const messagesContainer = messagesContainerRef.current;

      if (!messagesContainer) {
        return;
      }

      messagesContainer.scrollTop = Math.min(savedScrollTopRef.current, getMaxScrollTop(messagesContainer));
    });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !shouldStickToBottomRef.current) {
      return;
    }

    window.requestAnimationFrame(() => {
      const messagesContainer = messagesContainerRef.current;

      if (!messagesContainer) {
        return;
      }

      messagesContainer.scrollTop = messagesContainer.scrollHeight;
      saveMessagesScroll(messagesContainer);
    });
  }, [isOpen, isSending, messages.length]);

  function openChat() {
    setIsOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), AiAssistantChatInputFocusDelayMs);
  }

  function closeChat() {
    const messagesContainer = messagesContainerRef.current;

    if (messagesContainer) {
      saveMessagesScroll(messagesContainer);
    }

    setIsOpen(false);
  }

  /**
   * Starts a fresh conversation: clears visible messages, the typed draft, any guided draft in progress,
   * open create forms and picker searches. No chat history is kept, so the previous conversation is discarded.
   */
  function startNewChat() {
    resetChatSession();
    setMessages(AiAssistantInitialMessages);
    setSuggestedChoices(QuickStartChoices);
    setGuidedFlow(null);
    window.setTimeout(() => inputRef.current?.focus(), AiAssistantChatInputFocusDelayMs);
  }

  /** Drops in-flight replies and clears drafts, forms, searches and scroll state shared by New Chat and new documents. */
  function resetChatSession() {
    chatSessionRef.current += 1;
    setInput("");
    setIsSending(false);
    setItemSearchText("");
    setSourceSearchText("");
    setGuidedLookupSearchText("");
    setIsMissingItemFormActive(false);
    setMissingItemName("");
    setMissingItemCode("");
    setMissingItemType("Goods");
    setMissingItemCategoryId("");
    setMissingItemUomId("");
    setMissingItemCost("");
    setMissingItemWholesalePrice("");
    setIsCreatingItem(false);
    setMissingItemError("");
    setIsMissingProjectFormActive(false);
    setMissingProjectValues(ProjectMaintenanceInitialFormValues);
    setIsCreatingProject(false);
    setMissingProjectError("");
    setIsMissingResponsibilityCenterFormActive(false);
    setMissingResponsibilityCenterValues(ResponsibilityCenterInitialFormValues);
    setIsCreatingResponsibilityCenter(false);
    setMissingResponsibilityCenterError("");
    setIsMissingUomFormActive(false);
    setMissingUomValues(createUnitOfMeasurementFormValues());
    setIsCreatingUom(false);
    setMissingUomError("");
    setIsMissingPartyFormActive(false);
    setMissingPartyName("");
    setMissingPartyCode("");
    setMissingPartyClassification("Non-Individual");
    setMissingPartyType("Vendor");
    setMissingPartyFirstName("");
    setMissingPartyLastName("");
    setMissingPartyEntityType("Corporation");
    setIsCreatingParty(false);
    setMissingPartyError("");
    setApvLineDrafts([createAssistantApvLineDraft()]);
    setApvLinesError("");
    setDvLineDrafts([createAssistantDvLineDraft()]);
    setDvLinesError("");
    setDvTypeDrawerLineKey(null);
    setPjPayableAccountChoice(undefined);
    savedScrollTopRef.current = 0;
    shouldStickToBottomRef.current = true;
  }

  function updateApvLineDraft(key: string, field: "particulars" | "amount", value: string) {
    setApvLineDrafts((current) => current.map((draft) => (draft.key === key ? { ...draft, [field]: value } : draft)));
    setApvLinesError("");
  }

  function setApvLineAccount(key: string, account: { id: string; accountNumber: string; accountName: string } | null) {
    setApvLineDrafts((current) =>
      current.map((draft) =>
        draft.key === key
          ? {
              ...draft,
              // "fallback:" ids are placeholders for accounts without a saved id; the APV resolves those by code.
              accountId: account && !account.id.startsWith("fallback:") ? account.id : "",
              accountCode: account?.accountNumber ?? "",
              accountName: account?.accountName ?? "",
            }
          : draft,
      ),
    );
    setApvLinesError("");
  }

  function addApvLineDraft() {
    setApvLineDrafts((current) => [...current, createAssistantApvLineDraft()]);
  }

  function removeApvLineDraft(key: string) {
    setApvLineDrafts((current) => (current.length > 1 ? current.filter((draft) => draft.key !== key) : [createAssistantApvLineDraft()]));
    setApvLinesError("");
  }

  function setPjPayableAccount(account: { id: string; accountNumber: string; accountName: string } | null) {
    setPjPayableAccountChoice(account ? createPjPayableAccount(account) : null);
    setApvLinesError("");
  }

  function openPjWithLines(flow: GuidedFlow) {
    const vendor = { code: flow.supplierCode ?? "", name: flow.supplierName ?? "" };
    const { lines, error } = validateAssistantPjForm({ vendorCode: vendor.code, payableAccount: pjPayableAccount, drafts: apvLineDrafts });
    if (error || !pjPayableAccount) {
      setApvLinesError(error || "Choose the payable account (credit).");
      return;
    }

    const total = lines.reduce((sum, line) => sum + line.amount, 0);
    const payableLabel = [pjPayableAccount.accountCode, pjPayableAccount.accountName].filter(Boolean).join(" · ");
    setGuidedFlow(null);
    setApvLinesError("");
    setSuggestedChoices([]);
    setMessages((current) => [
      ...current,
      {
        role: "user",
        content: `PJ debit lines:\n${formatAssistantApvLines(lines)}\nPayable account (credit): ${payableLabel}`,
      },
      {
        role: "assistant",
        content: `I opened a new Purchase Journal for ${vendor.name || vendor.code} with ${lines.length} debit line${lines.length === 1 ? "" : "s"} and a ${formatAssistantApvAmount(total)} credit to ${payableLabel}, so the entries balance. Review VAT and the dates, then save.`,
      },
    ]);
    SaveAiAssistantPurchaseJournalPrefill({
      vendorCode: vendor.code,
      vendorName: vendor.name,
      invoiceNo: flow.invoiceNo,
      responsibilityCenterId: flow.responsibilityCenterId,
      responsibilityCenterName: flow.responsibilityCenterName,
      lines,
      payableAccount: pjPayableAccount,
    });
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${PurchaseJournalHref}/add?assistant=1&assistantRequest=${Date.now()}`);
  }

  function openApvWithLines() {
    if (!isApvLinesFormActive || !guidedFlow) return;
    if (guidedFlow.document === GuidedDocuments.PurchaseJournal) {
      openPjWithLines(guidedFlow);
      return;
    }
    const party = { code: guidedFlow.supplierCode ?? "", name: guidedFlow.supplierName ?? "" };
    const project = { code: guidedFlow.projectCode ?? "", name: guidedFlow.projectName ?? "" };
    const { lines, error } = validateAssistantApvForm({ partyCode: party.code, drafts: apvLineDrafts });
    if (error) {
      setApvLinesError(error);
      return;
    }

    setGuidedFlow(null);
    setApvLinesError("");
    setSuggestedChoices([]);
    setMessages((current) => [
      ...current,
      {
        role: "user",
        content: [
          `Party Name: ${party.name || party.code}`,
          project.name ? `Project Name: ${project.name}` : "",
          `APV expense lines:\n${formatAssistantApvLines(lines)}`,
        ]
          .filter(Boolean)
          .join("\n"),
      },
      {
        role: "assistant",
        content: `I opened a new Accounts Payable Voucher for ${party.name || party.code} with ${lines.length} expense line${lines.length === 1 ? "" : "s"}. Review VAT and EWT, then save.`,
      },
    ]);
    SaveAiAssistantTransactionPrefill("APV", {
      expenseLines: lines,
      partyCode: party.code,
      partyName: party.name,
      projectCode: project.code || undefined,
      projectName: project.name || undefined,
    });
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${AccountsPayableVoucherHref}/add?assistant=1&assistantRequest=${Date.now()}`);
  }

  function updateDvLineDraft(key: string, field: "particulars" | "amount", value: string) {
    setDvLineDrafts((current) => current.map((draft) => (draft.key === key ? { ...draft, [field]: value } : draft)));
    setDvLinesError("");
  }

  function setDvLineDisbursementType(key: string, option: ModuleChartAccount | null) {
    setDvLineDrafts((current) => current.map((draft) => (draft.key === key ? applyAssistantDvDisbursementType(draft, option) : draft)));
    setDvLinesError("");
  }

  function addDvLineDraft() {
    setDvLineDrafts((current) => [...current, createAssistantDvLineDraft()]);
  }

  function removeDvLineDraft(key: string) {
    setDvLineDrafts((current) => (current.length > 1 ? current.filter((draft) => draft.key !== key) : [createAssistantDvLineDraft()]));
    setDvLinesError("");
  }

  async function handleDisbursementTypeSaved(savedRecord?: DisbursementType) {
    const lineKey = dvTypeDrawerLineKey;
    setDvTypeDrawerLineKey(null);
    const chatSession = chatSessionRef.current;
    const refreshedOptions = isRfpLinesFormActive
      ? createRequestForPaymentAssistantDisbursementTypeOptions(
          await queryClient.fetchQuery({
            queryKey: [...DisbursementTypeQueryKeys.lookups({}, "disbursement"), activeCompanyId],
            queryFn: () => fetchDisbursementTypeLookupOptions({}, "disbursement"),
            staleTime: 0,
          }),
        )
      : createPaymentVoucherMaintenanceTypeAccountOptions(
          await queryClient.fetchQuery({
            queryKey: DisbursementVoucherQueryKeys.voucherMaintenanceTypes(activeCompanyId),
            queryFn: fetchJournalVoucherMaintenanceTypes,
            staleTime: 0,
          }),
        );
    if (chatSession !== chatSessionRef.current || !lineKey || !savedRecord) return;
    // Select the new type on the line that asked for it, matched by name in the refreshed options.
    const savedName = savedRecord.disbursementTypeName.trim().toLocaleLowerCase();
    const option = refreshedOptions.find(
      (candidate) => candidate.accountName.trim().toLocaleLowerCase() === savedName,
    );
    if (option) setDvLineDisbursementType(lineKey, option);
  }

  function openDvWithLines() {
    if (!isDvLinesFormActive || !guidedFlow) return;
    const { lines, error } = validateAssistantDvLineDrafts(dvLineDrafts);
    if (error) {
      setDvLinesError(error);
      return;
    }

    const flow = guidedFlow;
    setGuidedFlow(null);
    setDvLinesError("");
    setSuggestedChoices([]);
    if (flow.document === GuidedDocuments.RequestForPayment) {
      if (!flow.partyCode || !flow.partyName) {
        setMessages((current) => [...current, { role: "assistant", content: "Choose the Requestor first." }]);
        return;
      }
      setMessages((current) => [
        ...current,
        { role: "user", content: `RFP detail lines:\n${formatAssistantDvLines(lines)}` },
        {
          role: "assistant",
          content: `I opened a new Request for Payment for ${flow.partyName} with ${lines.length} detail line${lines.length === 1 ? "" : "s"}. Check the dates, review VAT and EWT, then save and submit it. Once it is approved, I can prepare the Cash Voucher or Disbursement Voucher that pays it.`,
        },
      ]);
      SaveAiAssistantRequestForPaymentPrefill({
        partyCode: flow.partyCode,
        partyName: flow.partyName,
        paymentMethod: flow.paymentMethod,
        projectCode: flow.projectCode,
        projectName: flow.projectName,
        responsibilityCenterId: flow.responsibilityCenterId,
        responsibilityCenterCode: flow.responsibilityCenterCode,
        responsibilityCenterName: flow.responsibilityCenterName,
        expenseLines: lines,
      });
      window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
      router.push(`${RequestForPaymentAddLink}?assistant=1&assistantRequest=${Date.now()}`);
      return;
    }
    if (flow.document === GuidedDocuments.CashVoucher) {
      setMessages((current) => [
        ...current,
        { role: "user", content: `CV detail lines:\n${formatAssistantDvLines(lines)}` },
        {
          role: "assistant",
          content: `I opened a new Cash Voucher for ${flow.partyName ?? ""} with ${lines.length} detail line${lines.length === 1 ? "" : "s"}. Review VAT and EWT, then save.`,
        },
      ]);
      SaveAiAssistantCashVoucherPrefill({
        partyCode: flow.partyCode,
        partyName: flow.partyName,
        projectCode: flow.projectCode,
        projectName: flow.projectName,
        responsibilityCenterId: flow.responsibilityCenterId,
        responsibilityCenterName: flow.responsibilityCenterName,
        expenseLines: lines,
      });
      window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
      router.push(`${CashVoucherAddLink}?assistant=1&assistantRequest=${Date.now()}`);
      return;
    }
    setMessages((current) => [
      ...current,
      { role: "user", content: `DV detail lines:\n${formatAssistantDvLines(lines)}` },
      {
        role: "assistant",
        content: `I opened a new Disbursement Voucher for ${flow.partyName ?? ""} with ${lines.length} detail line${lines.length === 1 ? "" : "s"}. ${flow.paymentMethod ? "Choose the bank account, review" : "Choose a Payment Method, review"} VAT and EWT, then save.`,
      },
    ]);
    SaveAiAssistantDisbursementVoucherPrefill({
      partyCode: flow.partyCode,
      partyName: flow.partyName,
      paymentMethod: flow.paymentMethod,
      projectCode: flow.projectCode,
      projectName: flow.projectName,
      responsibilityCenterId: flow.responsibilityCenterId,
      responsibilityCenterName: flow.responsibilityCenterName,
      expenseLines: lines,
    });
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${DisbursementVoucherAddLink}?assistant=1&assistantRequest=${Date.now()}`);
  }

  function saveMessagesScroll(messagesContainer: HTMLDivElement) {
    savedScrollTopRef.current = messagesContainer.scrollTop;
    shouldStickToBottomRef.current = isScrolledNearBottom(messagesContainer);
  }

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextInput = input.trim();

    if (!nextInput || isSending) {
      return;
    }

    await submitMessageText(nextInput);
  }

  /**
   * Personal display preferences (dark mode, accent color) are applied on the client: they live in
   * the account preferences store, need no permission and no backend round trip.
   */
  function applyPreferenceIntent(message: string) {
    const intent = parseAiAssistantPreferenceIntent(message);
    if (!intent) return false;

    const preferences = useAccountPreferences.getState();
    const replies: string[] = [];
    if (intent.theme) {
      const nextTheme = intent.theme === "toggle"
        ? (preferences.theme === "midnight-dark" ? "classic-light" : "midnight-dark")
        : intent.theme;
      preferences.setTheme(nextTheme);
      replies.push(nextTheme === "midnight-dark" ? "Dark mode is on." : nextTheme === "classic-light" ? "Dark mode is off (light mode)." : "The theme now follows your system setting.");
    }
    if (intent.accentColor) {
      preferences.setAccentColor(intent.accentColor);
      replies.push(`The accent color is now ${getAiAssistantAccentColorLabel(intent.accentColor)}.`);
    }
    if (intent.unknownColor && !intent.accentColor) {
      replies.push(`"${intent.unknownColor}" is not an available accent color. Choose one of: ${AiAssistantAccentColorNames.join(", ")}.`);
    }

    setMessages((current) => [...current, { role: "user", content: message }, { role: "assistant", content: replies.join(" ") }]);
    setSuggestedChoices([]);
    setInput("");
    return true;
  }

  /** Direct read-only reply with link choices; the chat never stays in a guided flow for these. */
  async function replyWithCashAdvanceData(
    userLabel: string,
    load: () => Promise<{ message: string; choices: AiAssistantSuggestedChoice[] }>,
    fallbackError: string,
  ) {
    setMessages((current) => [...current, { role: "user", content: userLabel }]);
    setSuggestedChoices([]);
    setInput("");
    setIsSending(true);
    const chatSession = chatSessionRef.current;
    try {
      const reply = await load();
      if (chatSession !== chatSessionRef.current) return;
      setMessages((current) => [...current, { role: "assistant", content: reply.message }]);
      setSuggestedChoices(reply.choices.length ? reply.choices : QuickStartChoices);
    } catch (error) {
      if (chatSession !== chatSessionRef.current) return;
      setMessages((current) => [...current, { role: "assistant", content: getApiErrorMessage(error, fallbackError) }]);
      setSuggestedChoices(QuickStartChoices);
    } finally {
      if (chatSession === chatSessionRef.current) setIsSending(false);
    }
  }

  /** Text intent only (never a menu choice), for users who can manage Cash Advance Settings. */
  async function showCashAdvanceSettings(userLabel: string, topic: CashAdvanceAssistantSettingsTopic | null) {
    const permissions = GetAuthProfileAccess(authProfileQuery.data)?.permissions;
    if (!canCreateChartAccount && !hasAssistantModulePermission(permissions, CashAdvanceSettingsPermissionCode, "update")) {
      setMessages((current) => [
        ...current,
        { role: "user", content: userLabel },
        { role: "assistant", content: "You do not have permission to view Cash Advance Settings." },
      ]);
      setSuggestedChoices(QuickStartChoices);
      setInput("");
      return;
    }
    await replyWithCashAdvanceData(
      userLabel,
      async () => describeCashAdvanceSettings(await fetchCashAdvanceSettingsLayers(activeBranchId), topic, activeBranchName ? `branch ${activeBranchName}` : "the company"),
      "Unable to load Cash Advance Settings.",
    );
  }

  async function showCashAdvanceProcess(userLabel: string) {
    const permissions = GetAuthProfileAccess(authProfileQuery.data)?.permissions;
    const can = (moduleCode: string) => canCreateChartAccount || hasAssistantModulePermission(permissions, moduleCode, "create");
    await replyWithCashAdvanceData(
      userLabel,
      async () =>
        describeCashAdvanceProcess((await fetchModuleSettings(activeBranchId)).cashAdvance, {
          canCreateCashAdvance: can("CA"),
          canSettle: can("OR") || can("CR") || can("AR") || can("CV") || can("DV"),
        }),
      "Unable to load the Cash Advance Process.",
    );
  }

  async function submitMessageText(message: string) {
    const nextInput = message.trim();

    if (!nextInput || isSending) {
      return;
    }

    if (!guidedFlow && applyPreferenceIntent(nextInput)) {
      return;
    }

    if (!guidedFlow) {
      const settingsIntent = parseCashAdvanceSettingsIntent(nextInput);
      if (settingsIntent) {
        void showCashAdvanceSettings(nextInput, settingsIntent.topic);
        return;
      }
      if (parseCashAdvanceProcessIntent(nextInput)) {
        void showCashAdvanceProcess(nextInput);
        return;
      }
    }

    if (!guidedFlow) {
      const purchaseIntent = parsePurchaseIntent(nextInput);
      if (purchaseIntent) {
        startGuidedSession(purchaseIntent.document, nextInput, purchaseIntent.items);
        return;
      }
      // Fund vouchers and fund status need the fund picker and its balance check, which the backend draft cannot do.
      const fundIntent = parseFundIntent(nextInput);
      if (fundIntent) {
        startGuidedSession(fundIntent.document, nextInput);
        setGuidedFlow((current) => (current ? { ...current, amount: fundIntent.amount, purpose: fundIntent.purpose } : current));
        if (fundIntent.fundSearch) setSourceSearchText(fundIntent.fundSearch);
        return;
      }
    }

    if (guidedFlow) {
      handleGuidedResponse(nextInput, nextInput);
      return;
    }

    const nextMessages: AiAssistantChatMessage[] = [...messages, { role: "user", content: nextInput }];

    setMessages(nextMessages);
    setSuggestedChoices([]);
    setInput("");
    setIsSending(true);
    const chatSession = chatSessionRef.current;

    try {
      const response = await SendAiAssistantMessage({
        currentPath: pathname,
        history: messages,
        message: nextInput,
      });

      if (chatSession !== chatSessionRef.current) return;
      setMessages((current) => [...current, { role: "assistant", content: response.message }]);
      setSuggestedChoices(QuickStartChoices);
      DispatchAiAssistantAction({
        action: response.action,
        currentPath: pathname,
        navigate: (route) => router.push(route),
      });
    } catch (error) {
      if (chatSession !== chatSessionRef.current) return;
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: error instanceof Error ? error.message : AiAssistantFallbackErrorMessage,
        },
      ]);
      setSuggestedChoices(QuickStartChoices);
    } finally {
      if (chatSession === chatSessionRef.current) setIsSending(false);
    }
  }

  function selectSuggestedChoice(choice: AiAssistantSuggestedChoice) {
    if (choice.href) {
      router.push(choice.href);
      return;
    }

    if (choice.document === "cash_advance_process") {
      void showCashAdvanceProcess(choice.label);
      return;
    }

    if (choice.document === "choose_purchase_document") {
      const groupChoices = TransactionGroupChoices[choice.value];
      setMessages((current) => [
        ...current,
        { role: "user", content: choice.label },
        {
          role: "assistant",
          content: groupChoices
            ? `Which ${choice.label} transaction would you like to prepare?`
            : "Which transaction would you like to prepare?",
        },
      ]);
      setSuggestedChoices(groupChoices ?? PurchaseDocumentChoices);
      return;
    }

    if (choice.document) {
      startGuidedSession(choice.document, choice.label);
      return;
    }

    if (guidedFlow) {
      handleGuidedResponse(choice.value, choice.label, choice.item, choice.record, choice.party, choice.project);
      return;
    }

    void submitMessageText(choice.value);
  }

  function goBack() {
    if (!guidedFlow) {
      return;
    }

    const previousFlow = getPreviousGuidedFlow(guidedFlow);
    setIsMissingItemFormActive(false);
    setIsMissingPartyFormActive(false);
    setInput("");
    setMessages((current) => [
      ...current,
      { role: "user", content: "Go back" },
      {
        role: "assistant",
        content: previousFlow ? getGuidedQuestion(previousFlow).message : "Which transaction would you like to prepare?",
      },
    ]);

    if (!previousFlow) {
      setGuidedFlow(null);
      setSuggestedChoices(PurchaseDocumentChoices);
      setSourceSearchText("");
      setGuidedLookupSearchText("");
      return;
    }

    setGuidedFlow(previousFlow);
    setSuggestedChoices(getGuidedQuestion(previousFlow).choices);
    setGuidedLookupSearchText("");
    if (previousFlow.step === GuidedSteps.ItemDescription) {
      setItemSearchText("");
    }
    if (
      previousFlow.step === GuidedSteps.SelectPurchaseRequest ||
      previousFlow.step === GuidedSteps.SelectPurchaseOrder ||
      previousFlow.step === GuidedSteps.SelectApv ||
      previousFlow.step === GuidedSteps.SelectCashAdvance ||
      previousFlow.step === GuidedSteps.SelectRequestForPayment ||
      previousFlow.step === GuidedSteps.SelectCaToSettle ||
      previousFlow.step === GuidedSteps.SelectPcFund ||
      previousFlow.step === GuidedSteps.SelectPcvForPcr ||
      previousFlow.step === GuidedSteps.SelectJvSourceVoucher ||
      previousFlow.step === GuidedSteps.SelectJvSettlement ||
      previousFlow.step === GuidedSteps.SelectReceiptDraft
    ) {
      setSourceSearchText("");
    }
  }

  function startGuidedSession(document: GuidedDocument, userLabel: string, requestedItems?: RequestedItem[]) {
    const nextFlow: GuidedFlow =
      document === GuidedDocuments.PurchaseOrder && !requestedItems?.length
        ? { document, step: GuidedSteps.PoSourceChoice }
        : document === GuidedDocuments.PurchaseRequest || document === GuidedDocuments.PurchaseOrder
        ? {
            document,
            step: GuidedSteps.PurchaseType,
            requestedItems: requestedItems?.length ? requestedItems : undefined,
            requestedItemIndex: requestedItems?.length ? 0 : undefined,
          }
        : document === GuidedDocuments.AccountsPayableVoucher
          ? { document, step: GuidedSteps.ApvSourceChoice }
          : document === GuidedDocuments.PurchaseJournal
            ? { document, step: GuidedSteps.PurchaseOrderSupplier }
            : document === GuidedDocuments.CashAdvance || document === GuidedDocuments.RequestForPayment
              ? { document, step: GuidedSteps.DvPayee }
              : document === GuidedDocuments.JournalVoucher
                ? { document, step: GuidedSteps.JvSourceChoice }
                : isCashReceiptDocument(document)
                  ? { document, step: GuidedSteps.CrSourceChoice }
                  : document === GuidedDocuments.CashAdvanceSettlement
                  ? { document, step: GuidedSteps.SelectCaToSettle }
                  : document === GuidedDocuments.PettyCashReplenishment || document === GuidedDocuments.RevolvingFundReplenishment
                  ? { document, step: GuidedSteps.SelectPcvForPcr }
                  : isFundProcessDocument(document)
                  ? { document, step: GuidedSteps.SelectPcFund }
                  : { document, step: GuidedSteps.DvSourceChoice };
    const assistantMessage = getGuidedQuestion(nextFlow);
    const progressTitle = getAssistantGuidedProgress(nextFlow)?.title;
    // A fund process is not a document to prepare: the chat walks through the fund's steps.
    const isFundProcess = document === GuidedDocuments.PettyCashFundStatus || document === GuidedDocuments.RevolvingFundProcess;
    const introText = !progressTitle
      ? ""
      : isFundProcess
        ? `Let’s go through the ${progressTitle}. I’ll guide you step by step.\n\n`
        : `Let’s prepare ${/^[AEIOU]/.test(progressTitle) ? "an" : "a"} ${progressTitle}. I’ll guide you step by step.\n\n`;
    const assistantText = requestedItems?.length
      ? `${introText}I found ${requestedItems.length} item${requestedItems.length === 1 ? "" : "s"} in your request. I’ll check each one against the catalog and ask for any missing quantities. ${assistantMessage.message}`
      : `${introText}${assistantMessage.message}`;

    // A new PR/PO/APV/DV starts a fresh chat: the previous conversation and drafts are cleared.
    resetChatSession();
    setSourceSearchText("");
    setGuidedFlow(nextFlow);
    setSuggestedChoices(assistantMessage.choices);
    setMessages([
      { role: "user", content: userLabel },
      { role: "assistant", content: assistantText },
    ]);
  }

  function handleGuidedResponse(
    value: string,
    displayText: string,
    selectedItem?: AiAssistantSuggestedChoice["item"],
    selectedRecord?: GuidedSourceRecord,
    selectedParty?: GuidedParty,
    selectedProject?: GuidedProject,
  ) {
    const activeFlow = guidedFlow;

    if (!activeFlow) {
      return;
    }

    const normalized = value.trim().toLowerCase();
    const appendAssistant = (message: string, choices: AiAssistantSuggestedChoice[] = []) => {
      setMessages((current) => [...current, { role: "user", content: displayText }, { role: "assistant", content: message }]);
      setSuggestedChoices(choices);
    };

    setInput("");

    if (normalized === "cancel" || normalized === "__cancel__") {
      setGuidedFlow(null);
      appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
      return;
    }

    const matchingSource = selectedRecord ?? sourcePickerChoices.find((choice) => choice.value.trim().toLowerCase() === normalized)?.record;
    const matchingGuidedChoice = guidedLookupChoices.find((choice) =>
      [choice.value, choice.label, choice.party?.code, choice.party?.name].some(
        (candidate) => candidate?.trim().toLocaleLowerCase() === normalized,
      ),
    );
    const matchingParty = selectedParty ?? matchingGuidedChoice?.party;
    const matchingProject = selectedProject ?? matchingGuidedChoice?.project;

    if (normalized === "__register_item__") {
      openMissingItemForm(activeFlow, getCurrentRequestedItem(activeFlow)?.name || itemSearchText.trim() || activeFlow.description || "");
      return;
    }

    if (normalized === "__create_party__") {
      openMissingPartyForm(guidedLookupSearchText.trim());
      return;
    }

    if (normalized === "__create_project__") {
      openMissingProjectForm(guidedLookupSearchText.trim());
      return;
    }

    if (normalized === "__create_responsibility_center__") {
      openMissingResponsibilityCenterForm(guidedLookupSearchText.trim());
      return;
    }

    if (activeFlow.document === GuidedDocuments.PurchaseRequest || activeFlow.document === GuidedDocuments.PurchaseOrder) {
      handlePurchaseRequestGuidedResponse(activeFlow, value, normalized, selectedItem, matchingSource, matchingParty, matchingProject, appendAssistant);
      return;
    }

    if (activeFlow.document === GuidedDocuments.PurchaseJournal) {
      if (activeFlow.step === GuidedSteps.PjInvoice || activeFlow.step === GuidedSteps.PjLines) {
        handlePurchaseJournalGuidedResponse(activeFlow, value, normalized, appendAssistant);
        return;
      }
      // Vendor and Responsibility Center steps are shared with the PO/APV flow.
      handlePurchaseRequestGuidedResponse(activeFlow, value, normalized, selectedItem, matchingSource, matchingParty, matchingProject, appendAssistant);
      return;
    }

    if (activeFlow.document === GuidedDocuments.JournalVoucher) {
      handleJournalVoucherGuidedResponse(activeFlow, normalized, matchingSource, appendAssistant);
      return;
    }

    if (activeFlow.document === GuidedDocuments.CashAdvanceSettlement) {
      void handleCashAdvanceSettlementGuidedResponse(activeFlow, normalized, matchingSource, appendAssistant);
      return;
    }

    if (isFundProcessDocument(activeFlow.document)) {
      void handleFundGuidedResponse(activeFlow, value, normalized, matchingSource, appendAssistant);
      return;
    }

    if (activeFlow.step === GuidedSteps.SelectJvSettlement) {
      handleJvSettlementGuidedResponse(activeFlow, normalized, matchingSource, appendAssistant);
      return;
    }

    if (isCashReceiptDocument(activeFlow.document)) {
      handleCashReceiptGuidedResponse(activeFlow, value, normalized, matchingSource, matchingParty, appendAssistant);
      return;
    }

    if (activeFlow.document === GuidedDocuments.CashAdvance && !DvSharedSteps.has(activeFlow.step)) {
      handleCashAdvanceGuidedResponse(activeFlow, value, normalized, matchingParty, appendAssistant);
      return;
    }

    if ((isDvLikeDocument(activeFlow.document) || activeFlow.document === GuidedDocuments.CashAdvance) && DvSharedSteps.has(activeFlow.step)) {
      handlePurchaseRequestGuidedResponse(activeFlow, value, normalized, selectedItem, matchingSource, matchingParty, matchingProject, appendAssistant);
      return;
    }

    if (activeFlow.document === GuidedDocuments.AccountsPayableVoucher && SharedPartyProjectSteps.has(activeFlow.step)) {
      handlePurchaseRequestGuidedResponse(activeFlow, value, normalized, selectedItem, matchingSource, matchingParty, matchingProject, appendAssistant);
      return;
    }

    if (activeFlow.document === GuidedDocuments.AccountsPayableVoucher) {
      handleAccountsPayableVoucherGuidedResponse(activeFlow, normalized, matchingSource, appendAssistant);
      return;
    }

    handleDisbursementVoucherGuidedResponse(activeFlow, normalized, matchingSource, matchingParty, appendAssistant, value);
  }

  function handlePurchaseRequestGuidedResponse(
    flow: GuidedFlow,
    value: string,
    normalized: string,
    selectedItem: AiAssistantSuggestedChoice["item"],
    source: GuidedSourceRecord | undefined,
    selectedParty: GuidedParty | undefined,
    selectedProject: GuidedProject | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    let nextFlow: GuidedFlow = { ...flow };
    const purchaseTypes = flow.document === GuidedDocuments.PurchaseOrder ? PurchaseOrderTypeOptions : PurchaseRequestTypeOptions;

    switch (flow.step) {
      case GuidedSteps.PoSourceChoice:
        if (normalized === "__choose_pr__") {
          setSourceSearchText("");
          nextFlow = { ...flow, step: GuidedSteps.SelectPurchaseRequest };
          break;
        }
        if (normalized === "__blank_po__") {
          nextFlow = { ...flow, step: GuidedSteps.PurchaseType };
          break;
        }
        appendAssistant("Choose a Purchase Request to copy, or start a blank Purchase Order.", getGuidedQuestion(flow).choices);
        return;
      case GuidedSteps.SelectPurchaseRequest:
        if (normalized === "__blank_po__") {
          nextFlow = { ...flow, step: GuidedSteps.PurchaseType };
          break;
        }
        if (source?.kind !== GuidedDocuments.PurchaseRequest) {
          appendAssistant("Choose a closed Purchase Request from the results, or start a blank Purchase Order.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant(`I opened a Purchase Order copied from ${source.transactionNo}. Review the supplier and item details before saving.`);
        window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
        router.push(`${PurchaseOrderHref}/add?sourcePurchaseRequestId=${encodeURIComponent(source.id)}`);
        return;
      case GuidedSteps.PurchaseType:
        if (!purchaseTypes.some((purchaseType) => purchaseType.toLowerCase() === normalized)) {
          const requestedItems = parseRequestedItems(value);
          if (requestedItems.length) {
            const requestedType = [...purchaseTypes]
              .sort((left, right) => right.length - left.length)
              .find((purchaseType) => normalized.includes(purchaseType.toLocaleLowerCase()));
            nextFlow = {
              ...flow,
              requestedItems,
              requestedItemIndex: 0,
              step: GuidedSteps.PurchaseType,
            };
            if (requestedType) nextFlow = getFlowForPurchaseType(nextFlow, requestedType);
            setGuidedFlow(nextFlow);
            setItemSearchText(nextFlow.step === GuidedSteps.ItemDescription ? requestedItems[0].name : "");
            if (requestedType) {
              const nextPrompt = getGuidedQuestion(nextFlow);
              appendAssistant(
                `I found ${requestedItems.length} item${requestedItems.length === 1 ? "" : "s"} in your request. ${nextPrompt.message}`,
                nextPrompt.choices,
              );
            } else {
              appendAssistant(
                `I found ${requestedItems.length} item${requestedItems.length === 1 ? "" : "s"} in your request. What kind of ${flow.document === GuidedDocuments.PurchaseOrder ? "Purchase Order" : "Purchase Request"} should I prepare?`,
                toChoices(purchaseTypes),
              );
            }
            return;
          }
          appendAssistant(
            `Choose the ${flow.document === GuidedDocuments.PurchaseOrder ? "Purchase Order" : "Purchase Request"} type to continue.`,
            toChoices(purchaseTypes),
          );
          return;
        }
        nextFlow = getFlowForPurchaseType(
          flow,
          purchaseTypes.find((purchaseType) => purchaseType.toLowerCase() === normalized)!,
        );
        setItemSearchText(nextFlow.step === GuidedSteps.ItemDescription ? (getCurrentRequestedItem(nextFlow)?.name ?? "") : "");
        break;
      case GuidedSteps.ItemDescription:
        if (normalized === "__enter_item__") {
          setItemSearchText("");
          setGuidedFlow({ ...flow, step: GuidedSteps.ItemDescriptionCustom });
          appendAssistant("Type the item or service you want to request.");
          return;
        }
        {
          const requestedItems = parseRequestedItems(value);
          const isMultiItemRequest =
            requestedItems.length > 1 ||
            (requestedItems.length === 1 && requestedItems[0].name.toLocaleLowerCase() !== value.trim().toLocaleLowerCase());
          if (isMultiItemRequest) {
            nextFlow = { ...flow, requestedItems, requestedItemIndex: 0 };
            if (flow.purchaseType === "Services") {
              nextFlow = getFlowForPurchaseType(nextFlow, "Services");
            }
            setItemSearchText(nextFlow.step === GuidedSteps.ItemDescription ? requestedItems[0].name : "");
            setGuidedFlow(nextFlow);
            appendAssistant(
              nextFlow.step === GuidedSteps.ItemDescription
                ? `I found ${requestedItems.length} requested items. I’ll match ${requestedItems[0].name} first, then check the rest one by one.`
                : `I found ${requestedItems.length} requested services. I’ll prepare ${requestedItems[0].name} first, then ask about the rest.`,
            );
            return;
          }
        }
        if (!value.trim()) {
          appendAssistant("Please enter an item or service description.");
          return;
        }
        nextFlow = selectedItem
          ? {
              ...flow,
              description: selectedItem.description || value.trim(),
              itemId: selectedItem.itemId,
              itemCode: selectedItem.itemCode,
              barcode: selectedItem.barcode,
              uom: selectedItem.uom || undefined,
              cost: Number(selectedItem.cost) || 0,
              quantity: getCurrentRequestedItem(flow)?.quantity,
              step: getCurrentRequestedItem(flow)?.quantity ? GuidedSteps.ItemReview : GuidedSteps.Quantity,
            }
          : { ...flow, description: value.trim(), step: GuidedSteps.Quantity };
        setItemSearchText("");
        break;
      case GuidedSteps.ItemDescriptionCustom:
        if (normalized === "__use_unregistered_item__") {
          if (!flow.description) {
            appendAssistant("Type the item or service you want to request.");
            return;
          }
          setIsMissingItemFormActive(false);
          nextFlow = {
            ...flow,
            quantity: getCurrentRequestedItem(flow)?.quantity,
            step: getCurrentRequestedItem(flow)?.quantity ? GuidedSteps.Uom : GuidedSteps.Quantity,
          };
          break;
        }
        {
          const requestedItems = parseRequestedItems(value);
          if (requestedItems.length > 1) {
            nextFlow = { ...flow, requestedItems, requestedItemIndex: 0, step: GuidedSteps.ItemDescription };
            if (flow.purchaseType === "Services") {
              nextFlow = getFlowForPurchaseType(nextFlow, "Services");
            }
            setItemSearchText(nextFlow.step === GuidedSteps.ItemDescription ? requestedItems[0].name : "");
            setGuidedFlow(nextFlow);
            appendAssistant(
              nextFlow.step === GuidedSteps.ItemDescription
                ? `I found ${requestedItems.length} requested items. I’ll match ${requestedItems[0].name} first, then check the rest one by one.`
                : `I found ${requestedItems.length} requested services. I’ll prepare ${requestedItems[0].name} first, then ask about the rest.`,
            );
            return;
          }
        }
        if (!value.trim()) {
          appendAssistant("Please enter an item or service description.");
          return;
        }
        if (flow.purchaseType !== "Services") {
          const typedItem = value.trim().toLocaleLowerCase();
          const catalogItem = (purchasableItemsQuery.data ?? []).find((item) =>
            [item.name, item.code, item.skuCode, item.barcode].some((candidate) => candidate?.trim().toLocaleLowerCase() === typedItem),
          );
          if (catalogItem) {
            setIsMissingItemFormActive(false);
            nextFlow = {
              ...flow,
              description: catalogItem.description || catalogItem.name,
              itemId: catalogItem.id,
              itemCode: catalogItem.code,
              barcode: catalogItem.barcode,
              uom: catalogItem.uom || undefined,
              cost: Number(catalogItem.costPrice) || 0,
              quantity: getCurrentRequestedItem(flow)?.quantity,
              step: getCurrentRequestedItem(flow)?.quantity ? GuidedSteps.ItemReview : GuidedSteps.Quantity,
            };
            break;
          }
          // New item: show the in-chat form. Saving it creates the record in Item Management.
          const pendingFlow: GuidedFlow = { ...flow, description: value.trim() };
          setGuidedFlow(pendingFlow);
          openMissingItemForm(pendingFlow, value.trim());
          appendAssistant(
            `“${value.trim()}” isn’t in Item Management yet. Fill in the form below to add it, or use it for this draft only.`,
            [{ label: "Use for this draft only", value: "__use_unregistered_item__" }],
          );
          return;
        }
        nextFlow = {
          ...flow,
          description: value.trim(),
          quantity: getCurrentRequestedItem(flow)?.quantity,
          step: getCurrentRequestedItem(flow)?.quantity ? GuidedSteps.Uom : GuidedSteps.Quantity,
        };
        break;
      case GuidedSteps.Quantity: {
        if (normalized === "enter another quantity") {
          appendAssistant("Type the quantity you need.");
          return;
        }
        const quantity = Number(value.replace(/,/g, ""));
        if (!Number.isFinite(quantity) || quantity <= 0) {
          appendAssistant("Enter a quantity greater than zero.", toChoices(["1", "5", "10", "Enter another quantity"]));
          return;
        }
        nextFlow = { ...flow, quantity, step: flow.itemId ? GuidedSteps.ItemReview : GuidedSteps.Uom };
        break;
      }
      case GuidedSteps.Uom:
        if (normalized === "other") {
          appendAssistant("Type the unit of measure.");
          return;
        }
        if (!value.trim()) {
          appendAssistant("Choose or enter a unit of measure.", toChoices(["PC", "BOX", "KG", "Other"]));
          return;
        }
        nextFlow = { ...flow, uom: value.trim().toUpperCase(), step: GuidedSteps.Cost };
        break;
      case GuidedSteps.Cost: {
        if (normalized === "__skip__" || normalized === "skip" || normalized === "skip price") {
          nextFlow = { ...flow, cost: 0, step: GuidedSteps.ItemReview };
          break;
        }
        if (normalized === "__enter__") {
          appendAssistant("Type the unit price, or choose Skip price.", [{ label: "Skip price", value: "__skip__" }]);
          return;
        }
        const cost = Number(value.replace(/php|pesos?/gi, "").replace(/[₱,$\s]/g, ""));
        if (!Number.isFinite(cost) || cost < 0) {
          appendAssistant("Enter a valid unit price, or choose Skip price.", [{ label: "Skip price", value: "__skip__" }]);
          return;
        }
        nextFlow = { ...flow, cost, step: GuidedSteps.ItemReview };
        break;
      }
      case GuidedSteps.ItemReview: {
        if (normalized === "__add_item__") {
          const nextItems = [...(flow.items ?? []), createGuidedPurchaseRequestItem(flow)];
          const nextRequestedIndex = flow.requestedItemIndex === undefined ? undefined : flow.requestedItemIndex + 1;
          const nextRequestedItem = nextRequestedIndex === undefined ? undefined : flow.requestedItems?.[nextRequestedIndex];
          nextFlow = {
            ...flow,
            items: nextItems,
            description: undefined,
            itemId: undefined,
            itemCode: undefined,
            barcode: undefined,
            quantity: undefined,
            uom: undefined,
            cost: undefined,
            requestedItemIndex: nextRequestedItem ? nextRequestedIndex : undefined,
            step: GuidedSteps.ItemDescription,
          };
          if (nextRequestedItem && flow.purchaseType === "Services") {
            nextFlow = {
              ...nextFlow,
              description: nextRequestedItem.name,
              quantity: nextRequestedItem.quantity,
              step: nextRequestedItem.quantity ? GuidedSteps.Uom : GuidedSteps.Quantity,
            };
          }
          setItemSearchText(nextFlow.step === GuidedSteps.ItemDescription ? (nextRequestedItem?.name ?? "") : "");
          break;
        }
        if (normalized === "__finish_items__") {
          nextFlow = {
            ...flow,
            items: [...(flow.items ?? []), createGuidedPurchaseRequestItem(flow)],
            step: flow.document === GuidedDocuments.PurchaseOrder ? GuidedSteps.PurchaseOrderSupplier : GuidedSteps.Supplier,
          };
          setGuidedLookupSearchText("");
          break;
        }
        appendAssistant("Choose whether to add another item or continue.", getGuidedQuestion(flow).choices);
        return;
      }
      case GuidedSteps.Supplier:
        if (normalized === "__type_supplier__") {
          nextFlow = { ...flow, step: GuidedSteps.SupplierCustom };
          break;
        }
        if (normalized === "__skip_supplier__" || normalized === "__skip__" || normalized === "skip" || normalized === "skip supplier") {
          nextFlow = { ...flow, supplierId: undefined, supplierCode: undefined, supplierName: "", step: GuidedSteps.Project };
          setGuidedLookupSearchText("");
          break;
        }
        if (selectedParty) {
          nextFlow = {
            ...flow,
            supplierId: selectedParty.id,
            supplierCode: selectedParty.code,
            supplierName: selectedParty.name,
            step: GuidedSteps.Project,
          };
          setGuidedLookupSearchText("");
          break;
        }
        if (!value.trim() || value.trim().startsWith("__")) {
          appendAssistant("Choose a Vendor, type your own, or skip this optional field.", getGuidedQuestion(flow).choices);
          return;
        }
        void resolveTypedSupplier(flow, value.trim(), appendAssistant);
        return;
      case GuidedSteps.SupplierCustom:
        if (normalized === "__skip_supplier__" || normalized === "skip" || normalized === "skip supplier") {
          setIsMissingPartyFormActive(false);
          nextFlow = { ...flow, supplierId: undefined, supplierCode: undefined, supplierName: "", step: GuidedSteps.Project };
          setGuidedLookupSearchText("");
          break;
        }
        if (normalized === "__use_supplier_suggestion__") {
          if (!flow.supplierName) {
            appendAssistant("Type the supplier name.");
            return;
          }
          setIsMissingPartyFormActive(false);
          nextFlow = { ...flow, supplierId: undefined, supplierCode: undefined, step: GuidedSteps.Project };
          setGuidedLookupSearchText("");
          break;
        }
        if (!value.trim() || value.trim().startsWith("__")) {
          appendAssistant("Type the supplier name.");
          return;
        }
        void resolveTypedSupplier(flow, value.trim(), appendAssistant);
        return;
      case GuidedSteps.PurchaseOrderSupplier:
        if (normalized === "__type_supplier__") {
          setIsMissingPartyFormActive(false);
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, step: GuidedSteps.PurchaseOrderSupplierCustom };
          break;
        }
        if (!selectedParty) {
          if (value.trim() && !value.trim().startsWith("__")) {
            void resolveTypedSupplier(flow, value.trim(), appendAssistant);
            return;
          }
          appendAssistant("Choose an active Vendor to continue.", getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = {
          ...flow,
          supplierId: selectedParty.id,
          supplierCode: selectedParty.code,
          supplierName: selectedParty.name,
          step: getStepAfterVendor(flow.document),
        };
        setGuidedLookupSearchText("");
        break;
      case GuidedSteps.PurchaseOrderSupplierCustom:
        if (!value.trim() || value.trim().startsWith("__")) {
          appendAssistant("Type the Vendor name.", getGuidedQuestion(flow).choices);
          return;
        }
        void resolveTypedSupplier(flow, value.trim(), appendAssistant);
        return;
      case GuidedSteps.Project:
        if (normalized === "__skip_project__" || normalized === "skip project" || normalized === "skip") {
          setIsMissingProjectFormActive(false);
          nextFlow = {
            ...flow,
            projectId: undefined,
            projectCode: undefined,
            projectName: "",
            step: getStepAfterProject(flow.document),
          };
          setGuidedLookupSearchText("");
          break;
        }
        if (normalized === "__type_project__") {
          setIsMissingProjectFormActive(false);
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, step: GuidedSteps.ProjectCustom };
          break;
        }
        if (!selectedProject && value.trim() && !value.trim().startsWith("__")) {
          // Options are loaded unfiltered, so an exact name/code match selects the existing Project instead of duplicating it.
          const typedProject = value.trim().toLocaleLowerCase();
          const existingProject = (projectLookupQuery.data ?? []).find(
            (project) =>
              project.status === ProjectMaintenanceStatuses.Active &&
              [project.projectName, project.projectCode, project.name].some((candidate) => candidate.trim().toLocaleLowerCase() === typedProject),
          );
          if (existingProject) {
            const project = createProjectChoice(existingProject).project!;
            setIsMissingProjectFormActive(false);
            nextFlow = {
              ...flow,
              projectId: project.id,
              projectCode: project.code,
              projectName: project.name,
              step: getStepAfterProject(flow.document),
            };
            setGuidedLookupSearchText("");
            break;
          }
        }
        if (!selectedProject) {
          if (value.trim() && !value.trim().startsWith("__")) {
            openMissingProjectForm(value.trim());
            appendAssistant(
              `“${value.trim()}” isn’t an active Project yet. Fill in the form below to add it to Project Maintenance, or skip this field.`,
              getGuidedQuestion(flow).choices,
            );
            return;
          }
          appendAssistant("Choose an active Project or skip this field.", getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = {
          ...flow,
          projectId: selectedProject.id,
          projectCode: selectedProject.code,
          projectName: selectedProject.name,
          step: getStepAfterProject(flow.document),
        };
        setGuidedLookupSearchText("");
        break;
      case GuidedSteps.ProjectCustom:
        if (normalized === "__skip_project__" || normalized === "skip project" || normalized === "skip") {
          setIsMissingProjectFormActive(false);
          nextFlow = {
            ...flow,
            projectId: undefined,
            projectCode: undefined,
            projectName: "",
            step: getStepAfterProject(flow.document),
          };
          break;
        }
        if (!value.trim() || value.trim().startsWith("__")) {
          appendAssistant("Type the project name.", getGuidedQuestion(flow).choices);
          return;
        }
        void resolveTypedProject(flow, value.trim(), appendAssistant);
        return;
      case GuidedSteps.ResponsibilityCenter: {
        if (normalized === "__skip_responsibility_center__" || normalized === "skip") {
          setIsMissingResponsibilityCenterFormActive(false);
          setGuidedLookupSearchText("");
          nextFlow = {
            ...flow,
            responsibilityCenterId: undefined,
            responsibilityCenterCode: undefined,
            responsibilityCenterName: undefined,
            step: getConfirmStep(flow.document),
          };
          break;
        }
        // Chips send the center code; a typed exact name or code also selects it.
        const selectedCenter = activeResponsibilityCenters.find((center) =>
          [center.code, center.name].some((candidate) => candidate.trim().toLocaleLowerCase() === normalized),
        );
        if (!selectedCenter) {
          const typedCenter = value.trim();
          if (typedCenter && !typedCenter.startsWith("__") && canCreateResponsibilityCenter) {
            openMissingResponsibilityCenterForm(typedCenter);
            appendAssistant(
              `“${typedCenter}” isn’t an active Responsibility Center yet. Fill in the form below to add it, or skip this field.`,
              getGuidedQuestion(flow).choices,
            );
            return;
          }
          appendAssistant(
            typedCenter && !typedCenter.startsWith("__")
              ? `“${typedCenter}” isn’t an active Responsibility Center. Choose one from the suggestions, or skip this field. Ask an administrator to add new Responsibility Centers.`
              : "Choose an active Responsibility Center from the suggestions, or skip this field.",
            getGuidedQuestion(flow).choices,
          );
          return;
        }
        setIsMissingResponsibilityCenterFormActive(false);
        setGuidedLookupSearchText("");
        nextFlow = {
          ...flow,
          responsibilityCenterId: selectedCenter.id,
          responsibilityCenterCode: selectedCenter.code,
          responsibilityCenterName: selectedCenter.name,
          step: getConfirmStep(flow.document),
        };
        break;
      }
      case GuidedSteps.PurchaseRequestConfirm:
        if (normalized === "__prepare__") {
          preparePurchaseRequestDraft(flow, appendAssistant);
          return;
        }
        if (normalized === "__restart__") {
          startGuidedSession(GuidedDocuments.PurchaseRequest, "Start a new Purchase Request");
          return;
        }
        if (normalized !== "__cancel__") {
          appendAssistant("Choose whether to prepare the draft, start over, or cancel.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
        return;
      case GuidedSteps.PurchaseOrderConfirm:
        if (normalized === "__prepare__") {
          preparePurchaseOrderDraft(flow, appendAssistant);
          return;
        }
        if (normalized === "__restart__") {
          startGuidedSession(GuidedDocuments.PurchaseOrder, "Start a new Purchase Order");
          return;
        }
        if (normalized !== "__cancel__") {
          appendAssistant("Choose whether to prepare the draft, start over, or cancel.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
        return;
      default:
        return;
    }

    setGuidedFlow(nextFlow);
    const nextPrompt = getGuidedQuestion(nextFlow);
    appendAssistant(nextPrompt.message, nextPrompt.choices);
  }

  function handleAccountsPayableVoucherGuidedResponse(
    flow: GuidedFlow,
    normalized: string,
    source: GuidedSourceRecord | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const startLineEntry = () => {
      setApvLineDrafts([createAssistantApvLineDraft()]);
      setApvLinesError("");
      setGuidedLookupSearchText("");
      // Party and Project use the same chat pickers as PR/PO; the lines form follows the Project step.
      const nextFlow: GuidedFlow = { ...flow, step: GuidedSteps.PurchaseOrderSupplier };
      setGuidedFlow(nextFlow);
      const nextPrompt = getGuidedQuestion(nextFlow);
      appendAssistant(nextPrompt.message, nextPrompt.choices);
    };

    if (flow.step === GuidedSteps.ApvLines) {
      appendAssistant("Fill in the expense lines in the form below, then choose Open APV.");
      return;
    }

    if (flow.step === GuidedSteps.ApvSourceChoice) {
      if (normalized === "__choose_po__") {
        setSourceSearchText("");
        const nextFlow = { ...flow, step: GuidedSteps.SelectPurchaseOrder };
        setGuidedFlow(nextFlow);
        const nextPrompt = getGuidedQuestion(nextFlow);
        appendAssistant(nextPrompt.message, nextPrompt.choices);
        return;
      }
      if (normalized === "__blank_apv__") {
        startLineEntry();
        return;
      }
      appendAssistant("Choose a Purchase Order to copy, or start a blank Accounts Payable Voucher.", getGuidedQuestion(flow).choices);
      return;
    }

    if (flow.step === GuidedSteps.SelectPurchaseOrder) {
      if (normalized === "__blank_apv__") {
        startLineEntry();
        return;
      }
      if (source?.kind !== GuidedDocuments.PurchaseOrder) {
        appendAssistant(
          "Choose a closed Purchase Order from the results, or start a blank Accounts Payable Voucher.",
          getGuidedQuestion(flow).choices,
        );
        return;
      }
      setGuidedFlow(null);
      appendAssistant(
        `I opened an Accounts Payable Voucher prefilled from ${source.transactionNo}. The supplier, expense lines, amounts, currency, terms, and references are carried over. Review any rows that need an expense type, then complete and save the voucher.`,
      );
      window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
      router.push(
        `${AccountsPayableVoucherHref}/add?sourcePurchaseOrderId=${encodeURIComponent(source.id)}&sourcePurchaseOrderNo=${encodeURIComponent(source.transactionNo)}`,
      );
    }
  }

  function handlePurchaseJournalGuidedResponse(
    flow: GuidedFlow,
    value: string,
    normalized: string,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    if (flow.step === GuidedSteps.PjLines) {
      appendAssistant("Fill in the debit lines and the payable account in the form below, then choose Open PJ.");
      return;
    }

    // Invoice step: the typed text is the supplier's invoice number; it also becomes each entry's reference.
    const typed = value.trim();
    const isSkip = normalized === "__skip_invoice__" || normalized === "skip" || normalized === "skip invoice";
    if (!isSkip && (!typed || typed.startsWith("__"))) {
      appendAssistant("Type the supplier's invoice number, or skip it.", getGuidedQuestion(flow).choices);
      return;
    }
    const nextFlow: GuidedFlow = { ...flow, invoiceNo: isSkip ? undefined : typed.slice(0, 100), step: GuidedSteps.ResponsibilityCenter };
    setGuidedFlow(nextFlow);
    const nextPrompt = getGuidedQuestion(nextFlow);
    appendAssistant(nextPrompt.message, nextPrompt.choices);
  }

  function handleCashAdvanceGuidedResponse(
    flow: GuidedFlow,
    value: string,
    normalized: string,
    selectedParty: GuidedParty | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const typed = value.trim();
    let nextFlow: GuidedFlow;

    switch (flow.step) {
      case GuidedSteps.DvPayee: {
        const party =
          selectedParty ??
          guidedLookupChoices.find((choice) =>
            [choice.value, choice.label, choice.party?.code, choice.party?.name].some(
              (candidate) => candidate?.trim().toLocaleLowerCase() === normalized,
            ),
          )?.party;
        if (!party) {
          if (typed && !typed.startsWith("__")) {
            openMissingPartyForm(typed);
            appendAssistant(`“${typed}” isn’t an active employee yet. Fill in the form below to add it to Party Management.`);
            return;
          }
          appendAssistant("Choose an active employee from the suggestions. Search by name or code.");
          return;
        }
        setGuidedLookupSearchText("");
        nextFlow = { ...flow, partyId: party.id, partyCode: party.code, partyName: party.name, step: GuidedSteps.CaType };
        break;
      }
      case GuidedSteps.CaType: {
        if (normalized === "__skip_ca_type__") {
          setGuidedLookupSearchText("");
          const skippedFlow: GuidedFlow = {
            ...flow,
            cashAdvanceTypeId: undefined,
            cashAdvanceTypeName: undefined,
            cashAdvancePaymentMethod: undefined,
            step: GuidedSteps.CaAmount,
          };
          const skippedPrompt = getGuidedQuestion(skippedFlow);
          setGuidedFlow(skippedFlow);
          appendAssistant(
            `OK, I’ll leave the Cash Advance Type blank. Choose it in the CA form before saving; it’s required there. ${skippedPrompt.message}`,
            skippedPrompt.choices,
          );
          return;
        }
        const type = activeCashAdvanceTypes.find((candidate) =>
          [candidate.id, candidate.name, candidate.code].some((option) => option.trim().toLocaleLowerCase() === normalized),
        );
        if (!type) {
          appendAssistant(
            "Choose an active Cash Advance Type from the suggestions, add one, or choose it later in the form.",
            getGuidedQuestion(flow).choices,
          );
          return;
        }
        setGuidedLookupSearchText("");
        nextFlow = {
          ...flow,
          cashAdvanceTypeId: type.id,
          cashAdvanceTypeName: type.name,
          cashAdvancePaymentMethod: type.defaultPaymentTypeName ?? undefined,
          step: GuidedSteps.CaAmount,
        };
        break;
      }
      case GuidedSteps.CaAmount: {
        const amount = parseAssistantAmount(typed);
        if (amount === null) {
          appendAssistant("Type an amount greater than zero, for example 2500 or 2,500.50.", getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = { ...flow, amount, step: GuidedSteps.CaPurpose };
        break;
      }
      case GuidedSteps.CaPurpose: {
        const isSkip = normalized === "__skip_purpose__" || normalized === "skip";
        if (!isSkip && (!typed || typed.startsWith("__"))) {
          appendAssistant("Type what the advance is for, or skip it.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedLookupSearchText("");
        nextFlow = { ...flow, purpose: isSkip ? undefined : typed.slice(0, 500), step: GuidedSteps.Project };
        break;
      }
      case GuidedSteps.CashAdvanceConfirm:
        if (normalized === "__prepare__") {
          openCashAdvanceDraft(flow, appendAssistant);
          return;
        }
        if (normalized === "__restart__") {
          startGuidedSession(GuidedDocuments.CashAdvance, "Start a new Cash Advance");
          return;
        }
        if (normalized !== "__cancel__") {
          appendAssistant("Choose whether to open the form, start over, or cancel.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
        return;
      default:
        return;
    }

    setGuidedFlow(nextFlow);
    const nextPrompt = getGuidedQuestion(nextFlow);
    appendAssistant(nextPrompt.message, nextPrompt.choices);
  }

  /** A type added from the chat's drawer: cache it and select it when it can be used. */
  function handleCashAdvanceTypeSaved(type: CashAdvanceType) {
    setIsCaTypeDrawerOpen(false);
    queryClient.setQueryData<CashAdvanceType[]>([...CashAdvanceQueryKeys.types(), activeCompanyId], (current = []) => [
      ...current.filter((item) => item.id !== type.id),
      type,
    ]);
    void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.types() });
    const flow = guidedFlow;
    if (!flow || flow.document !== GuidedDocuments.CashAdvance || flow.step !== GuidedSteps.CaType) return;

    if (type.status !== CashAdvanceTypeResponseDtoStatus.ACTIVE || !type.advanceAccountId) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: `${type.name} was saved, but it can’t be used yet: a Cash Advance Type must be active and have an Advance Account. Choose another type, or choose it later in the form.`,
        },
      ]);
      return;
    }

    setGuidedLookupSearchText("");
    const nextFlow: GuidedFlow = {
      ...flow,
      cashAdvanceTypeId: type.id,
      cashAdvanceTypeName: type.name,
      cashAdvancePaymentMethod: type.defaultPaymentTypeName ?? undefined,
      step: GuidedSteps.CaAmount,
    };
    const nextPrompt = getGuidedQuestion(nextFlow);
    setGuidedFlow(nextFlow);
    setMessages((current) => [
      ...current,
      { role: "user", content: `Add Cash Advance Type ${type.name}` },
      { role: "assistant", content: `${type.name} was added to Cash Advance Types and selected for this draft. ${nextPrompt.message}` },
    ]);
    setSuggestedChoices(nextPrompt.choices);
  }

  function openCashAdvanceDraft(flow: GuidedFlow, appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void) {
    if (!flow.partyCode || !flow.partyName) {
      appendAssistant("Choose the Advance Recipient first.");
      return;
    }
    SaveAiAssistantCashAdvancePrefill({
      partyCode: flow.partyCode,
      partyName: flow.partyName,
      cashAdvanceTypeId: flow.cashAdvanceTypeId,
      paymentMethod: flow.cashAdvancePaymentMethod,
      amount: flow.amount,
      purpose: flow.purpose,
      projectCode: flow.projectCode,
      projectName: flow.projectName,
      responsibilityCenterName: flow.responsibilityCenterName,
    });
    setGuidedFlow(null);
    appendAssistant(
      "I’ll open the Cash Advance form with these details. Check the Requestor, dates and Payment Method, then save the request. Once it is approved, I can prepare the DV or CV that releases it, and after liquidation help you settle it (Exact, Return Fund or Reimbursement).",
    );
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${CashAdvanceAddLink}?assistant=1&assistantRequest=${Date.now()}`);
  }

  /** A JV starts blank or copies a posted Cash Voucher; the JV form does the copy. */
  function handleJournalVoucherGuidedResponse(
    flow: GuidedFlow,
    normalized: string,
    source: GuidedSourceRecord | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    if (normalized === "__blank_jv__") {
      setGuidedFlow(null);
      appendAssistant("I’ll open a blank Journal Voucher. Add the entries in the form before saving.");
      window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
      router.push(`${JournalVoucherHref}/add?assistantRequest=${Date.now()}`);
      return;
    }
    if (flow.step === GuidedSteps.JvSourceChoice) {
      if (normalized !== "__choose_cv__" && normalized !== "__choose_dv__") {
        appendAssistant("Copy from a Cash Voucher or a Disbursement Voucher, or start a blank Journal Voucher.", getGuidedQuestion(flow).choices);
        return;
      }
      const nextFlow: GuidedFlow = {
        ...flow,
        jvSourceKind: normalized === "__choose_dv__" ? "DV" : "CV",
        step: GuidedSteps.SelectJvSourceVoucher,
      };
      const nextPrompt = getGuidedQuestion(nextFlow);
      setSourceSearchText("");
      setGuidedFlow(nextFlow);
      appendAssistant(nextPrompt.message, nextPrompt.choices);
      return;
    }
    const sourceKind = flow.jvSourceKind ?? "CV";
    const expectedKind = sourceKind === "DV" ? GuidedDocuments.DisbursementVoucher : GuidedDocuments.CashVoucher;
    if (source?.kind !== expectedKind) {
      appendAssistant(
        `Choose a posted ${sourceKind === "DV" ? "Disbursement Voucher" : "Cash Voucher"} from the results, or start a blank Journal Voucher.`,
        getGuidedQuestion(flow).choices,
      );
      return;
    }
    const query = new URLSearchParams({
      sourceVoucherKind: sourceKind,
      sourceVoucherId: source.id,
      sourceVoucherNo: source.transactionNo,
      assistantRequest: String(Date.now()),
    });
    setGuidedFlow(null);
    appendAssistant(`I’ll prepare a Journal Voucher that copies ${source.transactionNo}. Review the copied entries in the form before saving.`);
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${JournalVoucherHref}/add?${query.toString()}`);
  }

  /**
   * CA settlement: pick a posted Cash Advance, read its server settlement summary, then open the next step:
   * release, liquidation JV, nothing more (Exact), Return Fund receipt, or reimbursement CV/DV.
   */
  async function handleCashAdvanceSettlementGuidedResponse(
    flow: GuidedFlow,
    normalized: string,
    source: GuidedSourceRecord | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    if (flow.step === GuidedSteps.CaSettlementAction) {
      if (normalized === "__choose_other_ca__") {
        const nextFlow: GuidedFlow = { document: flow.document, step: GuidedSteps.SelectCaToSettle };
        const nextPrompt = getGuidedQuestion(nextFlow);
        setSourceSearchText("");
        setGuidedFlow(nextFlow);
        appendAssistant(nextPrompt.message, nextPrompt.choices);
        return;
      }
      const action = flow.settlementActions?.find((candidate) => candidate.value.toLocaleLowerCase() === normalized);
      if (!action) {
        appendAssistant("Choose one of the options below, or choose another Cash Advance.", getGuidedQuestion(flow).choices);
        return;
      }
      setGuidedFlow(null);
      appendAssistant(action.reply);
      window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
      router.push(action.href);
      return;
    }

    const cashAdvance = source?.kind === GuidedDocuments.CashAdvance
      ? settlementCashAdvancesQuery.data?.find((record) => record.id === source.id)
      : undefined;
    if (!cashAdvance) {
      appendAssistant("Choose a posted Cash Advance from the results. Search by CA number or employee.", getGuidedQuestion(flow).choices);
      return;
    }
    const chatSession = chatSessionRef.current;
    try {
      // Always fresh: settlement changes as releases, JVs and receipts post.
      const summary = await queryClient.fetchQuery({
        queryKey: CashAdvanceQueryKeys.settlement(cashAdvance.id),
        queryFn: () => fetchCashAdvanceSettlement(cashAdvance.id),
        staleTime: 0,
      });
      if (chatSession !== chatSessionRef.current) return;
      const { message, actions } = describeCashAdvanceSettlement(summary, {
        id: cashAdvance.id,
        transactionNo: cashAdvance.transNo,
        partyName: cashAdvance.partyName,
      });
      const nextFlow: GuidedFlow = {
        ...flow,
        step: GuidedSteps.CaSettlementAction,
        settlementCaNo: cashAdvance.transNo,
        settlementMessage: message,
        settlementActions: actions,
      };
      setGuidedFlow(nextFlow);
      appendAssistant(message, getGuidedQuestion(nextFlow).choices);
    } catch (error) {
      if (chatSession !== chatSessionRef.current) return;
      appendAssistant(getApiErrorMessage(error, `Unable to load the settlement of ${cashAdvance.transNo}.`), getGuidedQuestion(flow).choices);
    }
  }

  /**
   * Petty Cash and Revolving Fund processes, same pattern as the Cash Advance flows: a PCV/RF draft paid from a fund, a
   * PCR/RFR copying a released voucher, or a fund's status from the server fund balance with the next steps. The chat
   * only opens forms; the user saves.
   */
  async function handleFundGuidedResponse(
    flow: GuidedFlow,
    value: string,
    normalized: string,
    source: GuidedSourceRecord | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const typed = value.trim();
    const process = getFundProcess(flow.document);
    const voucherDocument = getFundVoucherDocument(process);
    let nextFlow: GuidedFlow;

    switch (flow.step) {
      case GuidedSteps.SelectPcFund: {
        if (normalized === OpenFundProcessValue) {
          startGuidedSession(getFundProcessDocument(process), process.processLabel);
          return;
        }
        if (normalized === "__new_fund__") {
          setGuidedFlow(null);
          appendAssistant(
            `I’ll open Fund Maintenance. Choose Add Fund, set Fund Type to ${FundClassificationLabels[process.fundType]}, then enter its custodian, Responsibility Center and fund account. It starts Pending; come back to the ${process.processLabel} and I’ll prepare the funding voucher.`,
          );
          window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
          router.push(FundMaintenanceHref);
          return;
        }
        const fund = source?.kind === "fund" ? fundsQuery.data?.find((candidate) => candidate.id === source.id) : undefined;
        if (!fund) {
          appendAssistant(`Choose a ${process.fundLabel} from the results. Search by fund code, name or custodian.`, getGuidedQuestion(flow).choices);
          return;
        }
        setSourceSearchText("");
        if (!isFundVoucherDocument(flow.document)) {
          await showFundStatus(flow, process, fund, appendAssistant);
          return;
        }
        nextFlow = { ...flow, fund, fundName: fund.fundName, step: GuidedSteps.PcvAmount };
        // Amount and particulars typed with the request skip their questions once the fund can afford the amount.
        if (flow.amount) {
          const amountError = await getFundAmountError(fund, flow.amount);
          if (amountError) {
            nextFlow = { ...nextFlow, amount: undefined };
            setGuidedFlow(nextFlow);
            appendAssistant(`${amountError}\n\n${getGuidedQuestion(nextFlow).message}`, getGuidedQuestion(nextFlow).choices);
            return;
          }
          nextFlow = { ...nextFlow, step: flow.purpose ? GuidedSteps.PettyCashVoucherConfirm : GuidedSteps.PcvPurpose };
        }
        break;
      }
      case GuidedSteps.PcvAmount: {
        const amount = parseAssistantAmount(typed);
        if (amount === null) {
          appendAssistant("Type an amount greater than zero, for example 450 or 1,120.50.", getGuidedQuestion(flow).choices);
          return;
        }
        const amountError = flow.fund ? await getFundAmountError(flow.fund, amount) : null;
        if (amountError) {
          appendAssistant(amountError, getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = { ...flow, amount, step: GuidedSteps.PcvPurpose };
        break;
      }
      case GuidedSteps.PcvPurpose: {
        const isSkip = normalized === "__skip_purpose__" || normalized === "skip";
        if (!isSkip && (!typed || typed.startsWith("__"))) {
          appendAssistant("Type what the expense was for, or skip it.", getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = { ...flow, purpose: isSkip ? undefined : typed.slice(0, 500), step: GuidedSteps.PettyCashVoucherConfirm };
        break;
      }
      case GuidedSteps.PettyCashVoucherConfirm:
        if (normalized === "__prepare__") {
          openFundVoucherDraft(flow, process, appendAssistant);
          return;
        }
        if (normalized === "__restart__") {
          startGuidedSession(voucherDocument, `Start a new ${process.voucherLabel}`);
          return;
        }
        appendAssistant("Choose whether to open the form, start over, or cancel.", getGuidedQuestion(flow).choices);
        return;
      case GuidedSteps.SelectPcvForPcr: {
        if (source?.kind !== voucherDocument) {
          appendAssistant(
            `Choose a released ${process.voucherLabel} from the results. Search by ${process.voucherCode} number.`,
            getGuidedQuestion(flow).choices,
          );
          return;
        }
        setGuidedFlow(null);
        appendAssistant(
          `I’ll prepare a ${process.replenishmentLabel} that copies ${source.transactionNo}. Add the fund’s other released vouchers with Copy From, then review and save. Once it is approved, pay it through a Cash Voucher or Disbursement Voucher that copies the ${process.replenishmentCode}.`,
        );
        window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
        router.push(
          `${process.replenishmentAddLink}?${new URLSearchParams({
            [process.voucherSourceKeys[0]]: source.id,
            [process.voucherSourceKeys[1]]: source.transactionNo,
            assistantRequest: String(Date.now()),
          })}`,
        );
        return;
      }
      case GuidedSteps.PcFundAction: {
        if (normalized === "__choose_other_fund__") {
          setSourceSearchText("");
          nextFlow = { document: flow.document, step: GuidedSteps.SelectPcFund };
          break;
        }
        if (normalized === RecheckFundValue && flow.fund) {
          const fundId = flow.fund.id;
          try {
            const funds = await fetchFundOptions({ classification: process.fundType, branchUnitId: activeBranchId, statuses: pcFundStatuses });
            const fund = funds.find((candidate) => candidate.id === fundId);
            if (fund) {
              await showFundStatus(flow, process, fund, appendAssistant);
              return;
            }
            nextFlow = { document: flow.document, step: GuidedSteps.SelectPcFund };
            break;
          } catch (error) {
            appendAssistant(getApiErrorMessage(error, `Unable to load ${flow.fund.fundName}.`), getRecheckFundChoices(flow));
            return;
          }
        }
        const action = flow.pcActions?.find((candidate) => candidate.value.toLocaleLowerCase() === normalized);
        if (!action) {
          appendAssistant("Choose one of the options below, or choose another fund.", getGuidedQuestion(flow).choices);
          return;
        }
        // A new voucher continues in the chat with this fund already chosen.
        if (action.value === NewFundVoucherActionValue && flow.fund) {
          nextFlow = { document: voucherDocument, step: GuidedSteps.PcvAmount, fund: flow.fund, fundName: flow.fund.fundName };
          break;
        }
        // The flow stays on this fund so the user can check it again after saving the opened form.
        appendAssistant(action.reply, getRecheckFundChoices(flow));
        window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
        router.push(action.href);
        return;
      }
      default:
        return;
    }

    setGuidedFlow(nextFlow);
    const nextPrompt = getGuidedQuestion(nextFlow);
    appendAssistant(nextPrompt.message, nextPrompt.choices);
  }

  /** Same limit the backend applies on save: a voucher cannot spend more than the fund has available. Null when it fits. */
  async function getFundAmountError(fund: FundReference, amount: number): Promise<string | null> {
    try {
      const balance = await queryClient.fetchQuery({
        queryKey: FundMaintenanceQueryKeys.balance(activeCompanyId, fund.id),
        queryFn: () => fetchFundBalance(fund.id),
        staleTime: 0,
      });
      return amount > balance.availableAmount
        ? `${fund.fundName} has only ${formatCurrency(balance.availableAmount, fund.currencyCode || "PHP")} available. Type an amount up to that, or replenish the fund first.`
        : null;
    } catch {
      // The backend still checks the balance on save.
      return null;
    }
  }

  /** Reads the fund balance fresh (it changes as vouchers release and replenishments are received) and offers the next steps. */
  async function showFundStatus(
    flow: GuidedFlow,
    process: FundProcessConfig,
    fund: FundReference,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const chatSession = chatSessionRef.current;
    try {
      const branchUnitId = activeBranchId ?? undefined;
      const isFunded = fund.status !== "PENDING";
      const isRevolving = process === RevolvingFundProcess;
      const fetchVouchers = isRevolving ? fetchRevolvingFundList : fetchPettyCashVoucherList;
      const fetchReplenishments = isRevolving ? fetchRevolvingFundReplenishmentList : fetchPettyCashReplenishmentList;
      // shortcut: PCV/PCR and RF/RFR lists have no fund filter, so the latest 100 per status are filtered here; add a server fundId filter if funds outgrow it.
      const fetchPayableReplenishments = isRevolving ? fetchRevolvingFundReplenishmentCopyFromCandidates : fetchPettyCashReplenishmentCopyFromCandidates;
      const [balance, replenishable, pcvsForApproval, approvedPcvs, pcrsForApproval, approvedPcrs, payableReplenishments, approvedCountSheets] = await Promise.all([
        queryClient.fetchQuery({
          queryKey: FundMaintenanceQueryKeys.balance(activeCompanyId, fund.id),
          queryFn: () => fetchFundBalance(fund.id),
          staleTime: 0,
        }),
        isFunded && fundPermissions.canCreateReplenishment
          ? (isRevolving ? fetchRevolvingFundCopyFromCandidates : fetchPettyCashVoucherCopyFromCandidates)({
              branchUnitId: activeBranchId,
              fundId: fund.id,
              limit: 10,
            })
          : Promise.resolve([]),
        isFunded ? fetchVouchers({ status: "For Approval", branchUnitId, limit: 100 }) : null,
        isFunded ? fetchVouchers({ status: "Approved", branchUnitId, limit: 100 }) : null,
        isFunded ? fetchReplenishments({ status: "For Approval", branchUnitId, limit: 100 }) : null,
        isFunded ? fetchReplenishments({ status: "Approved", branchUnitId, limit: 100 }) : null,
        // CV/DV Copy From lists only replenishments with an unpaid balance: one paid by a posted, unreleased voucher is not offered again.
        isFunded ? fetchPayableReplenishments({ branchUnitId, target: "cash-voucher", limit: 100 }) : null,
        // shortcut: the count sheet list has no fund filter, so the latest 100 approved sheets are filtered here; add a server fundId filter if they outgrow it.
        isFunded ? fetchPcfRfCountSheetList({ status: "APPROVED", branchUnitId, limit: 100 }) : null,
      ]);
      if (chatSession !== chatSessionRef.current) return;
      type FundDocumentRow = {
        id: string;
        transactionNo: string;
        fundId?: string;
        releasedAt?: string | null;
        openingSource?: string | null;
        closedAt?: string | null;
      };
      const ofFund = (records: FundDocumentRow[] | undefined, keep: (record: FundDocumentRow) => boolean = () => true) =>
        (records ?? []).filter((record) => record.fundId === fund.id && keep(record)).map(({ id, transactionNo }) => ({ id, transactionNo }));
      const { message, actions } = describeFundProcess(
        process,
        fund,
        balance,
        {
          replenishableVouchers: replenishable
            .filter((voucher) => voucher.availableAmount > 0)
            .map((voucher) => ({ id: voucher.id, transactionNo: voucher.transactionNo, availableAmount: voucher.availableAmount })),
          vouchersForApproval: ofFund(pcvsForApproval?.data),
          // Opening vouchers are never released again.
          vouchersToRelease: ofFund(approvedPcvs?.data, (voucher) => !voucher.releasedAt && !voucher.openingSource),
          replenishmentsForApproval: ofFund(pcrsForApproval?.data),
          unsettledCountSheets: (approvedCountSheets?.records ?? [])
            .filter((sheet) => sheet.fundId === fund.id && (sheet.settlementStatus === "UNSETTLED" || sheet.settlementStatus === "PARTIAL"))
            .map((sheet) => ({ id: sheet.id, transactionNo: sheet.sheetNo, countResult: sheet.countResult, overShortAmount: sheet.overShortAmount })),
          // Same amount the receipt Copy From offers for a shortage recovery.
          recoverableShortages: (approvedCountSheets?.records ?? [])
            .filter((sheet) => sheet.fundId === fund.id && sheet.countResult === "SHORTAGE")
            .map((sheet) => ({ id: sheet.id, transactionNo: sheet.sheetNo, amount: getCountSettlementAmounts(sheet).restorable }))
            .filter((sheet) => sheet.amount > 0),
          replenishmentsToPay: ofFund(
            approvedPcrs?.data,
            (replenishment) => !replenishment.closedAt && Boolean(payableReplenishments?.some((candidate) => candidate.id === replenishment.id)),
          ),
        },
        fundPermissions,
      );
      const nextFlow: GuidedFlow = { ...flow, fund, fundName: fund.fundName, step: GuidedSteps.PcFundAction, pcMessage: message, pcActions: actions };
      setGuidedFlow(nextFlow);
      appendAssistant(message, getGuidedQuestion(nextFlow).choices);
    } catch (error) {
      if (chatSession !== chatSessionRef.current) return;
      appendAssistant(getApiErrorMessage(error, `Unable to load the balance of ${fund.fundName}.`), getGuidedQuestion(flow).choices);
    }
  }

  function openFundVoucherDraft(
    flow: GuidedFlow,
    process: FundProcessConfig,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const fund = flow.fund;
    if (!fund) {
      appendAssistant(`Choose the ${process.fundLabel} first.`);
      return;
    }
    SaveAiAssistantTransactionPrefill(process.voucherCode, {
      amount: flow.amount,
      purpose: flow.purpose,
      fund: {
        id: fund.id,
        code: fund.fundCode,
        name: fund.fundName,
        custodianName: fund.custodian.name,
        responsibilityCenterCode: fund.responsibilityCenter.code,
        responsibilityCenterName: fund.responsibilityCenter.name,
        project: fund.project,
      },
    });
    // Back on the fund's next-step menu, so "Check the fund again" works once the voucher is saved.
    const fundFlow: GuidedFlow = { document: getFundProcessDocument(process), step: GuidedSteps.PcFundAction, fund, fundName: fund.fundName };
    setGuidedFlow(fundFlow);
    appendAssistant(
      `I’ll open the ${process.voucherLabel} form with these details. Check the Requestor, add the supplier and tax on the line, then save. Once it is approved and its cash released, I can prepare the replenishment.`,
      getRecheckFundChoices(fundFlow),
    );
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${process === RevolvingFundProcess ? RevolvingFundAddLink : PettyCashVoucherAddLink}?assistant=1&assistantRequest=${Date.now()}`);
  }

  /**
   * AR, CR, OR and PVR, one module each (its config says what it offers): enter the customer, amount and purpose,
   * copy a liquidation JV's Cash Advance return, start blank, or (PVR) prefill changes into a Draft.
   */
  function handleCashReceiptGuidedResponse(
    flow: GuidedFlow,
    value: string,
    normalized: string,
    source: GuidedSourceRecord | undefined,
    selectedParty: GuidedParty | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const receipt = getCashReceiptAssistant(flow.document);
    if (!receipt) return;
    const typed = value.trim();
    const isUpdate = Boolean(flow.receiptRecordId);
    let nextFlow: GuidedFlow;

    switch (flow.step) {
      case GuidedSteps.CrSourceChoice:
        if (normalized === "__receipt_details__") {
          setGuidedLookupSearchText("");
          nextFlow = { document: flow.document, step: GuidedSteps.DvPayee };
          break;
        }
        if (normalized === "__blank_receipt__") {
          openCashReceipt(flow, null, appendAssistant);
          return;
        }
        if (normalized === "__choose_jv__" && receipt.canCopyCashAdvanceRefund) {
          setSourceSearchText("");
          nextFlow = { document: flow.document, step: GuidedSteps.SelectJvSettlement };
          break;
        }
        if (normalized === "__update_draft__" && receipt.canUpdateDraft) {
          setSourceSearchText("");
          nextFlow = { document: flow.document, step: GuidedSteps.SelectReceiptDraft };
          break;
        }
        appendAssistant(`Choose how to start the ${receipt.label}.`, getGuidedQuestion(flow).choices);
        return;
      case GuidedSteps.SelectReceiptDraft:
        if (source?.kind !== receipt.document) {
          appendAssistant(`Choose a Draft ${receipt.label} from the results. Search by number or customer.`, getGuidedQuestion(flow).choices);
          return;
        }
        setSourceSearchText("");
        setGuidedLookupSearchText("");
        nextFlow = { document: flow.document, step: GuidedSteps.DvPayee, receiptRecordId: source.id, receiptRecordNo: source.transactionNo };
        break;
      case GuidedSteps.DvPayee: {
        if (isUpdate && normalized === "__keep_current__") {
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, partyId: undefined, partyCode: undefined, partyName: undefined, step: GuidedSteps.ReceiptAmount };
          break;
        }
        if (!selectedParty) {
          if (typed && !typed.startsWith("__")) {
            openMissingPartyForm(typed);
            appendAssistant(`“${typed}” isn’t an active customer yet. Fill in the form below to add it to Party Management.`);
            return;
          }
          appendAssistant("Choose an active customer from the suggestions. Search by name or code.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedLookupSearchText("");
        nextFlow = { ...flow, partyId: selectedParty.id, partyCode: selectedParty.code, partyName: selectedParty.name, step: GuidedSteps.ReceiptAmount };
        break;
      }
      case GuidedSteps.ReceiptAmount: {
        if (isUpdate && normalized === "__keep_current__") {
          nextFlow = { ...flow, amount: undefined, step: GuidedSteps.ReceiptPurpose };
          break;
        }
        const amount = parseAssistantAmount(typed);
        if (amount === null) {
          appendAssistant("Type an amount greater than zero, for example 2500 or 2,500.50.", getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = { ...flow, amount, step: GuidedSteps.ReceiptPurpose };
        break;
      }
      case GuidedSteps.ReceiptPurpose: {
        const isSkip = normalized === "__skip_purpose__" || normalized === "skip";
        if (!isSkip && (!typed || typed.startsWith("__"))) {
          appendAssistant(`Type what the payment is for, or ${isUpdate ? "keep the current purpose" : "skip it"}.`, getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = { ...flow, purpose: isSkip ? undefined : typed.slice(0, 500), step: GuidedSteps.ReceiptConfirm };
        break;
      }
      case GuidedSteps.ReceiptConfirm:
        if (normalized === "__prepare__") {
          openCashReceiptDetails(flow, receipt, appendAssistant);
          return;
        }
        if (normalized === "__restart__") {
          startGuidedSession(flow.document, `Start a new ${receipt.label}`);
          return;
        }
        if (normalized !== "__cancel__") {
          appendAssistant("Choose whether to open the form, start over, or cancel.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
        return;
      default:
        return;
    }

    const nextPrompt = getGuidedQuestion(nextFlow);
    setGuidedFlow(nextFlow);
    appendAssistant(nextPrompt.message, nextPrompt.choices);
  }

  /** Opens the receipt's add form, blank or with `?sourceCaNo=&settlement=refund` like the JV's "Return Fund". */
  function openCashReceipt(
    flow: GuidedFlow,
    source: CashAdvanceSettlementCandidate | null,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const receipt = getCashReceiptAssistant(flow.document);
    if (!receipt) return;
    const label = receipt.label;
    const query = source ? `?${new URLSearchParams({ sourceCaNo: source.transactionNo, settlement: "refund" })}` : "";
    setGuidedFlow(null);
    appendAssistant(
      source
        ? `I’ll prepare ${/^[AEIOU]/.test(label) ? "an" : "a"} ${label} for the ${formatCurrency(source.availableAmount, source.currency || "PHP")} that ${source.partyName} returns on ${source.transactionNo}${source.journalVoucherNo ? ` (JV ${source.journalVoucherNo})` : ""}. Review the copied refund in the form before saving.`
        : `I’ll open a blank ${label}. Fill in the details in the form before saving.`,
    );
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${receipt.href}/add${query}`);
  }

  /** Hands the chat's customer, amount and purpose to the receipt form: a new receipt's add page, or a Draft's edit page. */
  function openCashReceiptDetails(
    flow: GuidedFlow,
    receipt: CashReceiptAssistantConfig,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    SaveAiAssistantTransactionPrefill(receipt.code, {
      partyName: flow.partyName,
      partyCode: flow.partyCode,
      amount: flow.amount,
      purpose: flow.purpose,
      recordId: flow.receiptRecordId,
    });
    setGuidedFlow(null);
    appendAssistant(
      flow.receiptRecordId
        ? `I’ll open ${flow.receiptRecordNo} with your changes. Review them in the form, then save.`
        : `I’ll open the ${receipt.label} form with these details. Check the payment details and the line, then save.`,
    );
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    const query = new URLSearchParams({ assistant: "1", assistantRequest: String(Date.now()) });
    router.push(`${receipt.href}/${flow.receiptRecordId ? `edit/${flow.receiptRecordId}` : "add"}?${query.toString()}`);
  }

  /** A liquidation JV's settlement: the DV/CV copies the reimbursement, a receipt copies the refund. */
  function handleJvSettlementGuidedResponse(
    flow: GuidedFlow,
    normalized: string,
    source: GuidedSourceRecord | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const receipt = getCashReceiptAssistant(flow.document);
    const isReceipt = Boolean(receipt);
    if (normalized === "__blank_receipt__" && isReceipt) {
      openCashReceipt(flow, null, appendAssistant);
      return;
    }
    if (normalized === "__blank_dv__" && !isReceipt) {
      const nextFlow: GuidedFlow = { ...flow, step: GuidedSteps.DvPayee };
      const nextPrompt = getGuidedQuestion(nextFlow);
      setGuidedLookupSearchText("");
      setGuidedFlow(nextFlow);
      appendAssistant(nextPrompt.message, nextPrompt.choices);
      return;
    }
    const candidate =
      source?.kind === GuidedDocuments.JournalVoucher ? jvSettlementCandidatesQuery.data?.find((item) => item.id === source.id) : undefined;
    if (!candidate) {
      appendAssistant(
        `Choose a Cash Advance from the results, or start a blank ${receipt ? receipt.label : getGuidedDocumentLabel(flow.document)}.`,
        getGuidedQuestion(flow).choices,
      );
      return;
    }
    if (candidate.blockedReason) {
      appendAssistant(`${candidate.transactionNo} can’t be copied yet: ${candidate.blockedReason}`, getGuidedQuestion(flow).choices);
      return;
    }
    if (isReceipt) {
      openCashReceipt(flow, candidate, appendAssistant);
      return;
    }
    // Same handoff as the JV's "Reimbursement (DV/CV)" settlement option.
    const query = new URLSearchParams({ sourceCaNo: candidate.transactionNo, settlement: "reimbursement" });
    if (candidate.journalVoucherId) query.set("sourceJvId", candidate.journalVoucherId);
    const documentLabel = getGuidedDocumentLabel(flow.document);
    setGuidedFlow(null);
    appendAssistant(
      `I’ll prepare a ${documentLabel} that reimburses ${candidate.partyName} ${formatCurrency(candidate.availableAmount, candidate.currency || "PHP")} for ${candidate.transactionNo}${candidate.journalVoucherNo ? ` (JV ${candidate.journalVoucherNo})` : ""}. Review the copied reimbursement in the form before saving.`,
    );
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${flow.document === GuidedDocuments.CashVoucher ? CashVoucherAddLink : DisbursementVoucherAddLink}?${query.toString()}`);
  }

  function handleDisbursementVoucherGuidedResponse(
    flow: GuidedFlow,
    normalized: string,
    source: GuidedSourceRecord | undefined,
    selectedParty: GuidedParty | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
    value = "",
  ) {
    let nextFlow: GuidedFlow = { ...flow };

    switch (flow.step) {
      case GuidedSteps.DvSourceChoice:
        if (normalized === "__choose_apv__" && flow.document === GuidedDocuments.DisbursementVoucher) {
          nextFlow = { ...flow, step: GuidedSteps.SelectApv };
          setSourceSearchText("");
          break;
        }
        if (normalized === "__choose_ca__") {
          nextFlow = { ...flow, step: GuidedSteps.SelectCashAdvance };
          setSourceSearchText("");
          break;
        }
        if (normalized === "__choose_jv__") {
          nextFlow = { ...flow, step: GuidedSteps.SelectJvSettlement };
          setSourceSearchText("");
          break;
        }
        if (normalized === "__choose_rfp__") {
          nextFlow = { ...flow, step: GuidedSteps.SelectRequestForPayment };
          setSourceSearchText("");
          break;
        }
        if (normalized === "__blank_dv__") {
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, step: GuidedSteps.DvPayee };
          break;
        }
        appendAssistant("Choose a source document to copy from, or start a blank voucher.", getGuidedQuestion(flow).choices);
        return;
      case GuidedSteps.SelectRequestForPayment: {
        if (normalized === "__blank_dv__") {
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, step: GuidedSteps.DvPayee };
          break;
        }
        const documentLabel = getGuidedDocumentLabel(flow.document);
        if (source?.kind !== GuidedDocuments.RequestForPayment) {
          appendAssistant(`Choose a Request for Payment from the results, or start a blank ${documentLabel}.`, getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant(
          `I’ll prepare a ${documentLabel} that pays ${source.transactionNo}. Review the copied payee, lines and amount in the form before saving.`,
        );
        window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
        // Same hand-off as the RFP's process tracker: the voucher form copies the request's remaining balance.
        router.push(
          `${flow.document === GuidedDocuments.CashVoucher ? CashVoucherAddLink : DisbursementVoucherAddLink}?${createRequestForPaymentVoucherQuery({ id: source.id, transactionNo: source.transactionNo })}`,
        );
        return;
      }
      case GuidedSteps.SelectCashAdvance: {
        if (normalized === "__blank_dv__") {
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, step: GuidedSteps.DvPayee };
          break;
        }
        const documentLabel = getGuidedDocumentLabel(flow.document);
        if (source?.kind !== GuidedDocuments.CashAdvance) {
          appendAssistant(`Choose a Cash Advance from the results, or start a blank ${documentLabel}.`, getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant(
          `I’ll prepare a ${documentLabel} that releases ${source.transactionNo}. Review the copied advance, payee and amount in the form before saving.`,
        );
        window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
        router.push(
          `${flow.document === GuidedDocuments.CashVoucher ? CashVoucherAddLink : DisbursementVoucherAddLink}?sourceCaNo=${encodeURIComponent(source.transactionNo)}`,
        );
        return;
      }
      case GuidedSteps.SelectApv: {
        if (normalized === "__blank_dv__") {
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, step: GuidedSteps.DvPayee };
          break;
        }
        if (source?.kind !== GuidedDocuments.AccountsPayableVoucher) {
          appendAssistant(
            "Choose an Accounts Payable Voucher from the results, or start a blank Disbursement Voucher.",
            getGuidedQuestion(flow).choices,
          );
          return;
        }
        setGuidedFlow(null);
        appendAssistant(
          `I’ll prepare a Disbursement Voucher from ${source.transactionNo}. Review the copied payable details in the form before saving.`,
        );
        window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
        router.push(
          `${DisbursementVoucherAddLink}?sourceApvId=${encodeURIComponent(source.id)}&sourceApvNo=${encodeURIComponent(source.transactionNo)}`,
        );
        return;
      }
      case GuidedSteps.DvPayee: {
        const party =
          selectedParty ??
          guidedLookupChoices.find((choice) =>
            [choice.value, choice.label, choice.party?.code, choice.party?.name].some(
              (candidate) => candidate?.trim().toLocaleLowerCase() === normalized,
            ),
          )?.party;
        if (!party) {
          if (value.trim() && !value.trim().startsWith("__")) {
            openMissingPartyForm(value.trim());
            appendAssistant(`“${value.trim()}” isn’t an active Party yet. Fill in the form below to add it to Party Management.`);
            return;
          }
          appendAssistant("Choose an active Party from the suggestions. Search by its name or code.");
          return;
        }
        setGuidedLookupSearchText("");
        nextFlow = {
          ...flow,
          partyId: party.id,
          partyCode: party.code,
          partyName: party.name,
          defaultPaymentTypeId: party.defaultPaymentTypeId,
          defaultPaymentTypeName: party.defaultPaymentTypeName,
          step: getStepAfterPayee(flow.document),
        };
        break;
      }
      case GuidedSteps.DvPaymentMethod: {
        if (normalized === "__skip_payment_method__") {
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, paymentMethod: undefined, step: GuidedSteps.Project };
          break;
        }
        const selectedPaymentType = (paymentTypesQuery.data ?? []).find(
          (paymentType) =>
            isGuidedPaymentType(flow.document, paymentType) && paymentType.paymentType.trim().toLocaleLowerCase() === normalized,
        );
        if (!selectedPaymentType) {
          appendAssistant(
            "Choose an active Payment Method from the suggestions, or choose to finish it in the form.",
            getGuidedQuestion(flow).choices,
          );
          return;
        }
        setGuidedLookupSearchText("");
        nextFlow = { ...flow, paymentMethod: selectedPaymentType.paymentType, step: GuidedSteps.Project };
        break;
      }
      case GuidedSteps.DvLines:
        appendAssistant(`Fill in the detail lines in the form below, then choose Open ${getGuidedDocumentShortLabel(flow.document)}.`);
        return;
      case GuidedSteps.DisbursementVoucherConfirm:
        if (normalized === "__prepare__") {
          prepareDisbursementVoucherDraft(flow, appendAssistant);
          return;
        }
        if (normalized === "__restart__") {
          startGuidedSession(GuidedDocuments.DisbursementVoucher, "Start a new Disbursement Voucher");
          return;
        }
        if (normalized !== "__cancel__") {
          appendAssistant("Choose whether to prepare the draft, start over, or cancel.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
        return;
      default:
        return;
    }

    setGuidedFlow(nextFlow);
    const nextPrompt = getGuidedQuestion(nextFlow);
    appendAssistant(nextPrompt.message, nextPrompt.choices);
  }

  async function saveMissingItem() {
    const name = missingItemName.trim();
    if (!name || !missingItemCategoryId || !missingItemUomId) {
      setMissingItemError("Enter an item name and choose an active category and unit of measure.");
      return;
    }
    if (!itemCodeAutoGenerated && !missingItemCode.trim()) {
      setMissingItemError("Enter an item code because item numbering is set to manual.");
      return;
    }
    if (itemCodeAutoGenerated && !itemCodePreview) {
      setMissingItemError("Could not get the next item code. Check Item transaction numbering and try again.");
      return;
    }
    if (activeCompanyId === null) {
      setMissingItemError("Select a company before adding an item.");
      return;
    }
    const cost = missingItemCost.trim() ? Number(missingItemCost) : 0;
    const wholesalePrice = missingItemWholesalePrice.trim() ? Number(missingItemWholesalePrice) : 0;
    if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(wholesalePrice) || wholesalePrice < 0) {
      setMissingItemError("Enter valid prices of zero or more.");
      return;
    }

    setIsCreatingItem(true);
    setMissingItemError("");
    const chatSession = chatSessionRef.current;
    try {
      const isService = missingItemType === "Services";
      const itemValues: ItemFormValues = {
        ...ItemInitialFormValues,
        code: itemCodeAutoGenerated ? itemCodePreview : missingItemCode.trim(),
        name,
        costPrice: cost,
        wholesalePrice,
        itemType: missingItemType,
        primaryCategory: missingItemCategoryId,
        uom: missingItemUomId,
        status: ItemActiveStatus,
        behavior: isService ? "Non-Inventory Item" : "Purchasable Item",
        behaviors: isService
          ? ["Purchasable Item", "Non-Inventory Item"]
          : ["Purchasable Item", "Sellable Item", "Issuable Item", "Returnable Item"],
        sellable: !isService,
        purchasable: true,
        trackInventory: !isService,
        service: isService,
        asset: missingItemType === "Fixed Asset",
      };
      const createdItem = await createItem(createItemRecord(itemValues), activeBranchId ?? undefined);
      await queryClient.invalidateQueries({ queryKey: ItemManagementQueryKeys.items(activeCompanyId) });
      await queryClient.invalidateQueries({ queryKey: ItemManagementQueryKeys.transactionOptions(activeCompanyId) });
      if (chatSession !== chatSessionRef.current) return;

      const activeFlow = guidedFlow;
      if (!activeFlow) return;
      const requestedItem = getCurrentRequestedItem(activeFlow);
      const quantity = requestedItem?.quantity ?? activeFlow.quantity;
      const nextFlow: GuidedFlow = {
        ...activeFlow,
        description: createdItem.description || createdItem.name,
        itemId: createdItem.id,
        itemCode: createdItem.code,
        barcode: createdItem.barcode,
        uom: createdItem.uom || undefined,
        cost: createdItem.costPrice,
        quantity,
        step: quantity ? GuidedSteps.ItemReview : GuidedSteps.Quantity,
      };
      setGuidedFlow(nextFlow);
      setIsMissingItemFormActive(false);
      setItemSearchText("");
      const nextPrompt = getGuidedQuestion(nextFlow);
      setMessages((current) => [
        ...current,
        { role: "user", content: `Add ${createdItem.name} to Item Management` },
        {
          role: "assistant",
          content: `${createdItem.name} was added to Item Management and selected for this draft. ${nextPrompt.message}`,
        },
      ]);
      setSuggestedChoices(nextPrompt.choices);
    } catch (error) {
      if (chatSession !== chatSessionRef.current) return;
      setMissingItemError(itemSaveError(error));
    } finally {
      setIsCreatingItem(false);
    }
  }

  function openMissingItemForm(flow: GuidedFlow, name: string) {
    setMissingItemName(name);
    setMissingItemCode("");
    setMissingItemType(flow.purchaseType === "Services" ? "Services" : flow.purchaseType === "Assets" ? "Fixed Asset" : "Goods");
    setMissingItemCategoryId("");
    setMissingItemUomId("");
    setMissingItemCost(flow.cost ? String(flow.cost) : "");
    setMissingItemWholesalePrice("");
    setMissingItemError("");
    setIsMissingUomFormActive(false);
    setMissingUomValues(createUnitOfMeasurementFormValues());
    setMissingUomError("");
    setIsMissingItemFormActive(true);
    setIsMissingPartyFormActive(false);
    setIsMissingProjectFormActive(false);
  }

  function openMissingPartyForm(name: string) {
    // A Cash Advance recipient defaults to an individual Employee, with the typed name split into
    // first and last name; the user can still change both. Other drafts default to a vendor company.
    const isEmployee = guidedFlow?.document === GuidedDocuments.CashAdvance;
    const isCustomer = isCashReceiptDocument(guidedFlow?.document);
    const nameParts = name.trim().split(/\s+/).filter(Boolean);
    setMissingPartyName(name);
    setMissingPartyCode(partyCodeAutoGenerated ? partyCodePreview : "");
    setMissingPartyClassification(isEmployee ? "Individual" : "Non-Individual");
    setMissingPartyType(isEmployee ? "Employee" : isCustomer ? "Customer" : "Vendor");
    setMissingPartyEmployeePayableChoice(undefined);
    setMissingPartyFirstName(isEmployee ? (nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : (nameParts[0] ?? "")) : "");
    setMissingPartyLastName(isEmployee && nameParts.length > 1 ? nameParts[nameParts.length - 1] : "");
    setMissingPartyEntityType("Corporation");
    setMissingPartyError("");
    setIsMissingPartyFormActive(true);
    setIsMissingItemFormActive(false);
    setIsMissingProjectFormActive(false);
  }

  async function resolveTypedSupplier(
    flow: GuidedFlow,
    typedName: string,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const key = typedName.toLocaleLowerCase();
    let vendors: PartyLookupOption[] = [];
    const chatSession = chatSessionRef.current;
    try {
      vendors = await queryClient.fetchQuery({
        queryKey: [
          ...PartyManagementQueryKeys.lookups({ detail: "complete", partyType: "VENDOR", search: typedName }),
          activeCompanyId,
        ],
        queryFn: () => fetchVendorLookupOptions({ search: typedName }),
        staleTime: 60_000,
      });
    } catch {
      vendors = [];
    }
    if (chatSession !== chatSessionRef.current) return;
    const vendor = vendors.find((party) =>
      [party.partyName, party.partyCode, party.name, party.value].some(
        (candidate) => String(candidate ?? "").trim().toLocaleLowerCase() === key,
      ),
    );
    const vendorParty = vendor ? createVendorChoice(vendor).party : undefined;
    if (vendorParty) {
      const nextFlow: GuidedFlow = {
        ...flow,
        supplierId: vendorParty.id,
        supplierCode: vendorParty.code,
        supplierName: vendorParty.name,
        step: getStepAfterVendor(flow.document),
      };
      setIsMissingPartyFormActive(false);
      setGuidedLookupSearchText("");
      setGuidedFlow(nextFlow);
      const nextPrompt = getGuidedQuestion(nextFlow);
      appendAssistant(`I selected ${vendorParty.name} from Party Management. ${nextPrompt.message}`, nextPrompt.choices);
      return;
    }

    // New supplier: show the in-chat Party form. Saving it creates the Vendor in Party Management.
    if (
      flow.document === GuidedDocuments.PurchaseOrder ||
      flow.document === GuidedDocuments.AccountsPayableVoucher ||
      flow.document === GuidedDocuments.PurchaseJournal
    ) {
      setGuidedFlow({ ...flow, supplierId: undefined, supplierCode: undefined, supplierName: typedName, step: GuidedSteps.PurchaseOrderSupplierCustom });
      openMissingPartyForm(typedName);
      appendAssistant(
        `“${typedName}” isn’t an active Vendor yet. Fill in the form below to add it to Party Management. ${getGuidedDocumentLabel(flow.document)} needs an active Vendor.`,
      );
      return;
    }
    setGuidedFlow({ ...flow, supplierId: undefined, supplierCode: undefined, supplierName: typedName, step: GuidedSteps.SupplierCustom });
    openMissingPartyForm(typedName);
    appendAssistant(
      `“${typedName}” isn’t an active Vendor yet. Fill in the form below to add it to Party Management, or use it as a supplier suggestion only.`,
      [
        { label: "Use as suggestion only", value: "__use_supplier_suggestion__" },
        { label: "Skip supplier", value: "__skip_supplier__" },
      ],
    );
  }

  async function resolveTypedProject(
    flow: GuidedFlow,
    typedName: string,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    const key = typedName.toLocaleLowerCase();
    let projects: ProjectMaintenanceLookupOption[] = [];
    const chatSession = chatSessionRef.current;
    try {
      projects = await queryClient.fetchQuery({
        queryKey: ProjectMaintenanceQueryKeys.options(activeCompanyId),
        queryFn: fetchProjectOptions,
        staleTime: 60_000,
      });
    } catch {
      projects = [];
    }
    if (chatSession !== chatSessionRef.current) return;
    const existingProject = projects.find(
      (project) =>
        project.status === ProjectMaintenanceStatuses.Active &&
        [project.projectName, project.projectCode, project.name].some((candidate) => candidate.trim().toLocaleLowerCase() === key),
    );
    if (existingProject) {
      const nextFlow: GuidedFlow = {
        ...flow,
        projectId: existingProject.id,
        projectCode: existingProject.projectCode,
        projectName: existingProject.projectName,
        step: getStepAfterProject(flow.document),
      };
      setIsMissingProjectFormActive(false);
      setGuidedFlow(nextFlow);
      const nextPrompt = getGuidedQuestion(nextFlow);
      appendAssistant(`I selected ${existingProject.projectName} from Project Maintenance. ${nextPrompt.message}`, nextPrompt.choices);
      return;
    }

    // New project: show the in-chat form. Saving it creates the record in Project Maintenance.
    openMissingProjectForm(typedName);
    appendAssistant(
      `“${typedName}” isn’t an active Project yet. Fill in the form below to add it to Project Maintenance, or skip this field.`,
      [{ label: "Skip project", value: "__skip_project__" }],
    );
  }

  function openMissingProjectForm(name: string) {
    setMissingProjectValues({ ...ProjectMaintenanceInitialFormValues, projectName: name });
    setMissingProjectError("");
    setIsMissingProjectFormActive(true);
    setIsMissingItemFormActive(false);
    setIsMissingPartyFormActive(false);
  }

  function updateMissingProjectValue<Key extends keyof ProjectMaintenanceFormValues>(key: Key, value: ProjectMaintenanceFormValues[Key]) {
    setMissingProjectValues((current) => ({ ...current, [key]: value }));
  }

  async function saveMissingProject() {
    if (activeCompanyId === null) {
      setMissingProjectError("Select a company before adding a project.");
      return;
    }
    const errors = validateProjectMaintenanceForm(missingProjectValues);
    const firstError = errors.projectName ?? errors.projectBudget ?? errors.address ?? errors.description ?? errors.projectCode ?? errors.status;
    if (firstError) {
      setMissingProjectError(firstError);
      return;
    }

    setIsCreatingProject(true);
    setMissingProjectError("");
    const chatSession = chatSessionRef.current;
    try {
      // Saved through the Project Maintenance API, which enforces server permissions and generates the project code.
      const createdProject = await createProject({ ...missingProjectValues, projectCode: "", status: ProjectMaintenanceStatuses.Active });
      await queryClient.invalidateQueries({ queryKey: ProjectMaintenanceQueryKeys.all() });
      if (chatSession !== chatSessionRef.current) return;

      const activeFlow = guidedFlow;
      if (!activeFlow) return;
      const nextFlow: GuidedFlow = {
        ...activeFlow,
        projectId: createdProject.id,
        projectCode: createdProject.projectCode,
        projectName: createdProject.projectName,
        step: getStepAfterProject(activeFlow.document),
      };
      setGuidedFlow(nextFlow);
      setGuidedLookupSearchText("");
      setIsMissingProjectFormActive(false);
      const nextPrompt = getGuidedQuestion(nextFlow);
      setMessages((current) => [
        ...current,
        { role: "user", content: `Add ${createdProject.projectName} to Project Maintenance` },
        {
          role: "assistant",
          content: `${createdProject.projectName} was added to Project Maintenance and selected for this draft. ${nextPrompt.message}`,
        },
      ]);
      setSuggestedChoices(nextPrompt.choices);
    } catch (error) {
      if (chatSession !== chatSessionRef.current) return;
      setMissingProjectError(error instanceof Error && error.message ? error.message : "Could not save the project. Please try again.");
    } finally {
      setIsCreatingProject(false);
    }
  }

  function openMissingResponsibilityCenterForm(name: string) {
    setMissingResponsibilityCenterValues({ ...ResponsibilityCenterInitialFormValues, name });
    setMissingResponsibilityCenterError("");
    setIsMissingResponsibilityCenterFormActive(true);
    setIsMissingProjectFormActive(false);
  }

  function updateMissingResponsibilityCenterValue(key: "name" | "classificationId" | "typeId", value: string) {
    setMissingResponsibilityCenterValues((current) => {
      if (key === "classificationId") {
        const classification = responsibilityCenterClassificationOptions.find((option) => option.id === value);
        // A new classification clears the type, as in the Responsibility Center form.
        return { ...current, classificationId: value, typeId: "", financialType: classification?.name ?? current.financialType };
      }
      if (key === "typeId") {
        const type = responsibilityCenterTypeOptions.find((option) => option.id === value);
        return { ...current, typeId: value, financialType: type?.classificationName ?? current.financialType };
      }
      return { ...current, name: value };
    });
    setMissingResponsibilityCenterError("");
  }

  async function saveMissingResponsibilityCenter() {
    if (activeCompanyId === null) {
      setMissingResponsibilityCenterError("Select a company before adding a Responsibility Center.");
      return;
    }
    const errors = validateResponsibilityCenterForm(missingResponsibilityCenterValues, responsibilityCenterQuery.data?.centers ?? []);
    const firstError = errors.name ?? errors.classificationId ?? errors.typeId ?? errors.code ?? errors.description;
    if (firstError) {
      setMissingResponsibilityCenterError(firstError);
      return;
    }

    setIsCreatingResponsibilityCenter(true);
    setMissingResponsibilityCenterError("");
    const chatSession = chatSessionRef.current;
    try {
      // Saved through the Responsibility Center API, which enforces permissions and generates the code from the type.
      const createdCenter = await createResponsibilityCenter({ ...missingResponsibilityCenterValues, code: "", status: ResponsibilityCenterStatuses.Active });
      await queryClient.invalidateQueries({ queryKey: ResponsibilityCenterQueryKeys.all() });
      if (chatSession !== chatSessionRef.current) return;

      const activeFlow = guidedFlow;
      if (!activeFlow) return;
      const nextFlow: GuidedFlow = {
        ...activeFlow,
        responsibilityCenterId: createdCenter.id,
        responsibilityCenterCode: createdCenter.code,
        responsibilityCenterName: createdCenter.name,
        step: getConfirmStep(activeFlow.document),
      };
      setGuidedFlow(nextFlow);
      setGuidedLookupSearchText("");
      setIsMissingResponsibilityCenterFormActive(false);
      const nextPrompt = getGuidedQuestion(nextFlow);
      setMessages((current) => [
        ...current,
        { role: "user", content: `Add ${createdCenter.name} as a Responsibility Center` },
        {
          role: "assistant",
          content: `${createdCenter.name} (${createdCenter.code}) was added as a Responsibility Center and selected for this draft. ${nextPrompt.message}`,
        },
      ]);
      setSuggestedChoices(nextPrompt.choices);
    } catch (error) {
      if (chatSession !== chatSessionRef.current) return;
      setMissingResponsibilityCenterError(
        error instanceof Error && error.message ? error.message : "Could not save the Responsibility Center. Please try again.",
      );
    } finally {
      setIsCreatingResponsibilityCenter(false);
    }
  }

  function openMissingUomForm() {
    setMissingUomValues(createUnitOfMeasurementFormValues());
    setMissingUomError("");
    setIsMissingUomFormActive(true);
  }

  function updateMissingUomValue<Key extends keyof UnitOfMeasurementFormValues>(key: Key, value: UnitOfMeasurementFormValues[Key]) {
    setMissingUomValues((current) => ({ ...current, [key]: value }));
  }

  async function saveMissingUom() {
    if (activeCompanyId === null) {
      setMissingUomError("Select a company before adding a unit of measure.");
      return;
    }
    const errors = validateUnitOfMeasurementForm(missingUomValues);
    const firstError = errors.name ?? errors.symbol ?? errors.quantityMode ?? errors.status;
    if (firstError) {
      setMissingUomError(firstError);
      return;
    }

    setIsCreatingUom(true);
    setMissingUomError("");
    const chatSession = chatSessionRef.current;
    try {
      // Saved through the Unit of Measurement module API, which enforces server permissions.
      const createdUnit = await createUnitOfMeasurement(missingUomValues);
      await queryClient.invalidateQueries({ queryKey: UnitOfMeasurementQueryKeys.all() });
      await queryClient.invalidateQueries({ queryKey: [...ItemManagementQueryKeys.items(activeCompanyId), "unit-options"] });
      if (chatSession !== chatSessionRef.current) return;
      setMissingItemUomId(createdUnit.id);
      setIsMissingUomFormActive(false);
      setMissingUomValues(createUnitOfMeasurementFormValues());
    } catch (error) {
      if (chatSession !== chatSessionRef.current) return;
      setMissingUomError(error instanceof Error && error.message ? error.message : "Could not save the unit of measure. Please try again.");
    } finally {
      setIsCreatingUom(false);
    }
  }

  async function saveMissingParty() {
    const trimmedName = missingPartyName.trim();
    const isIndividual = missingPartyClassification === "Individual";
    if (isIndividual && (!missingPartyFirstName.trim() || !missingPartyLastName.trim())) {
      setMissingPartyError("Enter the individual’s first and last name.");
      return;
    }
    if (!isIndividual && !trimmedName) {
      setMissingPartyError("Enter a party name.");
      return;
    }
    if (!isIndividual && !missingPartyEntityType) {
      setMissingPartyError("Choose the party entity.");
      return;
    }
    if (!isIndividual && (missingPartyType === "Employee" || missingPartyType === "Member")) {
      setMissingPartyError("Employee and Member are only available for individual parties.");
      return;
    }
    if (missingPartyType === "Employee" && !missingPartyEmployeePayableAccount) {
      setMissingPartyError(
        partyAccountingOptionsQuery.isLoading
          ? "Loading the Employee Payable accounts. Try again in a moment."
          : "Choose the Default Employee Payable Account.",
      );
      return;
    }
    if (partyNumberSetup?.inputMode === "Manual" && !missingPartyCode.trim()) {
      setMissingPartyError("Enter a party code because party numbering is set to manual.");
      return;
    }
    if (!partyManagement.permissions.canCreate) {
      setMissingPartyError("You do not have permission to create Party records.");
      return;
    }

    setIsCreatingParty(true);
    setMissingPartyError("");
    const chatSession = chatSessionRef.current;
    try {
      const formValues: PartyInformationFormValues = {
        ...PartyInformationInitialFormValues,
        partyCodeNo: missingPartyCode.trim(),
        classification: missingPartyClassification,
        partyEntityType: isIndividual ? "" : missingPartyEntityType,
        partyTypes: [missingPartyType],
        status: PartyInformationActiveStatus,
        partyName: isIndividual ? "" : trimmedName,
        firstName: isIndividual ? missingPartyFirstName.trim() : "",
        lastName: isIndividual ? missingPartyLastName.trim() : "",
        purchaseType: missingPartyType === "Vendor" ? ["Goods", "Services", "Assets"] : [],
        defaultTaxTreatment: missingPartyType === "Vendor" ? "Inclusive" : "None",
        employeePayableAccount: missingPartyType === "Employee" ? missingPartyEmployeePayableAccount : "",
      };
      // Fill the party type's other required accounts from the company defaults, like Party Management does.
      const accountingAccounts = applyPartyDefaultAccountingAccounts(
        formValues,
        [missingPartyType],
        partyAccountingOptionsQuery.data?.defaultAccounts,
      );
      const createdParty = await partyManagement.addRecord(createPartyInformationRecord({ ...formValues, ...accountingAccounts }));
      if (chatSession !== chatSessionRef.current) return;
      const party: GuidedParty = {
        id: createdParty.id,
        code: createdParty.partyCodeNo,
        name: getPartyDisplayName(createdParty),
        defaultPaymentTypeId: createdParty.defaultPaymentTypeId,
        defaultPaymentTypeName: createdParty.defaultPaymentTypeName,
      };
      const activeFlow = guidedFlow;
      if (!activeFlow) return;

      const isDvPayee =
        (isDvLikeDocument(activeFlow.document) || activeFlow.document === GuidedDocuments.CashAdvance || isCashReceiptDocument(activeFlow.document)) &&
        activeFlow.step === GuidedSteps.DvPayee;
      const nextFlow: GuidedFlow = isDvPayee
        ? {
            ...activeFlow,
            partyId: party.id,
            partyCode: party.code,
            partyName: party.name,
            defaultPaymentTypeId: party.defaultPaymentTypeId,
            defaultPaymentTypeName: party.defaultPaymentTypeName,
            step: getStepAfterPayee(activeFlow.document),
          }
        : {
            ...activeFlow,
            supplierId: party.id,
            supplierCode: party.code,
            supplierName: party.name,
            step: getStepAfterVendor(activeFlow.document),
          };
      setGuidedFlow(nextFlow);
      setGuidedLookupSearchText("");
      setIsMissingPartyFormActive(false);
      const nextPrompt = getGuidedQuestion(nextFlow);
      setMessages((current) => [
        ...current,
        { role: "user", content: `Add ${party.name} to Party Management` },
        { role: "assistant", content: `${party.name} was added to Party Management and selected for this draft. ${nextPrompt.message}` },
      ]);
      setSuggestedChoices(nextPrompt.choices);
    } catch (error) {
      if (chatSession !== chatSessionRef.current) return;
      setMissingPartyError(getApiErrorMessage(error, "Could not save the party. Check the required fields and try again."));
    } finally {
      setIsCreatingParty(false);
    }
  }

  function preparePurchaseRequestDraft(
    flow: GuidedFlow,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    SaveAiAssistantPurchaseRequestPrefill({
      purchaseType: flow.purchaseType,
      supplierName: flow.supplierName,
      supplierId: flow.supplierId,
      supplierCode: flow.supplierCode,
      projectId: flow.projectId,
      projectCode: flow.projectCode,
      projectName: flow.projectName,
      responsibilityCenterId: flow.responsibilityCenterId,
      responsibilityCenterName: flow.responsibilityCenterName,
      remarks: "Prepared by Neo AI. Please review before saving.",
      items: flow.items?.length ? flow.items : [createGuidedPurchaseRequestItem(flow)],
    });
    setGuidedFlow(null);
    appendAssistant("Your Purchase Request draft is ready. Review the details in the form before saving.");
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${PurchaseRequestHref}/add?assistant=1`);
  }

  function preparePurchaseOrderDraft(flow: GuidedFlow, appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void) {
    SaveAiAssistantPurchaseOrderPrefill({
      purchaseType: flow.purchaseType,
      partyId: flow.supplierId,
      partyCode: flow.supplierCode,
      partyName: flow.supplierName,
      projectId: flow.projectId,
      projectCode: flow.projectCode,
      projectName: flow.projectName,
      responsibilityCenterId: flow.responsibilityCenterId,
      responsibilityCenterName: flow.responsibilityCenterName,
      remarks: "Prepared by Neo AI. Please review before saving.",
      items: flow.items?.length ? flow.items : [createGuidedPurchaseRequestItem(flow)],
    });
    setGuidedFlow(null);
    appendAssistant("Your Purchase Order draft is ready. Review the Vendor, project, and item rows in the form before saving.");
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${PurchaseOrderHref}/add?assistant=1`);
  }

  function prepareDisbursementVoucherDraft(
    flow: GuidedFlow,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    SaveAiAssistantDisbursementVoucherPrefill({
      partyCode: flow.partyCode,
      partyName: flow.partyName,
      paymentMethod: flow.paymentMethod,
      projectCode: flow.projectCode,
      projectName: flow.projectName,
      responsibilityCenterId: flow.responsibilityCenterId,
      responsibilityCenterName: flow.responsibilityCenterName,
    });
    setGuidedFlow(null);
    appendAssistant(
      flow.paymentMethod
        ? "I added the selected Party, payee, and Payment Method to a new Disbursement Voucher. Review it and complete the accounting details before saving."
        : "I added the selected Party and payee to a new Disbursement Voucher. Choose a Payment Method and complete the accounting details before saving.",
    );
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${DisbursementVoucherAddLink}?assistant=1`);
  }

  return {
    closeChat,
    startNewChat,
    draftMenuChoices: PurchaseDocumentChoices,
    input,
    inputPlaceholder: isApvLinesFormActive || isDvLinesFormActive
      ? "Fill in the lines form above..."
      : isDvPartyPickerActive
      ? "Search active Parties above..."
      : isPaymentMethodPickerActive
        ? "Choose a Payment Method above..."
        : isPartyPickerActive
          ? guidedFlow?.step === GuidedSteps.Supplier
            ? "Or type your own supplier..."
            : "Or type your own vendor..."
          : isProjectPickerActive
            ? "Or type your own project..."
            : isResponsibilityCenterPickerActive
              ? "Search or type a Responsibility Center..."
            : guidedFlow?.step === GuidedSteps.CaAmount || guidedFlow?.step === GuidedSteps.ReceiptAmount
              ? "Type the amount, for example 2500..."
            : guidedFlow?.step === GuidedSteps.ReceiptPurpose
              ? "Type what the payment is for..."
            : guidedFlow?.step === GuidedSteps.CaPurpose
              ? "Type the purpose of the advance..."
            : guidedFlow?.step === GuidedSteps.ProjectCustom
              ? "Type the project name..."
              : guidedFlow?.step === GuidedSteps.SupplierCustom || guidedFlow?.step === GuidedSteps.PurchaseOrderSupplierCustom
                ? "Type the supplier name..."
                : guidedFlow
              ? "Type your answer..."
              : undefined,
    inputRef,
    isOpen,
    isSending,
    canGoBack: guidedFlow !== null,
    guidedProgress: guidedFlow ? getAssistantGuidedProgress(guidedFlow) : null,
    goBack,
    isGuidedLookupActive:
      isDvPartyPickerActive || isCaTypePickerActive || isPaymentMethodPickerActive || isPartyPickerActive || isProjectPickerActive || isResponsibilityCenterPickerActive,
    cashAdvanceTypeCreateOptionVisible: isCaTypePickerActive && cashAdvanceTypeAccess.canEdit,
    isCashAdvanceTypeDrawerOpen: isCaTypePickerActive && isCaTypeDrawerOpen,
    openCashAdvanceTypeDrawer: () => setIsCaTypeDrawerOpen(true),
    closeCashAdvanceTypeDrawer: () => setIsCaTypeDrawerOpen(false),
    handleCashAdvanceTypeSaved,
    isApvLinesFormActive,
    apvLinesDocumentLabel: isPjLinesFormActive ? "PJ" : "APV",
    isPjLinesFormActive,
    pjPayableAccount,
    pjPayableAccountOptions,
    pjPayableAccountsLoading: isPjLinesFormActive && activeCompanyId !== null && pjPayableAccountsQuery.isLoading,
    setPjPayableAccount,
    apvLineDrafts,
    apvAccountOptions: getActiveAssistantApvAccounts(apvAccountLookupQuery.data ?? []),
    apvAccountsLoading: isApvLinesFormActive && activeCompanyId !== null && apvAccountLookupQuery.isLoading,
    apvAccountsError: Boolean(apvAccountLookupQuery.error),
    apvLinesError,
    apvSupplierName: isApvLinesFormActive ? (guidedFlow?.supplierName ?? "") : "",
    apvProjectName: isApvLinesFormActive ? (guidedFlow?.projectName ?? "") : "",
    updateApvLineDraft,
    setApvLineAccount,
    addApvLineDraft,
    removeApvLineDraft,
    openApvWithLines,
    accountCreateOptionVisible: isApvLinesFormActive && canCreateChartAccount,
    isDvLinesFormActive,
    dvLinesDocumentLabel: getGuidedDocumentShortLabel(guidedFlow?.document),
    dvLineDrafts,
    dvDisbursementTypeOptions,
    dvDisbursementTypesLoading: isDvLinesFormActive && activeCompanyId !== null && activeDisbursementTypesQuery.isLoading,
    dvDisbursementTypesError: Boolean(activeDisbursementTypesQuery.error),
    dvLinesError,
    dvSummary: isDvLinesFormActive
      ? {
          partyName: guidedFlow?.partyName ?? "",
          projectName: guidedFlow?.projectName ?? "",
          responsibilityCenterName: guidedFlow?.responsibilityCenterName ?? "",
        }
      : null,
    updateDvLineDraft,
    setDvLineDisbursementType,
    addDvLineDraft,
    removeDvLineDraft,
    openDvWithLines,
    canCreateDisbursementType: isDvLinesFormActive && canCreateDisbursementType,
    disbursementTypePermissions,
    isDisbursementTypeDrawerOpen: isDvLinesFormActive && dvTypeDrawerLineKey !== null,
    openDisbursementTypeDrawer: (lineKey: string) => setDvTypeDrawerLineKey(lineKey),
    closeDisbursementTypeDrawer: () => setDvTypeDrawerLineKey(null),
    handleDisbursementTypeSaved,
    chartOfAccountsHref: ChartsOfAccountsHref,
    guidedLookupChoices,
    guidedLookupSearchText,
    guidedLookupSearchPlaceholder,
    guidedLookupLoading,
    guidedLookupError,
    guidedLookupNoMatches,
    guidedLookupCompanyUnavailable,
    guidedLookupKind: isDvPartyPickerActive
      ? payeePartyType === "EMPLOYEE"
        ? "employee"
        : "party"
      : isCaTypePickerActive
        ? "cash_advance_type"
      : isPaymentMethodPickerActive
        ? "payment_method"
        : isPartyPickerActive
          ? "vendor"
          : isResponsibilityCenterPickerActive
            ? "responsibility_center"
            : GuidedSteps.Project,
    setGuidedLookupSearchText,
    isItemPickerActive,
    itemPickerChoices,
    itemSearchText,
    itemSearchLoading: isItemPickerActive && activeCompanyId !== null && purchasableItemsQuery.isLoading,
    itemSearchError: Boolean(purchasableItemsQuery.error),
    itemSearchMatchCount: matchingPurchaseRequestItems.length,
    itemSearchCompanyUnavailable: activeCompanyId === null,
    isMissingItemFormActive,
    missingItemName,
    setMissingItemName,
    missingItemCode,
    setMissingItemCode,
    missingItemType,
    setMissingItemType,
    missingItemCategoryId,
    setMissingItemCategoryId,
    missingItemUomId,
    setMissingItemUomId,
    missingItemCost,
    setMissingItemCost,
    missingItemWholesalePrice,
    setMissingItemWholesalePrice,
    itemCategoryOptions: activeItemCategoryOptions,
    itemTypeOptions: ItemTypeOptions,
    itemUomOptions,
    itemRegistrationMissingCategory: itemRegistrationReferencesReady && activeItemCategoryOptions.length === 0,
    itemRegistrationMissingUom: itemRegistrationReferencesReady && itemUomOptions.length === 0,
    itemRegistrationRefreshing: itemCategoriesQuery.isFetching || itemUnitsQuery.isFetching,
    itemManagementHref: ItemsHref,
    itemCategoryManagementHref: ItemCategoryHref,
    unitOfMeasureManagementHref: UnitOfMeasurementHref,
    isMissingUomFormActive,
    missingUomValues,
    missingUomQuantityModeOptions: UnitOfMeasurementQuantityModeOptions,
    missingUomBusy: isCreatingUom,
    missingUomError,
    openMissingUomForm,
    closeMissingUomForm: () => setIsMissingUomFormActive(false),
    updateMissingUomValue,
    saveMissingUom,
    itemRegistrationLoading: itemCategoriesQuery.isLoading || itemUnitsQuery.isLoading,
    itemRegistrationCompanyUnavailable: activeCompanyId === null,
    itemRegistrationReferenceError: itemCategoriesQuery.error
      ? `Could not load item categories: ${itemCategoriesQuery.error instanceof Error ? itemCategoriesQuery.error.message : "Please try again."}`
      : itemUnitsQuery.error
        ? `Could not load units of measure: ${itemUnitsQuery.error instanceof Error ? itemUnitsQuery.error.message : "Please try again."}`
        : "",
    retryItemRegistrationReferences: () => {
      void itemCategoriesQuery.refetch();
      void itemUnitsQuery.refetch();
    },
    itemRegistrationBusy: isCreatingItem,
    itemRegistrationError: missingItemError,
    itemRegistrationCodeRequired: !itemCodeAutoGenerated,
    itemRegistrationCodePreview: itemCodePreview,
    saveMissingItem,
    setIsMissingItemFormActive,
    isMissingPartyFormActive,
    missingPartyName,
    setMissingPartyName,
    missingPartyCode,
    setMissingPartyCode,
    missingPartyClassification,
    setMissingPartyClassification: (classification: typeof missingPartyClassification) => {
      setMissingPartyClassification(classification);
      if (classification !== "Individual" && (missingPartyType === "Employee" || missingPartyType === "Member")) setMissingPartyType("Vendor");
    },
    missingPartyType,
    setMissingPartyType,
    missingPartyEmployeePayableAccount,
    setMissingPartyEmployeePayableAccount: setMissingPartyEmployeePayableChoice,
    partyEmployeePayableAccountOptions,
    partyEmployeePayableAccountsLoading: partyAccountingOptionsQuery.isLoading,
    missingPartyFirstName,
    setMissingPartyFirstName,
    missingPartyLastName,
    setMissingPartyLastName,
    missingPartyEntityType,
    setMissingPartyEntityType,
    partyEntityTypeOptions: PartyEntityTypeOptions.filter((option) => option.classificationScope === missingPartyClassification),
    partyRegistrationCanCreate: partyManagement.permissions.canCreate,
    partyRegistrationBusy: isCreatingParty || partyManagement.isMutating,
    partyRegistrationError: missingPartyError,
    partyRegistrationCodeRequired: partyNumberSetup?.inputMode === "Manual",
    partyRegistrationCodePreview: partyCodePreview,
    partyCreateOptionVisible: canOfferPartyCreation,
    projectCreateOptionVisible: canOfferProjectCreation,
    responsibilityCenterCreateOptionVisible: canOfferResponsibilityCenterCreation && !isResponsibilityCenterFormOpen,
    isMissingResponsibilityCenterFormActive: isResponsibilityCenterFormOpen,
    missingResponsibilityCenterValues,
    responsibilityCenterClassificationOptions,
    responsibilityCenterTypeOptions,
    responsibilityCenterFormOptionsLoading:
      isResponsibilityCenterFormOpen && (responsibilityCenterClassificationsQuery.isLoading || responsibilityCenterTypesQuery.isLoading),
    updateMissingResponsibilityCenterValue,
    missingResponsibilityCenterBusy: isCreatingResponsibilityCenter,
    missingResponsibilityCenterError,
    saveMissingResponsibilityCenter,
    closeMissingResponsibilityCenterForm: () => setIsMissingResponsibilityCenterFormActive(false),
    isMissingProjectFormActive,
    missingProjectValues,
    updateMissingProjectValue,
    missingProjectBusy: isCreatingProject,
    missingProjectError,
    saveMissingProject,
    closeMissingProjectForm: () => setIsMissingProjectFormActive(false),
    isDvPartyPickerActive,
    saveMissingParty,
    setIsMissingPartyFormActive,
    isSourcePickerActive:
      isPurchaseRequestSourcePickerActive ||
      isPurchaseOrderSourcePickerActive ||
      isApvSourcePickerActive ||
      isCashAdvanceSourcePickerActive ||
      isRequestForPaymentSourcePickerActive ||
      isCaSettlementPickerActive ||
      isPcFundPickerActive ||
      isPcvForPcrPickerActive ||
      isJvSourcePickerActive ||
      isJvSettlementPickerActive ||
      isReceiptDraftPickerActive,
    sourcePickerChoices,
    sourcePickerSearchText: sourceSearchText,
    sourcePickerSearchPlaceholder: isPurchaseRequestSourcePickerActive
      ? "Search closed PRs by number or supplier"
      : isPurchaseOrderSourcePickerActive
      ? "Search closed POs by number or supplier"
      : isCashAdvanceSourcePickerActive
      ? "Search Cash Advances by CA number or employee"
      : isRequestForPaymentSourcePickerActive
      ? "Search approved RFPs by number or payee"
      : isCaSettlementPickerActive
      ? "Search posted Cash Advances by CA number or employee"
      : isPcFundPickerActive
      ? `Search ${fundProcess.fundLabel}s by code, name or custodian`
      : isPcvForPcrPickerActive
      ? `Search released ${fundProcess.voucherCode}s by number or payee`
      : isJvSourcePickerActive
      ? `Search posted ${jvSourceKind}s by voucher number or payee`
      : isJvSettlementPickerActive
      ? "Search by CA number, JV number or employee"
      : isReceiptDraftPickerActive
      ? "Search Draft receipts by number or customer"
      : "Search APVs by voucher number or supplier",
    sourcePickerLoading: isPurchaseRequestSourcePickerActive
      ? sourcePurchaseRequestsQuery.isLoading || sourcePurchaseOrdersQuery.isLoading
      : isPurchaseOrderSourcePickerActive
      ? sourcePurchaseOrdersQuery.isLoading
      : isCashAdvanceSourcePickerActive
      ? sourceCashAdvanceCandidatesQuery.isLoading
      : isRequestForPaymentSourcePickerActive
      ? sourceRequestForPaymentCandidatesQuery.isLoading
      : isCaSettlementPickerActive
      ? settlementCashAdvancesQuery.isLoading
      : isPcFundPickerActive
      ? fundsQuery.isLoading
      : isPcvForPcrPickerActive
      ? pcvForPcrCandidatesQuery.isLoading
      : isJvSourcePickerActive
      ? jvSourceVouchersQuery.isLoading
      : isJvSettlementPickerActive
      ? jvSettlementCandidatesQuery.isLoading
      : isReceiptDraftPickerActive
      ? receiptDraftsQuery.isLoading
      : isApvSourcePickerActive && sourceApvCandidatesQuery.isLoading,
    sourcePickerError: isPurchaseRequestSourcePickerActive
      ? Boolean(sourcePurchaseRequestsQuery.error)
      : isPurchaseOrderSourcePickerActive
      ? Boolean(sourcePurchaseOrdersQuery.error)
      : isCashAdvanceSourcePickerActive
      ? Boolean(sourceCashAdvanceCandidatesQuery.error)
      : isRequestForPaymentSourcePickerActive
      ? Boolean(sourceRequestForPaymentCandidatesQuery.error)
      : isCaSettlementPickerActive
      ? Boolean(settlementCashAdvancesQuery.error)
      : isPcFundPickerActive
      ? Boolean(fundsQuery.error)
      : isPcvForPcrPickerActive
      ? Boolean(pcvForPcrCandidatesQuery.error)
      : isJvSourcePickerActive
      ? Boolean(jvSourceVouchersQuery.error)
      : isJvSettlementPickerActive
      ? Boolean(jvSettlementCandidatesQuery.error)
      : isReceiptDraftPickerActive
      ? Boolean(receiptDraftsQuery.error)
      : isApvSourcePickerActive && Boolean(sourceApvCandidatesQuery.error),
    sourcePickerCompanyUnavailable: activeCompanyId === null,
    sourcePickerNoMatches: !sourcePickerChoices.length,
    // Fund picker lists funds, not source documents: the UI words its hints for funds.
    // A new PCV/RF lists Active funds only, and a newly set-up fund starts Pending: it is set up and funded in the process flow.
    sourcePickerFundLabel: isPcFundPickerActive
      ? `${guidedFlow && isFundVoucherDocument(guidedFlow.document) ? "active " : ""}${fundProcess.fundLabel}`
      : null,
    sourcePickerFundSetupHint:
      guidedFlow && isFundVoucherDocument(guidedFlow.document)
        ? `open the ${fundProcess.processLabel} to set up or fund one`
        : "set up a new fund",
    // Replenishment picker lists released PCVs/RFs, not generic source documents.
    sourcePickerVoucherCode: isPcvForPcrPickerActive ? fundProcess.voucherCode : null,
    messages,
    messagesContainerRef,
    openChat,
    saveMessagesScroll,
    selectSuggestedChoice,
    suggestedChoices,
    setItemSearchText,
    setSourcePickerSearchText: setSourceSearchText,
    setInput,
    submitMessage,
    submitMessageText,
  };
}

function getGuidedQuestion(flow: GuidedFlow) {
  switch (flow.step) {
    case GuidedSteps.PoSourceChoice:
      return {
        message: "Copy a closed Purchase Request into a Purchase Order, or start a blank Purchase Order?",
        choices: [
          { label: "Start blank PO", value: "__blank_po__" },
          { label: "Copy from PR", value: "__choose_pr__" },
        ],
      };
    case GuidedSteps.SelectPurchaseRequest:
      return {
        message: "Choose a closed Purchase Request that isn’t on a Purchase Order yet. Search by PR number or supplier.",
        choices: [{ label: "Start blank PO", value: "__blank_po__" }],
      };
    case GuidedSteps.PurchaseType:
      return {
        message: `What kind of ${flow.document === GuidedDocuments.PurchaseOrder ? "Purchase Order" : "Purchase Request"} should I prepare?`,
        choices: toChoices(flow.document === GuidedDocuments.PurchaseOrder ? PurchaseOrderTypeOptions : PurchaseRequestTypeOptions),
      };
    case GuidedSteps.ItemDescription: {
      const requestedItem = getCurrentRequestedItem(flow);
      return {
        message: requestedItem
          ? `I’ll check “${requestedItem.name}” against your purchasable catalog${requestedItem.quantity ? ` (quantity ${requestedItem.quantity})` : ""}. Choose the matching item or add it to Item Management.`
          : flow.purchaseType === "Services"
            ? flow.items?.length
              ? `What other service should I add to this ${flow.document === GuidedDocuments.PurchaseOrder ? "Purchase Order" : "Purchase Request"}? Type its description; you can select the service record in the form.`
              : `What service should I add to this ${flow.document === GuidedDocuments.PurchaseOrder ? "Purchase Order" : "Purchase Request"}? Type its description; you can select the service record in the form.`
            : flow.items?.length
              ? `What is the next item you want to add? Search the catalog or type your own.`
              : `What item should I add? Search your active purchasable items or type one yourself.`,
        choices: [],
      };
    }
    case GuidedSteps.ItemDescriptionCustom:
      return {
        message: flow.items?.length
          ? "Type the next item or service you want to request."
          : "Type the item or service you want to request. If it isn’t in your catalog yet, I’ll show a form to add it to Item Management.",
        choices: [],
      };
    case GuidedSteps.Quantity:
      return {
        message: getCurrentRequestedItem(flow)
          ? `How many ${getCurrentRequestedItem(flow)?.name} do you need?`
          : flow.itemId
            ? "How many do you need? I’ll use the item’s saved unit and cost as starting values."
            : "How many do you need?",
        choices: [
          ...toChoices(["1", "5", "10", "Enter another quantity"]),
          ...(!flow.itemId ? [{ label: "Register this item in Item Management", value: "__register_item__" }] : []),
        ],
      };
    case GuidedSteps.Uom:
      return {
        message: "What unit of measure should I use?",
        choices: [
          ...toChoices(["PC", "BOX", "KG", "Other"]),
          ...(!flow.itemId ? [{ label: "Register this item in Item Management", value: "__register_item__" }] : []),
        ],
      };
    case GuidedSteps.Cost:
      return {
        message: "What is the unit price? You can skip it and fill it in on the form.",
        choices: [
          { label: "Skip price", value: "__skip__" },
          { label: "Enter price", value: "__enter__" },
        ],
      };
    case GuidedSteps.ItemReview: {
      const currentItem = createGuidedPurchaseRequestItem(flow);
      const itemLabel = flow.purchaseType === "Services" ? "service" : "item";
      const nextRequestedItem = getNextRequestedItem(flow);
      return {
        message: `Added ${currentItem.quantity ?? 1} ${currentItem.uom ?? ""} ${currentItem.description ?? ""}${currentItem.cost ? ` at PHP ${currentItem.cost} each` : ""}.${nextRequestedItem ? ` Next from your request: ${nextRequestedItem.name}.` : ` Add another ${itemLabel}?`}`,
        choices: [
          { label: nextRequestedItem ? `Add ${nextRequestedItem.name}` : `Add another ${itemLabel}`, value: "__add_item__" },
          { label: nextRequestedItem ? "Finish item list" : "Continue", value: "__finish_items__" },
        ],
      };
    }
    case GuidedSteps.Supplier:
      return {
        message: "Choose a Vendor for this Purchase Request, type your own, or skip it. You can search by name or code.",
        choices: [
          { label: "Type my own", value: "__type_supplier__" },
          { label: "Skip supplier", value: "__skip_supplier__" },
        ],
      };
    case GuidedSteps.SupplierCustom:
      return {
        message: "Type the supplier name. If it isn’t in Party Management yet, I’ll show a form to add it.",
        choices: [{ label: "Skip supplier", value: "__skip_supplier__" }],
      };
    case GuidedSteps.ProjectCustom:
      return {
        message: "Type the project name. If it isn’t in Project Maintenance yet, I’ll show a form to add it.",
        choices: [{ label: "Skip project", value: "__skip_project__" }],
      };
    case GuidedSteps.PurchaseOrderSupplier:
      return {
        message: `Choose an active Vendor for the ${getGuidedDocumentLabel(flow.document)}, or type your own. Search by name or code.`,
        choices: [{ label: "Type my own", value: "__type_supplier__" }],
      };
    case GuidedSteps.PurchaseOrderSupplierCustom:
      return {
        message: "Type the Vendor name. If it isn’t in Party Management yet, I’ll show a form to add it.",
        choices: [],
      };
    case GuidedSteps.Project:
      return {
        message: "Choose a Project for this document, type your own, or skip it. Search by project name or code.",
        choices: [
          { label: "Type my own", value: "__type_project__" },
          { label: "Skip project", value: "__skip_project__" },
        ],
      };
    case GuidedSteps.ResponsibilityCenter:
      return {
        message: `Choose the Responsibility Center for this ${getGuidedDocumentLabel(flow.document)}, or skip it. Search by name or code.`,
        choices: [{ label: "Skip responsibility center", value: "__skip_responsibility_center__" }],
      };
    case GuidedSteps.PurchaseRequestConfirm: {
      return {
        message: formatAssistantGuidedSummary({
          heading: `Here’s your Purchase Request${flow.purchaseType ? ` (${flow.purchaseType})` : ""}:`,
          items: flow.items ?? [],
          details: [
            [flow.supplierId ? "Vendor" : "Supplier suggestion", flow.supplierName],
            ...getProjectAndResponsibilityCenterDetails(flow),
          ],
          question: "Should I prepare the draft?",
        }),
        choices: getConfirmChoices(),
      };
    }
    case GuidedSteps.PurchaseOrderConfirm: {
      return {
        message: formatAssistantGuidedSummary({
          heading: `Here’s your Purchase Order${flow.purchaseType ? ` (${flow.purchaseType})` : ""}:`,
          items: flow.items ?? [],
          details: [["Vendor", flow.supplierName], ...getProjectAndResponsibilityCenterDetails(flow)],
          question: "Should I prepare the draft?",
        }),
        choices: getConfirmChoices(),
      };
    }
    case GuidedSteps.ApvSourceChoice:
      return {
        message:
          "Choose a closed Purchase Order to prefill the APV with its supplier, expense lines, amounts, currency, terms, and references. Or start a blank APV and enter the expense lines here.",
        choices: [
          { label: "Start blank APV", value: "__blank_apv__" },
          { label: "Copy from PO", value: "__choose_po__" },
        ],
      };
    case GuidedSteps.ApvLines:
      return {
        message:
          "Fill in the expense lines below: Account / Allocation, Particulars and Gross Amount. Add as many lines as you need, then choose Open APV.",
        choices: [],
      };
    case GuidedSteps.SelectPurchaseOrder:
      return {
        message:
          "Choose a closed Purchase Order. I’ll carry its supplier, expense lines, amounts, currency, terms, and references into the APV. Search by PO number or supplier.",
        choices: [{ label: "Start blank APV", value: "__blank_apv__" }],
      };
    case GuidedSteps.DvSourceChoice:
      return flow.document === GuidedDocuments.CashVoucher
        ? {
            message:
              "Would you like to pay an approved Request for Payment, release an approved Cash Advance, reimburse an employee from a liquidation JV, or start a blank Cash Voucher?",
            choices: [
              { label: "Start blank CV", value: "__blank_dv__" },
              { label: "Copy from Request for Payment", value: "__choose_rfp__" },
              { label: "Copy from Cash Advance", value: "__choose_ca__" },
              { label: "Copy from JV (CA reimbursement)", value: "__choose_jv__" },
            ],
          }
        : {
            message:
              "Would you like to prepare the DV from an Accounts Payable Voucher, pay an approved Request for Payment, release an approved Cash Advance, reimburse an employee from a liquidation JV, or start a blank Disbursement Voucher?",
            choices: [
              { label: "Start blank DV", value: "__blank_dv__" },
              { label: "Copy from APV", value: "__choose_apv__" },
              { label: "Copy from Request for Payment", value: "__choose_rfp__" },
              { label: "Copy from Cash Advance", value: "__choose_ca__" },
              { label: "Copy from JV (CA reimbursement)", value: "__choose_jv__" },
            ],
          };
    case GuidedSteps.SelectRequestForPayment:
      return {
        message: `Choose an approved Request for Payment that still has a balance to pay. I’ll copy its payee, lines and remaining amount into the ${getGuidedDocumentShortLabel(flow.document)}. Search by RFP number or payee.`,
        choices: [{ label: `Start blank ${getGuidedDocumentShortLabel(flow.document)}`, value: "__blank_dv__" }],
      };
    case GuidedSteps.SelectCashAdvance:
      return {
        message: `Choose an approved Cash Advance that still has an amount to release. I’ll copy its employee, advance account and amount into the ${getGuidedDocumentShortLabel(flow.document)}. Search by CA number or employee.`,
        choices: [{ label: `Start blank ${getGuidedDocumentShortLabel(flow.document)}`, value: "__blank_dv__" }],
      };
    case GuidedSteps.CrSourceChoice: {
      const receipt = getCashReceiptAssistant(flow.document);
      if (!receipt) return { message: "Choose a receipt.", choices: [] };
      return {
        message: receipt.canUpdateDraft
          ? `Would you like to prepare a new ${receipt.label} or update one still in Draft? I’ll ask for the customer, amount and purpose, then open the form for you to check and save.`
          : `How would you like to start the ${receipt.label}? I can ask for the customer, amount and purpose, copy it from a liquidation JV where the employee returns part of a Cash Advance, or open a blank form.`,
        choices: [
          { label: receipt.canUpdateDraft ? `New ${receipt.label}` : "Enter customer and amount", value: "__receipt_details__" },
          ...(receipt.canCopyCashAdvanceRefund ? [{ label: "Copy from JV (CA return)", value: "__choose_jv__" }] : []),
          ...(receipt.canUpdateDraft ? [{ label: `Update a Draft ${receipt.code}`, value: "__update_draft__" }] : []),
          { label: `Start blank ${receipt.code}`, value: "__blank_receipt__" },
        ],
      };
    }
    case GuidedSteps.SelectJvSettlement: {
      const receipt = getCashReceiptAssistant(flow.document);
      return receipt
        ? {
            message: `Choose the Cash Advance whose liquidation JV left an amount for the employee to return. I’ll open the ${receipt.label} with the refund copied. Search by CA number, JV number or employee.`,
            choices: [{ label: `Start blank ${receipt.code}`, value: "__blank_receipt__" }],
          }
        : {
            message: `Choose the Cash Advance whose liquidation JV left an amount to reimburse to the employee. I’ll open the ${getGuidedDocumentShortLabel(flow.document)} with the reimbursement copied. Search by CA number, JV number or employee.`,
            choices: [{ label: `Start blank ${getGuidedDocumentShortLabel(flow.document)}`, value: "__blank_dv__" }],
          };
    }
    case GuidedSteps.SelectReceiptDraft:
      return {
        message: `Which Draft ${getGuidedDocumentLabel(flow.document)} should I update? Only Draft receipts can be edited. Search by number or customer.`,
        choices: [],
      };
    case GuidedSteps.ReceiptAmount:
      return flow.receiptRecordId
        ? {
            message: `What is the new amount for ${flow.receiptRecordNo}? Type it, or keep the current amount.`,
            choices: [{ label: "Keep current amount", value: "__keep_current__" }],
          }
        : { message: "How much was received? Type the amount.", choices: [] };
    case GuidedSteps.ReceiptPurpose:
      return flow.receiptRecordId
        ? {
            message: "What is the payment for? Type the new purpose, or keep the current one.",
            choices: [{ label: "Keep current purpose", value: "__skip_purpose__" }],
          }
        : {
            message: "What is the payment for? Type a short purpose for the remarks and the line’s particulars, or skip it and fill it in on the form.",
            choices: [{ label: "Skip purpose", value: "__skip_purpose__" }],
          };
    case GuidedSteps.ReceiptConfirm: {
      const label = getGuidedDocumentLabel(flow.document);
      return {
        message: formatAssistantGuidedSummary({
          heading: flow.receiptRecordId ? `Here are the changes to ${flow.receiptRecordNo}:` : `Here’s your ${label}:`,
          details: [
            ["Customer", flow.partyName],
            ["Amount", flow.amount ? formatCurrency(flow.amount) : undefined],
            ["Purpose", flow.purpose],
          ],
          question: flow.receiptRecordId ? `Should I open ${flow.receiptRecordNo} with these changes?` : `Should I open the ${label} form?`,
        }),
        choices: getConfirmChoices(),
      };
    }
    case GuidedSteps.JvSourceChoice:
      return {
        message:
          "Would you like to copy the Journal Voucher from a posted Cash Voucher or Disbursement Voucher (for example to liquidate a Cash Advance release), or start a blank Journal Voucher?",
        choices: [
          { label: "Start blank JV", value: "__blank_jv__" },
          { label: "Copy from Cash Voucher", value: "__choose_cv__" },
          { label: "Copy from Disbursement Voucher", value: "__choose_dv__" },
        ],
      };
    case GuidedSteps.SelectJvSourceVoucher:
      return {
        message: `Choose the posted ${flow.jvSourceKind === "DV" ? "Disbursement Voucher" : "Cash Voucher"} to copy. I’ll open a Journal Voucher with its entries. Search by voucher number or payee.`,
        choices: [{ label: "Start blank JV", value: "__blank_jv__" }],
      };
    case GuidedSteps.SelectCaToSettle:
      return {
        message:
          "Which Cash Advance would you like to settle? I’ll check where it stands: Exact (nothing more to pay), Return Fund (the employee returns the unused cash) or Reimbursement (the company pays the excess), and open the next step. Search by CA number or employee.",
        choices: [],
      };
    case GuidedSteps.CaSettlementAction:
      return {
        message: flow.settlementMessage ?? "Choose the next step.",
        choices: [
          ...(flow.settlementActions ?? []).map((action) => ({ label: action.label, value: action.value })),
          { label: "Choose another Cash Advance", value: "__choose_other_ca__" },
        ],
      };
    case GuidedSteps.CaType:
      return {
        message: `Choose the Cash Advance Type for ${flow.partyName ?? "this advance"}. It sets the Advance Account and the default Payment Method.`,
        choices: [{ label: "Skip – choose the type later in the form", value: "__skip_ca_type__" }],
      };
    case GuidedSteps.CaAmount:
      return {
        message: "How much is the Cash Advance? Type the amount.",
        choices: [],
      };
    case GuidedSteps.SelectPcFund: {
      const { fundLabel, processLabel } = getFundProcess(flow.document);
      return {
        message: isFundVoucherDocument(flow.document)
          ? `Which ${fundLabel} pays this expense? The voucher takes the fund’s custodian, Responsibility Center and Project. Search by fund code, name or custodian.`
          : `Which ${fundLabel}? I’ll show where it is in the process (funding, vouchers, release, replenishment, payment, count, closure) and open the next step. Search by fund code, name or custodian.`,
        choices: isFundVoucherDocument(flow.document)
          ? [{ label: `Open the ${processLabel}`, value: OpenFundProcessValue }]
          : [{ label: "Set up a new fund", value: "__new_fund__" }],
      };
    }
    case GuidedSteps.PcvAmount:
      return {
        message: `How much is the expense paid from ${flow.fundName ?? "the fund"}? Type the gross amount on the receipt.`,
        choices: [],
      };
    case GuidedSteps.PcvPurpose:
      return {
        message: "What was it for? Type short particulars, or skip and fill them in on the form.",
        choices: [{ label: "Skip particulars", value: "__skip_purpose__" }],
      };
    case GuidedSteps.PettyCashVoucherConfirm:
      return {
        message: formatAssistantGuidedSummary({
          heading: `Here’s your ${getFundProcess(flow.document).voucherLabel}:`,
          details: [
            ["Fund", flow.fund ? `${flow.fund.fundName} (${flow.fund.fundCode})` : undefined],
            ["Custodian", flow.fund?.custodian.name],
            ["Amount", flow.amount ? formatCurrency(flow.amount) : undefined],
            ["Particulars", flow.purpose],
          ],
          question: `Should I open the ${getFundProcess(flow.document).voucherLabel} form?`,
        }),
        choices: getConfirmChoices(),
      };
    case GuidedSteps.SelectPcvForPcr: {
      const process = getFundProcess(flow.document);
      return {
        message: `Which released ${process.voucherLabel} should the replenishment start from? I’ll open the ${process.replenishmentCode} with it copied; add the fund’s other vouchers there with Copy From. Search by ${process.voucherCode} number.`,
        choices: [],
      };
    }
    case GuidedSteps.PcFundAction:
      return {
        message: flow.pcMessage ?? "Choose the next step.",
        choices: [
          ...(flow.pcActions ?? []).map((action) => ({ label: action.label, value: action.value })),
          { label: "Choose another fund", value: "__choose_other_fund__" },
        ],
      };
    case GuidedSteps.CaPurpose:
      return {
        message: "What is the advance for? Type a short purpose, or skip it and fill it in on the form.",
        choices: [{ label: "Skip purpose", value: "__skip_purpose__" }],
      };
    case GuidedSteps.CashAdvanceConfirm:
      return {
        message: formatAssistantGuidedSummary({
          heading: "Here’s your Cash Advance:",
          details: [
            ["Advance Recipient", flow.partyName],
            ["Cash Advance Type", flow.cashAdvanceTypeName],
            ["Amount", flow.amount ? formatCurrency(flow.amount) : undefined],
            ["Purpose", flow.purpose],
            ["Payment Method", flow.cashAdvancePaymentMethod],
            ...getProjectAndResponsibilityCenterDetails(flow),
          ],
          question: "Should I open the Cash Advance form?",
        }),
        choices: getConfirmChoices(),
      };
    case GuidedSteps.SelectApv:
      return {
        message: "Choose an APV with a remaining payable balance, or search by voucher number or supplier.",
        choices: [{ label: "Start blank DV", value: "__blank_dv__" }],
      };
    case GuidedSteps.DvPayee:
      if (isCashReceiptDocument(flow.document)) {
        return flow.receiptRecordId
          ? {
              message: `Who is the customer on ${flow.receiptRecordNo}? Choose a different active customer, or keep the current one.`,
              choices: [{ label: "Keep current customer", value: "__keep_current__" }],
            }
          : {
              message: `Who is the customer? Choose the active customer for this ${getGuidedDocumentLabel(flow.document)}. Search by name or code.`,
              choices: [],
            };
      }
      return {
        message:
          flow.document === GuidedDocuments.CashAdvance
            ? "Who is the Advance Recipient? Choose the active employee who will receive the funds. Search by name or code."
            : flow.document === GuidedDocuments.RequestForPayment
            ? "Who is the Requestor? Choose the active Party to be paid. I’ll use it as the payee and fill its saved Payment Method, Terms and Responsibility Center in the form. Search by name or code."
            : flow.document === GuidedDocuments.CashVoucher
            ? "Choose an active Party for this Cash Voucher. I’ll use the selected Party as the payee; a Cash Voucher is always paid in cash. Search by name or code."
            : "Choose an active Party for this Disbursement Voucher. I’ll use the selected Party as the payee and suggest its saved Payment Method when available. Search by name or code.",
        choices: [],
      };
    case GuidedSteps.DvPaymentMethod:
      if (flow.document === GuidedDocuments.RequestForPayment) {
        return {
          message: `Choose a Payment Method for this Request for Payment. It is optional: Cash leads to a Cash Voucher, any other method to a Disbursement Voucher, and no method lets you choose when paying.${flow.defaultPaymentTypeName ? ` ${flow.partyName}’s saved default, ${flow.defaultPaymentTypeName}, is suggested first.` : ""}`,
          choices: [{ label: "Skip – no Payment Method", value: "__skip_payment_method__" }],
        };
      }
      return {
        message: flow.defaultPaymentTypeName
          ? `Choose a Payment Method for ${flow.partyName}. The Party’s saved default, ${flow.defaultPaymentTypeName}, will be suggested first when it is active for DVs.`
          : `Choose a Payment Method for ${flow.partyName}. Search active DV payment methods, or finish this choice in the form.`,
        choices: [{ label: "Choose later in the form", value: "__skip_payment_method__" }],
      };
    case GuidedSteps.DvLines:
      return {
        message: `Fill in the detail lines below: Disbursement Type, Particulars and Gross Amount. Add as many lines as you need, then choose Open ${getGuidedDocumentShortLabel(flow.document)}.`,
        choices: [],
      };
    case GuidedSteps.PjInvoice:
      return {
        message: `What is ${flow.supplierName ? `${flow.supplierName}’s` : "the supplier’s"} invoice number? Type it, or skip it and fill it in on the form.`,
        choices: [{ label: "Skip invoice", value: "__skip_invoice__" }],
      };
    case GuidedSteps.PjLines:
      return {
        message:
          "Fill in the debit lines below: Account / Allocation, Particulars and Amount. I’ll add one credit line on the payable account for the total, so the Purchase Journal balances. Then choose Open PJ.",
        choices: [],
      };
    case GuidedSteps.DisbursementVoucherConfirm:
      return {
        message: formatAssistantGuidedSummary({
          heading: "Here’s your Disbursement Voucher:",
          details: [
            ["Payee", flow.partyName],
            ["Payment Method", flow.paymentMethod],
            ...getProjectAndResponsibilityCenterDetails(flow),
          ],
          question: "Should I prepare the voucher form?",
        }),
        choices: getConfirmChoices(),
      };
  }
}

// Vendor and Project steps that the APV shares with the Purchase Order flow.
const SharedPartyProjectSteps = new Set<GuidedStep>([
  GuidedSteps.PurchaseOrderSupplier,
  GuidedSteps.PurchaseOrderSupplierCustom,
  GuidedSteps.Project,
  GuidedSteps.ProjectCustom,
]);

/** Step after the Project picker, which PR, PO and APV share. */
function getStepAfterProject(document: GuidedDocument): GuidedStep {
  if (document === GuidedDocuments.AccountsPayableVoucher) return GuidedSteps.ApvLines;
  return GuidedSteps.ResponsibilityCenter;
}

/** Step after the Responsibility Center picker: PR/PO confirm, or the DV lines form. */
function getConfirmStep(document: GuidedDocument): GuidedStep {
  if (document === GuidedDocuments.PurchaseJournal) return GuidedSteps.PjLines;
  if (document === GuidedDocuments.CashAdvance) return GuidedSteps.CashAdvanceConfirm;
  if (isDvLikeDocument(document)) return GuidedSteps.DvLines;
  return document === GuidedDocuments.PurchaseOrder ? GuidedSteps.PurchaseOrderConfirm : GuidedSteps.PurchaseRequestConfirm;
}

// Project and Responsibility Center steps that the DV shares with PR/PO.
const DvSharedSteps = new Set<GuidedStep>([GuidedSteps.Project, GuidedSteps.ProjectCustom, GuidedSteps.ResponsibilityCenter]);

/** Step after the Vendor picker: the PJ asks for the invoice; PO and APV go to Project. */
function getStepAfterVendor(document: GuidedDocument): GuidedStep {
  return document === GuidedDocuments.PurchaseJournal ? GuidedSteps.PjInvoice : GuidedSteps.Project;
}

/** Step after the DV/CV payee: a CV is always Cash, so it skips the Payment Method. */
function getStepAfterPayee(document: GuidedDocument): GuidedStep {
  if (document === GuidedDocuments.CashAdvance) return GuidedSteps.CaType;
  if (isCashReceiptDocument(document)) return GuidedSteps.ReceiptAmount;
  return document === GuidedDocuments.CashVoucher ? GuidedSteps.Project : GuidedSteps.DvPaymentMethod;
}

/** The DV, CV and RFP share the payee, project, Responsibility Center and detail-lines steps. */
function isDvLikeDocument(document: GuidedDocument | undefined) {
  return (
    document === GuidedDocuments.DisbursementVoucher ||
    document === GuidedDocuments.CashVoucher ||
    document === GuidedDocuments.RequestForPayment
  );
}

/** A DV pays by bank, check or debit memo; an RFP may name any active Payment Method, Cash included. */
function isGuidedPaymentType(document: GuidedDocument | undefined, paymentType: PaymentTypeRecord) {
  return document === GuidedDocuments.RequestForPayment
    ? paymentType.status === PaymentTypeStatuses.Active
    : isDisbursementVoucherPaymentType(paymentType);
}

function getGuidedDocumentShortLabel(document: GuidedDocument | undefined) {
  if (document === GuidedDocuments.CashVoucher) return "CV";
  if (document === GuidedDocuments.CashAdvance) return "CA";
  if (document === GuidedDocuments.CashAdvanceSettlement) return "CA Settlement";
  if (document === GuidedDocuments.PettyCashVoucher) return "PCV";
  if (document === GuidedDocuments.PettyCashReplenishment) return "PCR";
  if (document === GuidedDocuments.PettyCashFundStatus) return "Petty Cash Process";
  if (document === GuidedDocuments.RevolvingFund) return "RF";
  if (document === GuidedDocuments.RevolvingFundReplenishment) return "RFR";
  if (document === GuidedDocuments.RevolvingFundProcess) return "Revolving Fund Process";
  if (document === GuidedDocuments.RequestForPayment) return "RFP";
  if (document === GuidedDocuments.JournalVoucher) return "JV";
  const receipt = getCashReceiptAssistant(document);
  if (receipt) return receipt.code;
  if (document === GuidedDocuments.PurchaseJournal) return "PJ";
  if (document === GuidedDocuments.AccountsPayableVoucher) return "APV";
  return "DV";
}

function createPjPayableAccount(account: { id: string; accountNumber: string; accountName: string }): AiAssistantPurchaseJournalPayableAccount {
  return {
    // "fallback:" ids are placeholders for accounts without a saved id; the PJ resolves those by code.
    accountId: account.id && !account.id.startsWith("fallback:") ? account.id : undefined,
    accountCode: account.accountNumber,
    accountName: account.accountName,
  };
}

function getGuidedDocumentLabel(document: GuidedDocument) {
  if (document === GuidedDocuments.PurchaseJournal) return "Purchase Journal";
  if (document === GuidedDocuments.CashAdvance) return "Cash Advance";
  if (document === GuidedDocuments.CashAdvanceSettlement) return "Cash Advance Settlement";
  if (document === GuidedDocuments.PettyCashVoucher) return "Petty Cash Voucher";
  if (document === GuidedDocuments.PettyCashReplenishment) return "Petty Cash Replenishment";
  if (document === GuidedDocuments.PettyCashFundStatus) return "Petty Cash Process";
  if (document === GuidedDocuments.RevolvingFund) return "Revolving Fund";
  if (document === GuidedDocuments.RevolvingFundReplenishment) return "Revolving Fund Replenishment";
  if (document === GuidedDocuments.RevolvingFundProcess) return "Revolving Fund Process";
  if (document === GuidedDocuments.RequestForPayment) return "Request for Payment";
  if (document === GuidedDocuments.JournalVoucher) return "Journal Voucher";
  const receipt = getCashReceiptAssistant(document);
  if (receipt) return receipt.label;
  if (document === GuidedDocuments.CashVoucher) return "Cash Voucher";
  if (document === GuidedDocuments.AccountsPayableVoucher) return "Accounts Payable Voucher";
  if (document === GuidedDocuments.DisbursementVoucher) return "Disbursement Voucher";
  return document === GuidedDocuments.PurchaseRequest ? "Purchase Request" : "Purchase Order";
}

function getPreviousGuidedFlow(flow: GuidedFlow): GuidedFlow | null {
  switch (flow.step) {
    case GuidedSteps.PurchaseType:
      return flow.document === GuidedDocuments.PurchaseOrder && !flow.requestedItems?.length
        ? { ...flow, step: GuidedSteps.PoSourceChoice }
        : null;
    case GuidedSteps.PoSourceChoice:
    case GuidedSteps.ApvSourceChoice:
    case GuidedSteps.DvSourceChoice:
      return null;
    case GuidedSteps.ItemDescription:
      if (flow.items?.length && !flow.description) {
        const previousItem = flow.items[flow.items.length - 1];
        return {
          ...flow,
          items: flow.items.slice(0, -1),
          requestedItemIndex: flow.requestedItemIndex === undefined ? undefined : Math.max(0, flow.requestedItemIndex - 1),
          description: previousItem.description,
          itemId: previousItem.itemId,
          itemCode: previousItem.itemCode,
          barcode: previousItem.barcode,
          quantity: previousItem.quantity,
          uom: previousItem.uom,
          cost: previousItem.cost,
          step: GuidedSteps.ItemReview,
        };
      }
      return { ...flow, step: GuidedSteps.PurchaseType };
    case GuidedSteps.ItemDescriptionCustom:
      return { ...flow, step: GuidedSteps.ItemDescription };
    case GuidedSteps.Quantity:
      return {
        ...flow,
        description: undefined,
        itemId: undefined,
        itemCode: undefined,
        barcode: undefined,
        quantity: undefined,
        uom: undefined,
        cost: undefined,
        step: GuidedSteps.ItemDescription,
      };
    case GuidedSteps.Uom:
      return { ...flow, step: GuidedSteps.Quantity };
    case GuidedSteps.Cost:
      return { ...flow, step: GuidedSteps.Uom };
    case GuidedSteps.ItemReview:
      return { ...flow, step: GuidedSteps.Cost };
    case GuidedSteps.Supplier:
      return { ...flow, items: flow.items?.slice(0, -1), step: GuidedSteps.ItemReview };
    case GuidedSteps.SupplierCustom:
      return { ...flow, step: GuidedSteps.Supplier };
    case GuidedSteps.PurchaseOrderSupplierCustom:
      return { ...flow, step: GuidedSteps.PurchaseOrderSupplier };
    case GuidedSteps.PurchaseOrderSupplier:
      if (flow.document === GuidedDocuments.PurchaseJournal) return null;
      return flow.document === GuidedDocuments.AccountsPayableVoucher
        ? { ...flow, step: GuidedSteps.ApvSourceChoice }
        : { ...flow, items: flow.items?.slice(0, -1), step: GuidedSteps.ItemReview };
    case GuidedSteps.Project:
      if (flow.document === GuidedDocuments.CashAdvance) return { ...flow, step: GuidedSteps.CaPurpose };
      if (flow.document === GuidedDocuments.DisbursementVoucher || flow.document === GuidedDocuments.RequestForPayment) {
        return { ...flow, step: GuidedSteps.DvPaymentMethod };
      }
      if (flow.document === GuidedDocuments.CashVoucher) return { ...flow, step: GuidedSteps.DvPayee };
      return {
        ...flow,
        step:
          flow.document === GuidedDocuments.PurchaseOrder || flow.document === GuidedDocuments.AccountsPayableVoucher
            ? GuidedSteps.PurchaseOrderSupplier
            : GuidedSteps.Supplier,
      };
    case GuidedSteps.ProjectCustom:
      return { ...flow, step: GuidedSteps.Project };
    case GuidedSteps.ResponsibilityCenter:
      return { ...flow, step: flow.document === GuidedDocuments.PurchaseJournal ? GuidedSteps.PjInvoice : GuidedSteps.Project };
    case GuidedSteps.PjInvoice:
      return { ...flow, step: GuidedSteps.PurchaseOrderSupplier };
    case GuidedSteps.PjLines:
      return { ...flow, step: GuidedSteps.ResponsibilityCenter };
    case GuidedSteps.PurchaseRequestConfirm:
      return { ...flow, step: GuidedSteps.ResponsibilityCenter };
    case GuidedSteps.PurchaseOrderConfirm:
      return { ...flow, step: GuidedSteps.ResponsibilityCenter };
    case GuidedSteps.SelectPurchaseOrder:
      return { ...flow, step: GuidedSteps.ApvSourceChoice };
    case GuidedSteps.ApvLines:
      return { ...flow, step: GuidedSteps.Project };
    case GuidedSteps.SelectPurchaseRequest:
      return { ...flow, step: GuidedSteps.PoSourceChoice };
    case GuidedSteps.SelectApv:
      return { ...flow, step: GuidedSteps.DvSourceChoice };
    case GuidedSteps.DvPayee:
      if (isCashReceiptDocument(flow.document)) {
        return { document: flow.document, step: flow.receiptRecordId ? GuidedSteps.SelectReceiptDraft : GuidedSteps.CrSourceChoice };
      }
      return flow.document === GuidedDocuments.CashAdvance || flow.document === GuidedDocuments.RequestForPayment
        ? null
        : { ...flow, step: GuidedSteps.DvSourceChoice };
    case GuidedSteps.SelectRequestForPayment:
      return { ...flow, step: GuidedSteps.DvSourceChoice };
    case GuidedSteps.SelectCashAdvance:
      return { ...flow, step: GuidedSteps.DvSourceChoice };
    case GuidedSteps.JvSourceChoice:
    case GuidedSteps.CrSourceChoice:
    case GuidedSteps.SelectCaToSettle:
      return null;
    case GuidedSteps.CaSettlementAction:
      return { document: flow.document, step: GuidedSteps.SelectCaToSettle };
    case GuidedSteps.SelectJvSettlement:
      return { ...flow, step: isCashReceiptDocument(flow.document) ? GuidedSteps.CrSourceChoice : GuidedSteps.DvSourceChoice };
    case GuidedSteps.SelectReceiptDraft:
      return { document: flow.document, step: GuidedSteps.CrSourceChoice };
    case GuidedSteps.ReceiptAmount:
      return { ...flow, step: GuidedSteps.DvPayee };
    case GuidedSteps.ReceiptPurpose:
      return { ...flow, step: GuidedSteps.ReceiptAmount };
    case GuidedSteps.ReceiptConfirm:
      return { ...flow, step: GuidedSteps.ReceiptPurpose };
    case GuidedSteps.SelectJvSourceVoucher:
      return { ...flow, step: GuidedSteps.JvSourceChoice };
    case GuidedSteps.CaType:
      return { ...flow, step: GuidedSteps.DvPayee };
    case GuidedSteps.CaAmount:
      return { ...flow, step: GuidedSteps.CaType };
    case GuidedSteps.SelectPcFund:
    case GuidedSteps.SelectPcvForPcr:
      return null;
    case GuidedSteps.PcvAmount:
    case GuidedSteps.PcFundAction:
      return { document: flow.document, step: GuidedSteps.SelectPcFund };
    case GuidedSteps.PcvPurpose:
      return { ...flow, step: GuidedSteps.PcvAmount };
    case GuidedSteps.PettyCashVoucherConfirm:
      return { ...flow, step: GuidedSteps.PcvPurpose };
    case GuidedSteps.CaPurpose:
      return { ...flow, step: GuidedSteps.CaAmount };
    case GuidedSteps.CashAdvanceConfirm:
      return { ...flow, step: GuidedSteps.ResponsibilityCenter };
    case GuidedSteps.DvPaymentMethod:
      return { ...flow, step: GuidedSteps.DvPayee };
    case GuidedSteps.DisbursementVoucherConfirm:
      return { ...flow, step: GuidedSteps.ResponsibilityCenter };
    case GuidedSteps.DvLines:
      return { ...flow, step: GuidedSteps.ResponsibilityCenter };
  }
}

function getConfirmChoices(): AiAssistantSuggestedChoice[] {
  return [
    { label: "Prepare draft", value: "__prepare__" },
    { label: "Start over", value: "__restart__" },
    { label: "Cancel", value: "__cancel__" },
  ];
}

function toChoices(values: readonly string[]): AiAssistantSuggestedChoice[] {
  return values.map((value) => ({ label: value, value }));
}

function createPurchaseRequestItemChoice(item: ItemRecord): AiAssistantSuggestedChoice {
  const description = item.name.trim();
  const itemCode = item.code.trim();

  return {
    label: itemCode ? `${description} · ${itemCode}` : description,
    value: description,
    item: {
      itemId: item.id,
      itemCode,
      barcode: item.barcode,
      description,
      uom: item.uom,
      cost: item.costPrice,
    },
  };
}

function createVendorChoice(party: PartyLookupOption): AiAssistantSuggestedChoice {
  return {
    label: `${party.partyName} · ${party.partyCode}`,
    value: party.partyCode,
    party: createGuidedParty(party),
  };
}

function parsePurchaseIntent(message: string): { document: GuidedDocument; items: RequestedItem[] } | null {
  const normalized = message.toLocaleLowerCase();
  const hasCreateIntent = /\b(create|prepare|make|draft|request|need|want)\b/.test(normalized);
  if (!hasCreateIntent) return null;

  const document = /\b(purchase\s+order|po)\b/.test(normalized)
    ? GuidedDocuments.PurchaseOrder
    : /\b(purchase\s+request|purchase\s+requisition|pr)\b/.test(normalized)
      ? GuidedDocuments.PurchaseRequest
      : null;
  if (!document) return null;

  return { document, items: parseRequestedItems(message) };
}

/**
 * Free-text petty cash / revolving fund requests that need the guided fund flow: a new voucher, or the fund's status.
 * Replenishments stay on the backend draft, which copies the named voucher.
 */
function parseFundIntent(
  message: string,
): { document: GuidedDocument; amount?: number; purpose?: string; fundSearch?: string } | null {
  const normalized = message.toLocaleLowerCase();
  const fundSearch = message.match(/\b((?:PCF|RFF)\d{3,})\b/i)?.[1]?.toUpperCase();
  const isRevolving = /\brevolving\s+fund\b/.test(normalized) || Boolean(fundSearch?.startsWith("RFF"));
  if (!isRevolving && !fundSearch && !/\b(petty\s+cash|pcv|pcf)\b/.test(normalized)) return null;
  if (/\breplenish/.test(normalized)) return null;
  const isVoucher = /\b(create|prepare|make|draft|record|new|add)\b/.test(normalized) && (isRevolving || /\b(petty\s+cash\s+voucher|pcv)\b/.test(normalized));
  if (isVoucher) {
    const amountText = message.match(/(?:₱|\bphp\s*|\bof\s+|\bamount\s*(?:of|:)?\s*)(\d[\d,]*(?:\.\d{1,2})?)/i)?.[1];
    const amount = amountText ? parseAssistantAmount(amountText) ?? undefined : undefined;
    const purpose = message.match(/\b(?:for|purpose:?)\s+(.+?)(?=\s+\b(?:from|using|fund)\b|$)/i)?.[1]?.trim();
    return {
      document: isRevolving ? GuidedDocuments.RevolvingFund : GuidedDocuments.PettyCashVoucher,
      amount,
      purpose: purpose?.slice(0, 500),
      fundSearch,
    };
  }
  // About the fund itself, not one voucher ("status of PCV000001" stays with the backend).
  const isAboutFund = /\b(fund|pcf)\b/.test(normalized) || !/\b(voucher|pcv)\b/.test(normalized);
  if (isAboutFund && /\b(balance|left|remaining|status|available|how\s+much)\b/.test(normalized)) {
    return { document: isRevolving ? GuidedDocuments.RevolvingFundProcess : GuidedDocuments.PettyCashFundStatus, fundSearch };
  }
  return null;
}

function parseRequestedItems(message: string): RequestedItem[] {
  const quantityTail = String.raw`(?=\s*,?\s*(?:with\s+(?:this\s+)?(?:qty|quantity)|(?:qty|quantity)\s+of\s+each|[.!?]?\s*$))`;
  const clause =
    message.match(
      new RegExp(String.raw`(?:that\s+)?(?:have|has|include|includes|including|contain|contains|containing)\s+(.+?)${quantityTail}`, "i"),
    )?.[1] ??
    message.match(new RegExp(String.raw`\b(?:with|for|including)\s+(.+?)${quantityTail}`, "i"))?.[1] ??
    message.match(/\b(?:purchase\s+request|purchase\s+order|purchase\s+requisition|pr|po)\s*:\s*(.+)$/i)?.[1] ??
    (message.includes(",") && !/\b(?:purchase\s+request|purchase\s+order|purchase\s+requisition|pr|po)\b/i.test(message)
      ? message.replace(/^\s*(?:i\s+)?(?:need|want|add|include)\s+/i, "")
      : undefined);
  if (!clause) return [];

  return clause
    .replace(/[.!?]+\s*$/, "")
    .replace(/\s+(?:and|&)\s+/gi, ",")
    .split(/[,;]+/)
    .map((part) => parseRequestedItem(part))
    .filter((item): item is RequestedItem => Boolean(item))
    .slice(0, 50);
}

function parseRequestedItem(part: string): RequestedItem | null {
  let name = part.trim().replace(/^(?:a|an|the)\s+/i, "");
  if (!name) return null;

  let quantity: number | undefined;
  const prefixQuantity = name.match(/^(\d+(?:\.\d+)?)\s*(?:x\s+)?(.+)$/i);
  const suffixQuantity = name.match(/^(.+?)\s*(?:x|×)\s*(\d+(?:\.\d+)?)$/i);
  const writtenQuantity = name.match(/^(.+?)\s+(?:qty|quantity)\s*(?:of|:)?\s*(\d+(?:\.\d+)?)$/i);
  if (prefixQuantity) {
    quantity = Number(prefixQuantity[1]);
    name = prefixQuantity[2].trim();
    if (/^(inches?|inch|in|cm|mm|meters?|feet|ft|gb|tb|ml|mg|kg|lb|lbs|oz|w|v|hz)\b/i.test(name)) {
      quantity = undefined;
      name = part.trim();
    }
  } else if (suffixQuantity) {
    name = suffixQuantity[1].trim();
    quantity = Number(suffixQuantity[2]);
  } else if (writtenQuantity) {
    name = writtenQuantity[1].trim();
    quantity = Number(writtenQuantity[2]);
  }

  name = name.replace(/\s+each$/i, "").trim();
  return name ? { name, quantity: quantity && Number.isFinite(quantity) && quantity > 0 ? quantity : undefined } : null;
}

function getCurrentRequestedItem(flow: GuidedFlow) {
  return flow.requestedItemIndex === undefined ? undefined : flow.requestedItems?.[flow.requestedItemIndex];
}

function getFlowForPurchaseType(flow: GuidedFlow, purchaseType: string): GuidedFlow {
  const nextFlow: GuidedFlow = { ...flow, purchaseType, step: GuidedSteps.ItemDescription };
  const requestedItem = getCurrentRequestedItem(nextFlow);
  if (purchaseType !== "Services" || !requestedItem) return nextFlow;

  return {
    ...nextFlow,
    description: requestedItem.name,
    quantity: requestedItem.quantity,
    step: requestedItem.quantity ? GuidedSteps.Uom : GuidedSteps.Quantity,
  };
}

function getNextRequestedItem(flow: GuidedFlow) {
  if (flow.requestedItemIndex === undefined) return undefined;
  return flow.requestedItems?.[flow.requestedItemIndex + 1];
}

function createPartyChoice(party: PartyLookupOption): AiAssistantSuggestedChoice {
  return {
    label: `${party.partyName} · ${party.partyCode}${party.defaultPaymentTypeName ? ` · Default: ${party.defaultPaymentTypeName}` : ""}`,
    value: party.partyCode,
    party: createGuidedParty(party),
  };
}

function createGuidedParty(party: PartyLookupOption): GuidedParty {
  return {
    id: party.partyId,
    code: party.partyCode,
    name: party.partyName,
    defaultPaymentTypeId: party.defaultPaymentTypeId,
    defaultPaymentTypeName: party.defaultPaymentTypeName,
  };
}

function createPaymentMethodChoice(paymentType: PaymentTypeRecord, isDefault: boolean): AiAssistantSuggestedChoice {
  return {
    label: isDefault ? `Suggested · ${paymentType.paymentType}` : paymentType.paymentType,
    value: paymentType.paymentType,
  };
}

function isDisbursementVoucherPaymentType(paymentType: PaymentTypeRecord) {
  return (
    paymentType.status === PaymentTypeStatuses.Active &&
    (paymentType.type === "Bank Transfer" || paymentType.type === "Check" || paymentType.type === "Debit Memo")
  );
}

function isDefaultPaymentType(paymentType: PaymentTypeRecord, defaultTypeId?: string, defaultTypeName?: string) {
  return paymentType.id.toLocaleLowerCase() === defaultTypeId || paymentType.paymentType.toLocaleLowerCase() === defaultTypeName;
}

function createResponsibilityCenterChoice(center: ResponsibilityCenter): AiAssistantSuggestedChoice {
  return { label: `${center.name} · ${center.code}`, value: center.code };
}

function getProjectAndResponsibilityCenterDetails(flow: GuidedFlow): Array<readonly [string, string | undefined]> {
  return [
    ["Project", flow.projectName ? formatProjectName(flow.projectName, flow.projectCode) : undefined],
    [
      "Responsibility Center",
      flow.responsibilityCenterName
        ? flow.responsibilityCenterCode
          ? `${flow.responsibilityCenterName} (${flow.responsibilityCenterCode})`
          : flow.responsibilityCenterName
        : undefined,
    ],
  ];
}

function createProjectChoice(project: ProjectMaintenanceLookupOption): AiAssistantSuggestedChoice {
  return {
    label: project.projectCode ? `${project.projectName} · ${project.projectCode}` : project.projectName,
    value: project.projectCode || project.projectName,
    project: {
      id: project.id,
      code: project.projectCode,
      name: project.projectName,
    },
  };
}

function createPurchaseOrderSourceChoice(order: PurchaseOrderRecord): AiAssistantSuggestedChoice {
  return {
    label: `${order.transNo} · ${order.vceName}`,
    value: order.transNo,
    record: {
      id: order.id,
      transactionNo: order.transNo,
      kind: GuidedDocuments.PurchaseOrder,
    },
  };
}

function createPurchaseRequestSourceChoice(request: PurchaseRequestRecord): AiAssistantSuggestedChoice {
  return {
    label: `${request.transNo} · ${request.vceName}`,
    value: request.transNo,
    record: { id: request.id, transactionNo: request.transNo, kind: GuidedDocuments.PurchaseRequest },
  };
}

type GuidedJvSourceVoucher = { kind: "CV" | "DV"; id: string; voucherNo: string; partyName: string; currency: string; amount: number };

/** Copy From candidates are per Cash Advance detail; the chat lists one choice per CA, like the form. */
function groupCashAdvanceCandidates(candidates: CashAdvanceCopyFromCandidate[]) {
  const groups = new Map<string, { transactionNo: string; partyName: string; currency: string; availableAmount: number }>();
  for (const candidate of candidates) {
    const group = groups.get(candidate.transactionNo);
    const availableAmount = Number(candidate.availableAmount) || 0;
    if (group) group.availableAmount += availableAmount;
    else groups.set(candidate.transactionNo, { transactionNo: candidate.transactionNo, partyName: candidate.partyName, currency: candidate.currency || "PHP", availableAmount });
  }
  return [...groups.values()];
}

function formatSourceAmount(amount: number) {
  return amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function createCashAdvanceSourceChoice(advance: ReturnType<typeof groupCashAdvanceCandidates>[number]): AiAssistantSuggestedChoice {
  return {
    label: `${advance.transactionNo} · ${advance.partyName} · ${advance.currency} ${formatSourceAmount(advance.availableAmount)}`,
    value: advance.transactionNo,
    record: { id: advance.transactionNo, transactionNo: advance.transactionNo, kind: GuidedDocuments.CashAdvance },
  };
}

function createCashAdvanceSettlementChoice(record: CashAdvanceRecord): AiAssistantSuggestedChoice {
  const status = record.settlementStatus || record.liquidationProgress || record.displayStatus || "";
  return {
    label: [record.transNo, record.partyName, status].filter(Boolean).join(" · "),
    value: record.transNo,
    record: { id: record.id, transactionNo: record.transNo, kind: GuidedDocuments.CashAdvance },
  };
}

const RecheckFundValue = "__recheck_fund__";
/** From a PCV/RF fund picker with no usable fund: start the fund process, where funds are set up and funded. */
const OpenFundProcessValue = "__open_fund_process__";

/** Choices left after a fund step opens a page: read the same fund again, or pick another. */
function getRecheckFundChoices(flow: GuidedFlow): AiAssistantSuggestedChoice[] {
  return [
    ...(flow.fund ? [{ label: `Check ${flow.fund.fundName} again`, value: RecheckFundValue }] : []),
    { label: "Choose another fund", value: "__choose_other_fund__" },
  ];
}

function createFundChoice(fund: FundReference): AiAssistantSuggestedChoice {
  return {
    label: [fund.fundCode, fund.fundName, fund.custodian.name, fund.status === "ACTIVE" ? "" : fund.status.replace(/_/g, " ")].filter(Boolean).join(" · "),
    value: fund.fundCode,
    record: { id: fund.id, transactionNo: fund.fundCode, kind: "fund" },
  };
}

/** The PCV/RF Copy From candidate fields the chat shows. */
type FundVoucherCandidate = { id: string; transactionNo: string; partyName: string; currency: string; availableAmount: number };

function createFundVoucherSourceChoice(
  candidate: FundVoucherCandidate,
  kind: typeof GuidedDocuments.PettyCashVoucher | typeof GuidedDocuments.RevolvingFund,
): AiAssistantSuggestedChoice {
  return {
    label: `${candidate.transactionNo} · ${candidate.partyName} · ${candidate.currency || "PHP"} ${formatSourceAmount(candidate.availableAmount)}`,
    value: candidate.transactionNo,
    record: { id: candidate.id, transactionNo: candidate.transactionNo, kind },
  };
}

function isFundProcessDocument(document: GuidedDocument) {
  return (
    document === GuidedDocuments.PettyCashVoucher ||
    document === GuidedDocuments.PettyCashReplenishment ||
    document === GuidedDocuments.PettyCashFundStatus ||
    document === GuidedDocuments.RevolvingFund ||
    document === GuidedDocuments.RevolvingFundReplenishment ||
    document === GuidedDocuments.RevolvingFundProcess
  );
}

/** PCV or RF: the flows that prepare a voucher paid from a fund. */
function isFundVoucherDocument(document: GuidedDocument) {
  return document === GuidedDocuments.PettyCashVoucher || document === GuidedDocuments.RevolvingFund;
}

function getFundProcess(document: GuidedDocument | undefined): FundProcessConfig {
  return document === GuidedDocuments.RevolvingFund ||
    document === GuidedDocuments.RevolvingFundReplenishment ||
    document === GuidedDocuments.RevolvingFundProcess
    ? RevolvingFundProcess
    : PettyCashFundProcess;
}

function getFundProcessDocument(process: FundProcessConfig): GuidedDocument {
  return process === RevolvingFundProcess ? GuidedDocuments.RevolvingFundProcess : GuidedDocuments.PettyCashFundStatus;
}

function getFundVoucherDocument(process: FundProcessConfig) {
  return process === RevolvingFundProcess ? GuidedDocuments.RevolvingFund : GuidedDocuments.PettyCashVoucher;
}

/** Same permission shapes as the Cash Advance Type access check: "PCV:create" or { code, action }. */
function hasAssistantModulePermission(permissions: unknown[] | undefined, moduleCode: string, action: string) {
  return (permissions ?? []).some((permission) => {
    if (typeof permission === "string") return permission === `${moduleCode}:${action}`;
    if (!permission || typeof permission !== "object") return false;
    const record = permission as { action?: unknown; code?: unknown; permissionCode?: unknown };
    return (record.code ?? record.permissionCode) === moduleCode && record.action === action;
  });
}

function createRequestForPaymentSourceChoice(candidate: RequestForPaymentVoucherCandidate): AiAssistantSuggestedChoice {
  return {
    label: `${candidate.transactionNo} · ${candidate.partyName} · ${candidate.currency || "PHP"} ${formatSourceAmount(Number(candidate.availableAmount) || 0)}`,
    value: candidate.transactionNo,
    record: { id: candidate.id, transactionNo: candidate.transactionNo, kind: GuidedDocuments.RequestForPayment },
  };
}

const CashReceiptAssistants: readonly CashReceiptAssistantConfig[] = [
  AcknowledgementReceiptAssistant,
  CollectionReceiptAssistant,
  OfficialReceiptAssistant,
  ProvisionalReceiptAssistant,
];

/** The receipt module behind a guided document, or undefined for any other document. */
function getCashReceiptAssistant(document: string | undefined): CashReceiptAssistantConfig | undefined {
  return CashReceiptAssistants.find((receipt) => receipt.document === document);
}

function isCashReceiptDocument(document: string | undefined) {
  return Boolean(getCashReceiptAssistant(document));
}

function createReceiptDraftChoice(record: ProvisionalReceiptRecord): AiAssistantSuggestedChoice {
  const number = record.transactionNo || record.receiptNo;
  return {
    label: `${number} · ${record.customerName || "No customer"} · ${record.formValues?.currency || "PHP"} ${formatSourceAmount(record.amount)}`,
    value: number,
    record: { id: record.id, transactionNo: number, kind: "provisional_receipt" },
  };
}

function createJvSettlementChoice(candidate: CashAdvanceSettlementCandidate): AiAssistantSuggestedChoice {
  const jv = candidate.journalVoucherNo ? `JV ${candidate.journalVoucherNo} · ` : "";
  const blocked = candidate.blockedReason ? " · can’t copy yet" : "";
  return {
    label: `${jv}${candidate.transactionNo} · ${candidate.partyName} · ${candidate.currency || "PHP"} ${formatSourceAmount(candidate.availableAmount)}${blocked}`,
    value: candidate.journalVoucherNo || candidate.transactionNo,
    record: { id: candidate.id, transactionNo: candidate.transactionNo, kind: GuidedDocuments.JournalVoucher },
  };
}

function createJvSourceVoucherChoice(release: GuidedJvSourceVoucher): AiAssistantSuggestedChoice {
  return {
    label: `${release.kind} ${release.voucherNo} · ${release.partyName} · ${release.currency} ${formatSourceAmount(release.amount)}`,
    value: release.voucherNo,
    record: {
      id: release.id,
      transactionNo: release.voucherNo,
      kind: release.kind === "CV" ? GuidedDocuments.CashVoucher : GuidedDocuments.DisbursementVoucher,
    },
  };
}

/** Reads a typed amount such as "2500", "2,500.50" or "₱2,500"; null unless it is greater than zero. */
function parseAssistantAmount(text: string) {
  const cleaned = text.trim().replace(/^(₱|php|p)\s*/i, "").replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const amount = Number(cleaned);
  return Number.isFinite(amount) && amount > 0 ? Math.round(amount * 100) / 100 : null;
}

function createApvSourceChoice(candidate: AccountsPayableVoucherCopyFromCandidate): AiAssistantSuggestedChoice {
  const availableAmount = Number(candidate.availableAmount) || 0;
  const formattedAmount = availableAmount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return {
    label: `${candidate.transactionNo} · ${candidate.partyName} · ${candidate.currency} ${formattedAmount}`,
    value: candidate.transactionNo,
    record: {
      id: candidate.id,
      transactionNo: candidate.transactionNo,
      kind: GuidedDocuments.AccountsPayableVoucher,
    },
  };
}

function createGuidedPurchaseRequestItem(flow: GuidedFlow): AiAssistantPurchaseRequestItemPrefill {
  return {
    itemId: flow.itemId,
    itemCode: flow.itemCode,
    barcode: flow.barcode,
    description: flow.description,
    quantity: flow.quantity,
    uom: flow.uom,
    cost: flow.cost,
  };
}

function formatProjectName(projectName: string, projectCode?: string) {
  return projectCode ? `${projectName} (${projectCode})` : projectName;
}

function getMaxScrollTop(element: HTMLDivElement) {
  return Math.max(0, element.scrollHeight - element.clientHeight);
}

function isScrolledNearBottom(element: HTMLDivElement) {
  return getMaxScrollTop(element) - element.scrollTop <= AiAssistantChatScrollBottomThresholdPx;
}
