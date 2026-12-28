"use client";
import { useRouter } from "next/navigation";
import { getCashAdvanceSettlementActionState } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceSettlementActionData";
import {
  JournalVoucherTotalsPreferencesStorageKey,
  JournalVoucherTotalsRowOptions,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { FundSettlementCopySource } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundDocumentCopyFromData";
import { PcfRfCountSheetHref } from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { buildJournalVoucherApprovalTimeline, buildJournalVoucherAuditTimeline, createJournalVoucherPaymentReferenceRows, getJournalVoucherDetailTotals, getJournalVoucherLiquidationPreview } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { createJournalVoucherLiquidationSummary } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherLiquidationSummaryData";
import { JournalVoucherLiquidationSummarySection } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/action/JournalVoucherLiquidationSummarySection";
import { useJournalVoucherSupportQueries } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherSupportQueries";
import { recordJournalVoucherView } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";

import { Suspense, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

import { fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceSettlementApi";
import { JournalVoucherProcessTracker } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/action/JournalVoucherProcessTracker";
import type { CashAdvanceSettlementOption } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceProcessTracker";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { MultiCurrencyCatalog } from "@gr8books/frontend/products/books/data/system-administration/multi-currency-setup/MultiCurrencySetupData";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useJournalVoucherLookups } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucher";
import { useJournalVoucherFormPage } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import { GetApprovalTransactionHistory } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenter";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/disbursement-types/useDisbursementType";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import {
  applyJournalVoucherLinePartyTaxDefaults,
  JournalVoucherAccountingEntryTable,
} from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/entries/JournalVoucherAccountingEntryTable";
import { JournalVoucherDetailEntryTable } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/entries/JournalVoucherDetailEntryTable";
import { JournalVoucherActionHeader } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/action/JournalVoucherActionHeader";
import { JournalVoucherNotFound } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/action/JournalVoucherNotFound";
import { openJournalVoucherPdf } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/reports/JournalVoucherPdf";
import { JournalVoucherReportPreview } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/reports/JournalVoucherReportPreview";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { useModuleFieldVisibility } from "@gr8books/frontend/shared/hooks/field-management/useCurrentModuleFieldManagement";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceDrawer";
import { useProjectMaintenanceLookup, useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceLookupData";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterDrawer";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeDrawer";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import {
  TransactionAttachmentMaxFileSizeBytes,
  TransactionAttachmentMaxTotalSizeBytes,
} from "@gr8books/frontend/products/books/constants/transaction-setup/TransactionAttachmentConstants";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import {
  useCashAdvanceWorkflowSource,
  useJournalVoucherCashAdvanceRecord,
  useJournalVoucherLinkedReferences,
} from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherWorkflowSources";

import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

import type {
  JournalVoucherLinkedReferenceOptions,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";

import {
  CashVoucherAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";

import {
  DisbursementVoucherAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";

import { CashAdvanceRefundDocumentOptions } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/official-receipt/OfficialReceiptConstants";


import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function JournalVoucherActionPage() {
  return <Suspense fallback={null}><JournalVoucherActionInner /></Suspense>;
}

function JournalVoucherActionInner() {
  const page = useJournalVoucherFormPage();
  const router = useRouter();
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { paymentSource } = page;
  const cashAdvanceSource = useCashAdvanceWorkflowSource(paymentSource.data?.referenceNo ?? "", "", page.existingRecord ? { type: "JV", id: page.existingRecord.id } : paymentSource.data ? { type: paymentSource.data.kind, id: paymentSource.data.id } : undefined);
  const cashAdvanceId = cashAdvanceSource.data?.id;
  const countSheetNo = page.values.pcfRfCountSheetId ? page.values.sourceDetails.find((detail) => detail.referenceNo)?.referenceNo ?? "" : "";
  // A count sheet settlement links by pcfRfCountSheetId; its sheet number is the copied lines' reference.
  const referenceRows = [
    ...createJournalVoucherPaymentReferenceRows(page.values.sourceDetails, paymentSource.data),
    ...(countSheetNo ? [{ moduleRefNo: countSheetNo, sourceModule: FundSettlementCopySource, href: `${PcfRfCountSheetHref}/view/${page.values.pcfRfCountSheetId}` }] : []),
  ];
  const cashAdvanceSettlement = useQuery({
    queryKey: CashAdvanceQueryKeys.settlement(cashAdvanceId ?? ""),
    queryFn: cashAdvanceId ? () => fetchCashAdvanceSettlement(cashAdvanceId) : skipToken,
    enabled: Boolean(cashAdvanceId),
    refetchOnMount: "always",
  });
  const partyStore = usePartiesStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const disbursementTypeStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const journalVoucherLookups = useJournalVoucherLookups();
  const showRemarks = useModuleFieldVisibility(["Remarks"]);
  const [partyAddTarget, setPartyAddTarget] = useState<{ kind: "detail" | "line"; id: string } | null>(null);
  const [responsibilityCenterAddTarget, setResponsibilityCenterAddTarget] = useState<{ kind: "detail" | "line"; id: string } | null>(null);
  const [disbursementTypeAddTarget, setDisbursementTypeAddTarget] = useState<string | null>(null);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const projectStore = useProjectMaintenanceStore();
  const projectQuery = useProjectMaintenanceLookup();
  const projectOptions = useMemo(
    () => createProjectNameLookupOptions({
      currentProjectCode: page.values.projectCode ?? "",
      currentProjectName: page.values.projectName ?? "",
      options: projectQuery.data ?? [],
    }),
    [page.values.projectCode, page.values.projectName, projectQuery.data],
  );
  const [currencyRateInput, setCurrencyRateInput] = useState(() => formatExchangeRateDisplay(page.values.currencyRate));
  const isCurrencyRateFocusedRef = useRef(false);
  const currencyOptions = useMemo(() => createJournalVoucherCurrencyDropdownOptions(), []);
  const taxCodes = useMemo(() => journalVoucherLookups.data?.taxCodes ?? [], [journalVoucherLookups.data?.taxCodes]);
  const detailPartyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const names = new Map<string, AppAdvancedDropdownOption>();
    for (const party of journalVoucherLookups.data?.parties ?? []) {
      if (party.name) names.set(party.name.toLowerCase(), { name: party.name, label: party.partyCodeNo, value: party.name });
    }
    for (const party of partyStore.records) {
      const name = getPartyDisplayName(party);
      if (name) names.set(name.toLowerCase(), { name, label: party.partyCodeNo, value: name });
    }
    for (const detail of page.values.sourceDetails) {
      if (detail.partyName && !names.has(detail.partyName.toLowerCase())) names.set(detail.partyName.toLowerCase(), { name: detail.partyName, value: detail.partyName });
    }
    return Array.from(names.values());
  }, [journalVoucherLookups.data?.parties, partyStore.records, page.values.sourceDetails]);
  const detailResponsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const names = new Map<string, AppAdvancedDropdownOption>();
    for (const center of responsibilityCenterStore.centers) {
      if (center.status === "Active") names.set(center.name.toLowerCase(), { name: center.name, label: center.code, value: center.name });
    }
    for (const detail of page.values.sourceDetails) {
      if (detail.responsibilityCenter && !names.has(detail.responsibilityCenter.toLowerCase())) names.set(detail.responsibilityCenter.toLowerCase(), { name: detail.responsibilityCenter, value: detail.responsibilityCenter });
    }
    return Array.from(names.values());
  }, [responsibilityCenterStore.centers, page.values.sourceDetails]);
  const { approvalTransactionsQuery, auditTrailQuery } = useJournalVoucherSupportQueries({
    activeCompanyId,
    activeBranchId,
    voucherId: page.existingRecord?.id,
    enabled: page.mode !== "add",
  });
  const approvalHistoryQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionHistory("JV", page.existingRecord?.id),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: "JV", referenceId: String(page.existingRecord?.id) }),
    enabled: Boolean(page.existingRecord?.id),
  });
  const approvalTransaction = approvalTransactionsQuery.data?.find((item) =>
    item.moduleScope === "JV" && (item.referenceId === page.existingRecord?.id || item.referenceNo === page.values.transactionNo),
  );
  const currentApprover = approvalTransaction?.approvers.find((approver) => approver.userId === approvalTransaction.currentApproverId);
  const auditTrailHref = `${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Journal Voucher")}&dateRange=all`;
  const auditTrail = useMemo(() => buildJournalVoucherAuditTimeline({
    events: auditTrailQuery.data?.events ?? [],
    isLoading: auditTrailQuery.isLoading,
    isError: auditTrailQuery.isError,
    hasRecord: Boolean(page.existingRecord?.id),
  }), [auditTrailQuery.data, auditTrailQuery.isError, auditTrailQuery.isLoading, page.existingRecord?.id]);
  const recordedViewRef = useRef<string | null>(null);
  useEffect(() => {
    const voucherId = page.existingRecord?.id;
    if (!voucherId || page.mode === "add" || activeCompanyId === null) return;
    const viewKey = `${activeCompanyId}:${voucherId}:${page.mode}`;
    if (recordedViewRef.current === viewKey) return;
    recordedViewRef.current = viewKey;
    void recordJournalVoucherView(voucherId, page.mode === "edit" ? "edit" : "view")
      .then(() => queryClient.invalidateQueries({ queryKey: JournalVoucherQueryKeys.auditTrail(activeCompanyId, activeBranchId, voucherId) }))
      .catch(() => { recordedViewRef.current = null; });
  }, [activeCompanyId, activeBranchId, page.existingRecord?.id, page.mode, queryClient]);
  const status = page.existingRecord ? page.values.status : "Open";
  const approvalHistory = buildJournalVoucherApprovalTimeline({
    record: page.existingRecord,
    transaction: approvalTransaction,
    events: approvalHistoryQuery.data,
    isLoading: approvalHistoryQuery.isLoading,
    isError: approvalHistoryQuery.isError,
  });
  const refundSummary = cashAdvanceSettlement.data;
  const isPostedLiquidation = page.isReadonly && page.values.status === "Posted";
  const liquidationPreview = getJournalVoucherLiquidationPreview(page.values.sourceDetails, taxCodes);
  const showLiquidationPreview = !isPostedLiquidation && page.values.status !== "Cancelled" && page.values.status !== "Disapproved" && page.isCashAdvanceExpenseFlow;
  const previewRefund = showLiquidationPreview && liquidationPreview.refund > 0;
  const previewReimbursement = showLiquidationPreview && liquidationPreview.reimbursement > 0;
  const isCashAdvanceProcess = page.isCashAdvanceExpenseFlow || page.isCashAdvanceLiquidation || Boolean(cashAdvanceId);
  // A posted liquidation offers its settlement documents from the tracker; notes show in the liquidation summary.
  const postedSettlement = isCashAdvanceProcess && isPostedLiquidation && cashAdvanceId ? getCashAdvanceSettlementActionState(refundSummary) : null;
  const cashAdvanceRecord = useJournalVoucherCashAdvanceRecord(isCashAdvanceProcess ? cashAdvanceId : undefined);
  // A new liquidation JV starts with the Cash Advance's project; the user can still change it.
  const prefilledProjectFromCaRef = useRef(false);
  useEffect(() => {
    const advance = cashAdvanceRecord.data;
    if (page.mode !== "add" || page.isReadonly || prefilledProjectFromCaRef.current || !advance?.projectName) return;
    prefilledProjectFromCaRef.current = true;
    if (!page.values.projectName) page.updateProject(advance.projectCode ?? "", advance.projectName);
  }, [cashAdvanceRecord.data, page]);
  const currentLiquidation = getJournalVoucherDetailTotals(page.values.sourceDetails.filter((detail) => detail.source === "JV"), taxCodes).netDisbursement;
  // Same copied-release comparison as the Continue buttons, so the tracker never contradicts them.
  const previewOutcome = liquidationPreview.reimbursement > 0 ? "For Reimbursement" : liquidationPreview.refund > 0 ? "For Refund" : null;
  const liquidationSummary = useMemo(() => createJournalVoucherLiquidationSummary({
    settlement: refundSummary,
    cashAdvance: cashAdvanceRecord.data,
    currentJournalVoucherId: page.existingRecord?.id,
    currentJournalVoucherNo: page.values.transactionNo,
    currentJournalVoucherDate: page.values.documentDate,
    currentLiquidation,
    previewOutcome,
  }), [refundSummary, cashAdvanceRecord.data, page.existingRecord?.id, page.values.transactionNo, page.values.documentDate, currentLiquidation, previewOutcome]);
  // Settlement refetches after save already include this unsaved-id JV, so keep the pre-save summary until navigation.
  const [preSaveLiquidationSummary, setPreSaveLiquidationSummary] = useState(liquidationSummary);
  useEffect(() => {
    if (!page.isSaveSubmitted) setPreSaveLiquidationSummary(liquidationSummary);
  }, [liquidationSummary, page.isSaveSubmitted]);
  const shownLiquidationSummary = page.isSaveSubmitted ? preSaveLiquidationSummary : liquidationSummary;
  const showLiquidationSummary = isCashAdvanceProcess && page.values.status !== "Cancelled" && page.values.status !== "Disapproved";
  // A posted JV follows the backend settlement outcome; an unposted one previews its own.
  const pendingLiquidationOutcome = showLiquidationSummary && page.values.status !== "Posted" ? shownLiquidationSummary?.pendingOutcome ?? null : null;
  let nextSectionNumber = 5;
  const liquidationSummarySectionNumber = showLiquidationSummary ? nextSectionNumber++ : 0;
  const totalsSectionNumber = !isCashAdvanceProcess ? nextSectionNumber++ : 0;
  const accountingSectionNumber = nextSectionNumber++;
  const attachmentsSectionNumber = nextSectionNumber;
  const cashAdvanceNo = cashAdvanceSource.data?.no;
  const receiptHrefs = { AR: AcknowledgementReceiptHref, CR: CollectionReceiptHref, OR: OfficialReceiptHref };
  const receiptLabels = { AR: "Acknowledgement Receipt", CR: "Collection Receipt", OR: "Official Receipt" };
  const receiptPermissions = refundSummary && { AR: refundSummary.permissions.canCreateAr, CR: refundSummary.permissions.canCreateCr, OR: refundSummary.permissions.canCreateOr };
  const refundChoices = refundSummary ? CashAdvanceRefundDocumentOptions.filter(({ value }) =>
    refundSummary.allowedRefundDocumentTypes.includes(value) &&
    (refundSummary.allowMultipleRefundDestinations || !refundSummary.refundDocumentType || refundSummary.refundDocumentType === value) && receiptPermissions?.[value]) : [];
  // The tracker's Settlement step offers these; each saves the JV, then opens the chosen document.
  const canChooseSettlement = !page.isReadonly && Boolean(cashAdvanceNo) && Boolean(refundSummary) && !refundSummary?.classificationWarning;
  const postedRefundQuery = cashAdvanceNo ? new URLSearchParams({ sourceCaNo: cashAdvanceNo, settlement: "refund" }) : null;
  const postedReimbursementQuery = cashAdvanceNo && refundSummary?.reimbursementJournalId
    ? new URLSearchParams({ sourceCaNo: cashAdvanceNo, sourceJvId: refundSummary.reimbursementJournalId, settlement: "reimbursement" }) : null;
  const settlementOptions: CashAdvanceSettlementOption[] = postedSettlement ? [
    ...(postedReimbursementQuery ? postedSettlement.reimbursementKinds.map((kind) => ({
      code: kind,
      label: `Reimbursement (${kind === "CV" ? "Cash Voucher" : "Disbursement Voucher"})`,
      onSelect: () => router.push(`${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${postedReimbursementQuery}`),
    })) : []),
    ...(postedRefundQuery ? postedSettlement.refundTypes.map((type) => ({
      code: type,
      label: `Return Fund (${receiptLabels[type]})`,
      onSelect: () => router.push(`${receiptHrefs[type]}/add?${postedRefundQuery}`),
    })) : []),
  ] : !canChooseSettlement || !cashAdvanceNo || !refundSummary ? [] : [
    ...(previewReimbursement ? ([
      { code: "DV", label: "Reimbursement (Disbursement Voucher)", allowed: refundSummary.permissions.canCreateReimbursementCheck, href: DisbursementVoucherAddLink },
      { code: "CV", label: "Reimbursement (Cash Voucher)", allowed: refundSummary.permissions.canCreateReimbursementCash, href: CashVoucherAddLink },
    ] as const).filter((choice) => choice.allowed).map((choice) => ({
      code: choice.code,
      label: choice.label,
      // The reimbursement voucher links back to this JV once it is saved.
      onSelect: () => page.requestSave("For Approval", (recordId: string) =>
        `${choice.href}?${new URLSearchParams({ sourceCaNo: cashAdvanceNo, sourceJvId: recordId, settlement: "reimbursement" })}`),
    })) : []),
    ...(previewRefund ? refundChoices.map(({ value, label }) => ({
      code: value,
      label: `Return Fund (${receiptLabels[value] ?? label})`,
      onSelect: () => page.requestSave("For Approval", `${receiptHrefs[value]}/add?${new URLSearchParams({ sourceCaNo: cashAdvanceNo, settlement: "refund" })}`),
    })) : []),
  ];
  useEffect(() => {
    if (!isCurrencyRateFocusedRef.current) {
      setCurrencyRateInput(formatExchangeRateDisplay(page.values.currencyRate));
    }
  }, [page.values.currencyRate, page.values.currencyType, page.existingRecord?.id]);

  if (page.needsRecord && !page.isRecordLoading && !page.existingRecord) {
    return <JournalVoucherNotFound />;
  }

  function handleCreateParty(record: PartyInformationRecord) {
    if (partyAddTarget?.kind === "line") {
      page.updateLine(partyAddTarget.id, "partyCode", record.partyCodeNo);
      page.updateLine(partyAddTarget.id, "partyName", getPartyDisplayName(record));
      applyJournalVoucherLinePartyTaxDefaults(page, partyAddTarget.id, record, taxCodes);
    } else if (partyAddTarget?.kind === "detail") {
      page.updateDetail(partyAddTarget.id, { partyName: getPartyDisplayName(record) }, record);
    }

    setPartyAddTarget(null);
  }

  function handleCreateDisbursementType(record?: DisbursementType) {
    void queryClient.invalidateQueries({ queryKey: JournalVoucherQueryKeys.maintenanceTypes(activeCompanyId) });
    if (record && disbursementTypeAddTarget) {
      const account = record.generatedAccounts.find((item) => item.role === "EXPENSE") ?? record.generatedAccounts[0];
      page.updateDetail(disbursementTypeAddTarget, {
        maintenanceTypeId: record.id,
        maintenanceTypeSource: "DISBURSEMENT",
        maintenanceTypeName: record.disbursementTypeName,
        accountCode: account?.accountCode ?? "",
        accountTitle: account?.accountTitle ?? "",
      });
    }
    setDisbursementTypeAddTarget(null);
  }

  return (
    <>
      <form onSubmit={page.handleSubmit} className="grid gap-5">
        <JournalVoucherActionHeader page={page} onPreview={() => setIsReportPreviewOpen(true)} />
          {page.hasPaymentSource && (paymentSource.isLoading ? <p role="status" className="text-sm text-darknavy/60">Loading source voucher…</p> : paymentSource.isError ? <p role="alert" className="text-sm text-darknavy">Could not load the source voucher. <button type="button" className="underline" onClick={() => void paymentSource.refetch()}>Retry</button></p> : !paymentSource.data ? <p className="text-sm text-darknavy/60">No matching source voucher was found.</p> : null)}
        <JournalVoucherProcessTracker documentId={page.existingRecord?.id} voucherNo={page.values.transactionNo} paymentSource={paymentSource.data ?? undefined}
          copiedSources={page.isReadonly ? undefined : page.cashAdvanceProcessSources} pendingOutcome={pendingLiquidationOutcome} settlementOptions={settlementOptions} />

        <div className="grid min-w-0 gap-3 xl:grid-cols-2">
          <TransactionSection number={1} title="General Information" className="transaction-form-panel transaction-compact-fields" collapsible>
            <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
              <TransactionField compact controlId="journal-voucher-currencyType" label="Currency" error={page.errors.currencyType} isRequired>
                <AppAdvancedDropdown
                  id="journal-voucher-currencyType"
                  className="w-full min-w-0"
                  value={page.values.currencyType}
                  readOnly={page.isReadonly}
                  isClearable={false}
                  menuMinWidth={320}
                  options={currencyOptions}
                  placeholder="Currency"
                  searchPlaceholder="Search Currency"
                  onChange={(value) => page.updateCurrencyType(String(value))}
                />
              </TransactionField>
              <TransactionField compact controlId="journal-voucher-currencyRate" label="Exchange Rate" error={page.errors.currencyRate}>
                <input
                  id="journal-voucher-currencyRate"
                  className={`${TransactionFieldClassName} transaction-exchange-rate text-right tabular-nums${page.isReadonly || page.isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
                  disabled={page.isExchangeRateLoading && !page.isReadonly}
                  inputMode="decimal"
                  onBlur={() => {
                    isCurrencyRateFocusedRef.current = false;
                    page.updateCurrencyRate(currencyRateInput);
                    setCurrencyRateInput(
                      currencyRateInput.trim() === "" ? "" : formatExchangeRateDisplay(currencyRateInput),
                    );
                  }}
                  onChange={(event) => setCurrencyRateInput(formatExchangeRateInput(event.target.value))}
                  onFocus={() => {
                    isCurrencyRateFocusedRef.current = true;
                  }}
                  placeholder={page.isReadonly ? "" : "0.00"}
                  readOnly={page.isReadonly}
                  type="text"
                  value={currencyRateInput}
                />
              </TransactionField>
              {showRemarks ? <TransactionField compact controlId="journal-voucher-remarks" label="Remarks" error={page.errors.remarks} className="col-span-full journal-voucher-remarks-field">
                <AppLimitedTextarea
                  id="journal-voucher-remarks"
                  className="min-h-24 w-full resize-y"
                  readOnly={page.isReadonly}
                  name="remarks"
                  value={page.values.remarks}
                  onChange={page.handleInputChange}
                  showCounter
                  counterMode="remaining"
                  counterPosition="below"
                />
              </TransactionField> : null}
            </div>
          </TransactionSection>

          <TransactionSection number={2} title="Voucher Information" className="transaction-form-panel transaction-compact-fields" collapsible>
            <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
              <TransactionTextField compact
                label="JV No."
                name="transactionNo"
                value={page.values.transactionNo}
                error={page.errors.transactionNo}
                isReadonly={page.isReadonly || page.isTransactionNumberReadonly}
                isRequired
                onValueChange={(value) => page.updateHeaderField("transactionNo", value)}
              />
              <TransactionDateField compact
                label="JV Date"
                value={page.values.documentDate}
                error={page.errors.documentDate}
                isReadonly={page.isReadonly}
                isRequired
                onValueChange={(value) => page.updateHeaderField("documentDate", value)}
              />
              <TransactionField compact controlId="journal-voucher-projectName" label="Project Name">
                <AppLookupDropdown
                  id="journal-voucher-projectName"
                  value={page.values.projectName ?? ""}
                  options={projectOptions}
                  readOnly={page.isReadonly}
                  placeholder={page.isReadonly ? "" : "Select Project Name"}
                  searchPlaceholder="Search Project Name"
                  emptyMessage={projectQuery.isLoading ? "Loading Project Name options..." : "No Project Name options found."}
                  onOpen={() => void projectQuery.refetch()}
                  addAction={!page.isReadonly && projectStore.permissions.canCreate ? { label: "Add Project Name", onClick: () => setIsProjectDrawerOpen(true) } : undefined}
                  onChange={(projectName) => {
                    const project = projectOptions.find((option) => option.value === projectName || option.name === projectName);
                    page.updateProject(project?.label === projectName ? "" : (project?.label ?? ""), projectName);
                  }}
                />
              </TransactionField>
              <TransactionField compact controlId="journal-voucher-status" label="Status" error={page.errors.status}>
                <input id="journal-voucher-status" value={status} readOnly className={TransactionFieldClassName} />
              </TransactionField>
            </div>
          </TransactionSection>
        </div>

        <JournalVoucherLinkedReferenceTable
          sourceDocument={page.existingRecord ? { type: "JV", id: page.existingRecord.id } : paymentSource.data ? { type: paymentSource.data.kind, id: paymentSource.data.id } : undefined}
          referenceText={paymentSource.data?.referenceNo ?? ""}
          currentDocumentNo={page.values.transactionNo}
          rowNumberColumnWidth={64}
          collapsible
          rows={referenceRows}
          number={3}
          matchDataEntrySizing
        />
        <JournalVoucherDetailEntryTable details={page.values.sourceDetails} isCashAdvanceProcess={isCashAdvanceProcess} maintenanceTypes={page.maintenanceTypes} taxCodes={taxCodes} partyOptions={detailPartyOptions} responsibilityCenterOptions={detailResponsibilityCenterOptions} onAddPartyName={partyStore.permissions.canCreate ? (id) => setPartyAddTarget({ kind: "detail", id }) : undefined} onAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate ? (id) => setResponsibilityCenterAddTarget({ kind: "detail", id }) : undefined} onAddDisbursementType={disbursementTypeStore.permissions.canCreate ? setDisbursementTypeAddTarget : undefined} page={page} />
        {showLiquidationSummary ? (
          <JournalVoucherLiquidationSummarySection
            number={liquidationSummarySectionNumber}
            summary={shownLiquidationSummary}
            currency={page.values.currencyType}
            isLoading={cashAdvanceSource.isLoading || cashAdvanceSettlement.isLoading}
            isError={cashAdvanceSource.isError || cashAdvanceSettlement.isError}
            onRetry={() => { void cashAdvanceSource.refetch(); void cashAdvanceSettlement.refetch(); }}
            notices={<>
              {showLiquidationPreview && liquidationPreview.requiresEmployeeAssignment ? (
                <p role="status" className="text-sm text-darknavy/65">
                  Assign each liquidation expense to the matching employee to calculate unused advances and required disbursements.
                </p>
              ) : null}
              {showLiquidationPreview && liquidationPreview.employees.length > 1 ? (
                <ul className="text-sm text-darknavy/65">
                  {liquidationPreview.employees.map((employee) => <li key={employee.partyCode || employee.partyName}>
                    {employee.partyName}: {employee.reimbursement > 0 ? `Needs disbursement: ${formatAmount(employee.reimbursement)}` : employee.refund > 0 ? `Unused advance: ${formatAmount(employee.refund)}` : "Exact liquidation"}
                  </li>)}
                </ul>
              ) : null}
              {showLiquidationPreview && refundSummary?.classificationWarning ? <p role="alert" className="text-sm text-amber-700">{refundSummary.classificationWarning}</p> : null}
              {/* Posted liquidation: notes that used to be in the Cash Advance Settlement section. */}
              {postedSettlement && refundSummary ? <>
                {postedSettlement.needsReimbursement ? <p className="text-sm">Reimbursement outstanding: <strong>{formatAmount(Number(refundSummary.amounts.reimbursementOutstanding))}</strong></p> : null}
                {postedSettlement.needsRefund && postedSettlement.pendingRefund ? <p role="status" className="text-sm">A return receipt is in progress.</p> : null}
                {postedSettlement.needsReimbursement && postedSettlement.pendingReimbursement ? <p role="status" className="text-sm">A reimbursement voucher is in progress.</p> : null}
                {refundSummary.classificationWarning ? <p role="alert" className="text-sm text-amber-700">{refundSummary.classificationWarning}</p> : null}
                {refundSummary.reimbursementWarning ? <p role="alert" className="text-sm text-amber-700">{refundSummary.reimbursementWarning}</p> : null}
                {refundSummary.historicalWarning ? <p role="alert" className="text-sm text-amber-700">{refundSummary.historicalWarning}</p> : null}
              </> : null}
            </>}
          />
        ) : null}
        {!isCashAdvanceProcess ? <TransactionTotalsSummary
          customizationKey={JournalVoucherTotalsPreferencesStorageKey}
          defaultCollapsed
          number={totalsSectionNumber}
          title="Journal Voucher Totals"
          rowOptions={JournalVoucherTotalsRowOptions}
          rows={[
            ...(page.detailTotals.grossAmount !== 0 ? [{ label: "Subtotal (Gross Amount)", amount: page.detailTotals.grossAmount }] : []),
            ...(page.detailTotals.taxRows.some((row) => row.label === "Input Value Added Tax" || row.label === "Output Value Added Tax")
              ? [{ label: "Net of Value Added Tax", amount: page.detailTotals.netOfVat }]
              : []),
            ...page.detailTotals.taxRows,
          ].map((row) => ({
            label: row.label,
            value: formatJournalVoucherSummaryMoney(row.amount, page.values.currencyType, "deduction" in row && Boolean(row.deduction)),
          }))}
          totalLabel="Total"
          totalValue={formatJournalVoucherSummaryMoney(page.detailTotals.netDisbursement, page.values.currencyType)}
          className="[&_h2]:text-black [&_dt]:text-black [&_dd]:text-black"
        /> : null}
        <JournalVoucherAccountingEntryTable canAddPartyName={partyStore.permissions.canCreate} onAddPartyName={(id) => setPartyAddTarget({ kind: "line", id })} onAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate ? (id) => setResponsibilityCenterAddTarget({ kind: "line", id }) : undefined} page={page} sectionNumber={accountingSectionNumber} />

        <TransactionSection number={attachmentsSectionNumber} title="Attachments, Approval & Audit" flush collapsible>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            isUnsaved={!page.existingRecord}
            currentApprover={currentApprover?.name ?? "-"}
            approvalLevel={currentApprover ? `Level ${currentApprover.sequence}` : "-"}
            remarks={page.values.remarks}
            approvalHistory={approvalHistory}
            auditTrail={auditTrail}
            auditTrailTotalCount={auditTrailQuery.data?.total}
            auditTrailHref={auditTrailHref}
            attachments={
              <TransactionFileAttachmentFields
                attachments={page.values.attachments}
                compact
                enableOcr
                preserveDataUrl
                inputId="journal-voucher-file-attachments"
                inputName="journalVoucherAttachments"
                maxFileSizeBytes={TransactionAttachmentMaxFileSizeBytes}
                maxTotalFileSizeBytes={TransactionAttachmentMaxTotalSizeBytes}
                isReadonly={page.isReadonly}
                moduleCode="JV"
                uploadTitle="Attach Journal Voucher Files"
                onAttachmentsChange={page.updateAttachments}
                onOcrApply={page.applyOcrAttachments}
              />
            }
          />
        </TransactionSection>
      </form>

      <JournalVoucherReportPreview
        isOpen={isReportPreviewOpen}
        values={page.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openJournalVoucherPdf(page.values)}
      />

      <AppDialog
        isOpen={page.isCancelDialogOpen}
        isPending={page.isMutating}
        title="Cancel journal voucher?"
        description={`This will change ${page.existingRecord?.transactionNo ?? "the selected journal voucher"} status to Cancelled.`}
        confirmLabel="Cancel Journal Voucher"
        iconTone="cancel"
        tone="danger"
        onCancel={() => page.setIsCancelDialogOpen(false)}
        onConfirm={page.handleConfirmCancelVoucher}
      />

      <PartiesDrawer
        isOpen={!page.isReadonly && partyAddTarget !== null}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        // Cash Advance liquidation detail rows add the vendor paid by the employee.
        {...(isCashAdvanceProcess && partyAddTarget?.kind === "detail" ? { suggestedPartyType: "Vendor" as const, title: "Add Vendor" } : { title: "Add Party" })}
        onAddRecord={partyStore.addRecord}
        onClose={() => setPartyAddTarget(null)}
        onCreateParty={handleCreateParty}
      />
      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={(project) => {
          page.updateProject(project.projectCode ?? "", project.projectName);
          void projectQuery.refetch();
        }}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && responsibilityCenterAddTarget !== null}
        mode="add"
        onClose={() => setResponsibilityCenterAddTarget(null)}
        onSaved={(center) => {
          if (responsibilityCenterAddTarget?.kind === "detail") page.updateDetail(responsibilityCenterAddTarget.id, { responsibilityCenter: center.name });
          if (responsibilityCenterAddTarget?.kind === "line") page.updateLine(responsibilityCenterAddTarget.id, "responsibilityCenter", center.name);
          setResponsibilityCenterAddTarget(null);
        }}
      />
      <DisbursementTypeDrawer
        isOpen={!page.isReadonly && disbursementTypeAddTarget !== null}
        kind="disbursement"
        mode="add"
        permissions={disbursementTypeStore.permissions}
        onClose={() => setDisbursementTypeAddTarget(null)}
        onSaved={handleCreateDisbursementType}
      />
    </>
  );
}

function createJournalVoucherCurrencyOptions() {
  return MultiCurrencyCatalog.filter((currency) => currency.isEnabled);
}

function createJournalVoucherCurrencyDropdownOptions(): AppAdvancedDropdownOption[] {
  return createJournalVoucherCurrencyOptions().map((currency) => ({
    label: currency.isDefault ? `${currency.name} | Default` : currency.name,
    name: currency.code,
    value: currency.code,
  }));
}

function JournalVoucherLinkedReferenceTable({
  referenceText,
  sourceCashAdvanceNo,
  sourceDocument,
  receiptType,
  receiptId,
  currentDocumentNo,
  rows,
  emptyState,
  ...props
}: ComponentProps<typeof ModuleReferenceTable> & Omit<JournalVoucherLinkedReferenceOptions, "rows">) {
  const { mergedRows, isLoading, isError, hasLinkedRows, hasCashAdvanceSource, retry } = useJournalVoucherLinkedReferences({
    referenceText,
    sourceCashAdvanceNo,
    sourceDocument,
    receiptType,
    receiptId,
    currentDocumentNo,
    rows,
  });
  return (
    <>
      {isLoading ? (
        <p role="status" className="text-sm">
          Loading linked references...
        </p>
      ) : null}
      {isError ? (
        <p role="alert" className="text-sm">
          {hasCashAdvanceSource ? "Could not load Cash Advance references." : "Could not load linked references."}{" "}
          <button type="button" className="underline" onClick={retry}>
            Retry
          </button>
        </p>
      ) : null}
      {(!isLoading && !isError) || mergedRows.length > 0 ? (
        <ModuleReferenceTable
          {...props}
          emptyState={mergedRows.length === 0 ? emptyState : undefined}
          rows={mergedRows}
          showAmount={hasLinkedRows || props.showAmount}
        />
      ) : null}
    </>
  );
}

function formatJournalVoucherSummaryMoney(amount: number | string, _currency: string, deduction = false) {
  return `${deduction ? "− " : ""}${formatAmount(parseMoneyNumberInput(amount))}`;
}
