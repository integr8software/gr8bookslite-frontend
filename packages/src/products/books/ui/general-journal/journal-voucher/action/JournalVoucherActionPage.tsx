"use client";
import {
  JournalVoucherTotalsPreferencesStorageKey,
  JournalVoucherTotalsRowOptions,
  JournalVoucherHref,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { buildJournalVoucherApprovalTimeline, buildJournalVoucherAuditTimeline, createJournalVoucherPaymentReferenceRows, getJournalVoucherLiquidationPreview } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { useJournalVoucherSupportQueries } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherSupportQueries";
import { recordJournalVoucherView } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";

import { Suspense, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

import { CashAdvanceSettlementActions } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceReleaseSection";
import { fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import { JournalVoucherProcessTracker } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/action/JournalVoucherProcessTracker";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { MultiCurrencyCatalog } from "@gr8books/frontend/products/books/data/system-administration/multi-currency-setup/MultiCurrencySetupData";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useJournalVoucherLookups } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucher";
import { useJournalVoucherFormPage } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import { GetApprovalTransactionHistory } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import {
  applyJournalVoucherLinePartyTaxDefaults,
  JournalVoucherAccountingEntryTable,
} from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/entries/JournalVoucherAccountingEntryTable";
import { JournalVoucherDetailEntryTable } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/entries/JournalVoucherDetailEntryTable";
import { JournalVoucherActionHeader } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/action/JournalVoucherActionHeader";
import { JournalVoucherNotFound } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/action/JournalVoucherNotFound";
import { openJournalVoucherPdf } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/reports/JournalVoucherPdf";
import { JournalVoucherReportPreview } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/reports/JournalVoucherReportPreview";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { useModuleFieldVisibility } from "@gr8books/frontend/shared/hooks/field-management/useCurrentModuleFieldManagement";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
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
  useJournalVoucherLinkedReferences,
} from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherWorkflowSources";

import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

import type {
  JournalVoucherLinkedReferenceOptions,
  JournalVoucherWorkflowDocument,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";

import {
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";

import {
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";

import { CashAdvanceRefundDocumentOptions, getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";

import { ModuleTransactionTracker, type ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function JournalVoucherActionPage() {
  return <Suspense fallback={null}><JournalVoucherActionInner /></Suspense>;
}

function JournalVoucherActionInner() {
  const page = useJournalVoucherFormPage();
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { paymentSource } = page;
  const cashAdvanceSource = useCashAdvanceWorkflowSource(paymentSource.data?.referenceNo ?? "", "", page.existingRecord ? { type: "JV", id: page.existingRecord.id } : paymentSource.data ? { type: paymentSource.data.kind, id: paymentSource.data.id } : undefined);
  const cashAdvanceId = cashAdvanceSource.data?.id;
  const referenceRows = createJournalVoucherPaymentReferenceRows(page.values.sourceDetails, paymentSource.data);
  const cashAdvanceSettlement = useQuery({
    queryKey: CashAdvanceQueryKeys.settlement(cashAdvanceId ?? ""),
    queryFn: cashAdvanceId ? () => fetchCashAdvanceSettlement(cashAdvanceId) : skipToken,
    enabled: Boolean(cashAdvanceId),
    refetchOnMount: "always",
  });
  const partyStore = usePartyManagementStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const disbursementTypeStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const journalVoucherLookups = useJournalVoucherLookups();
  const showRemarks = useModuleFieldVisibility(["Remarks"]);
  const [partyAddTarget, setPartyAddTarget] = useState<{ kind: "detail" | "line"; id: string } | null>(null);
  const [responsibilityCenterAddTarget, setResponsibilityCenterAddTarget] = useState<{ kind: "detail" | "line"; id: string } | null>(null);
  const [disbursementTypeAddTarget, setDisbursementTypeAddTarget] = useState<string | null>(null);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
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
  const copiedReleases = referenceRows.map((reference) => {
    const kind = reference.sourceModule === "Cash Voucher" ? "CV" as const : "DV" as const;
    const document = cashAdvanceSettlement.data?.documents.find((candidate) =>
      candidate.purpose === "ADVANCE_RELEASE" && candidate.type === kind &&
      candidate.number?.trim().toLowerCase() === reference.moduleRefNo.trim().toLowerCase());
    const matchingPaymentId = paymentSource.data?.kind === kind && paymentSource.data.no === reference.moduleRefNo
      ? paymentSource.data.id : undefined;
    return { kind, no: reference.moduleRefNo, id: document?.documentId ?? matchingPaymentId };
  });
  const refundSummary = cashAdvanceSettlement.data;
  const isPostedLiquidation = page.isReadonly && page.values.status === "Posted";
  const liquidationPreview = getJournalVoucherLiquidationPreview(page.values.sourceDetails, taxCodes);
  const showLiquidationPreview = !isPostedLiquidation && page.values.status !== "Cancelled" && page.values.status !== "Disapproved" && page.isCashAdvanceExpenseFlow;
  const previewRefund = showLiquidationPreview && liquidationPreview.refund > 0;
  const previewReimbursement = showLiquidationPreview && liquidationPreview.reimbursement > 0;
  const postedRefund = isPostedLiquidation && refundSummary?.outcome === "For Refund" && Number(refundSummary.amounts.advanceOutstanding) > 0;
  const postedReimbursement = isPostedLiquidation && refundSummary?.outcome === "For Reimbursement" && Number(refundSummary.amounts.reimbursementOutstanding) > 0;
  const isCashAdvanceProcess = page.isCashAdvanceExpenseFlow || page.isCashAdvanceLiquidation || Boolean(cashAdvanceId);
  const showCashAdvanceSettlement = isCashAdvanceProcess && isPostedLiquidation && Boolean(cashAdvanceId) && (
    cashAdvanceSettlement.isLoading || cashAdvanceSettlement.isError ||
    (refundSummary?.outcome === "For Refund" && Number(refundSummary.amounts.advanceOutstanding) > 0) ||
    (refundSummary?.outcome === "For Reimbursement" && Number(refundSummary.amounts.reimbursementOutstanding) > 0) ||
    Boolean(refundSummary?.classificationWarning || refundSummary?.reimbursementWarning || refundSummary?.historicalWarning)
  );
  const hasSummarySection = !isCashAdvanceProcess || showCashAdvanceSettlement;
  const pendingRefund = refundSummary?.documents.some((document) => document.purpose === "REFUND" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status));
  const showRefundChoices = (previewRefund || postedRefund) && !pendingRefund;
  const canStartRefund = postedRefund && showRefundChoices && !refundSummary?.classificationWarning;
  const refundQuery = cashAdvanceSource.data?.no
    ? new URLSearchParams({ sourceCaNo: cashAdvanceSource.data.no, settlement: "refund" }) : null;
  const receiptHrefs = { AR: AcknowledgementReceiptHref, CR: CollectionReceiptHref, OR: OfficialReceiptHref };
  const receiptLabels = { AR: "Acknowledgement Receipt", CR: "Collection Receipt", OR: "Official Receipt" };
  const receiptPermissions = refundSummary && {
    AR: refundSummary.permissions.canCreateAr,
    CR: refundSummary.permissions.canCreateCr,
    OR: refundSummary.permissions.canCreateOr,
  };
  const refundReceipts: ModuleTransactionTrackerStep[] = refundSummary && showRefundChoices
    ? CashAdvanceRefundDocumentOptions
      .filter(({ value }) => refundSummary.allowedRefundDocumentTypes.includes(value) &&
        (refundSummary.allowMultipleRefundDestinations || !refundSummary.refundDocumentType || refundSummary.refundDocumentType === value) &&
        receiptPermissions?.[value])
      .map(({ value }, index) => ({
        code: value,
        label: receiptLabels[value],
        href: canStartRefund && refundQuery ? `${receiptHrefs[value]}/add?${refundQuery}` : undefined,
        alternativeToPrevious: index > 0,
      })) : [];
  const pendingReimbursement = refundSummary?.documents.find((document) => document.purpose === "REIMBURSEMENT" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status));
  const cashAdvanceNo = cashAdvanceSource.data?.no;
  const reimbursementQuery = cashAdvanceNo && refundSummary?.reimbursementJournalId
    ? new URLSearchParams({ sourceCaNo: cashAdvanceNo, sourceJvId: refundSummary.reimbursementJournalId, settlement: "reimbursement" }) : null;
  const canStartReimbursement = postedReimbursement && !pendingReimbursement && !refundSummary?.classificationWarning &&
    Boolean(refundSummary?.reimbursementJournalId);
  const reimbursementChoices = [
    { code: "REIMBURSEMENT_DV", label: "Disbursement Voucher (DV)", allowed: refundSummary?.permissions.canCreateReimbursementCheck, addLink: DisbursementVoucherAddLink },
    { code: "REIMBURSEMENT_CV", label: "Cash Voucher (CV)", allowed: refundSummary?.permissions.canCreateReimbursementCash, addLink: CashVoucherAddLink },
  ].filter((choice) => choice.allowed).map(({ code, label, addLink }, index) => ({
    code,
    label,
    documentNo: "Needs disbursement",
    href: canStartReimbursement && reimbursementQuery ? `${addLink}?${reimbursementQuery}` : undefined,
    alternativeToPrevious: index > 0,
  }));
  const reimbursementSteps: ModuleTransactionTrackerStep[] = pendingReimbursement ? [{
      code: "REIMBURSEMENT",
      label: pendingReimbursement.type === "CV" ? "Reimbursement Cash Voucher" : "Reimbursement Disbursement Voucher",
      documentNo: pendingReimbursement.number || "Needs disbursement",
      href: pendingReimbursement.type === "CV"
        ? getCashVoucherViewLink(pendingReimbursement.documentId)
        : getDisbursementVoucherViewLink(pendingReimbursement.documentId),
    }] : reimbursementChoices.length > 0 ? reimbursementChoices : [{ code: "REIMBURSEMENT", label: "Needs disbursement" }];
  const settlementSteps: ModuleTransactionTrackerStep[] = [
    ...refundReceipts,
    ...(previewReimbursement || postedReimbursement ? reimbursementSteps : []),
  ];
  useEffect(() => {
    if (!isCurrencyRateFocusedRef.current) {
      setCurrencyRateInput(formatExchangeRateDisplay(page.values.currencyRate));
    }
  }, [page.values.currencyRate, page.values.currencyType, page.existingRecord?.id]);

  if (page.isRecordLoading) {
    return (
      <section className="rounded-lg border border-darknavy/10 bg-white p-6 text-sm font-medium text-darknavy/60 shadow-sm">
        Loading journal voucher...
      </section>
    );
  }

  if (page.needsRecord && !page.existingRecord) {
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
        {page.isReadonly && page.existingRecord ? (
          <JournalVoucherProcessTracker documentId={page.existingRecord.id} voucherNo={page.values.transactionNo} paymentSource={paymentSource.data ?? undefined} />
        ) : cashAdvanceSource.data ? (
          <CashAdvanceWorkflowTracker
            currentStep="JV"
            cashAdvance={cashAdvanceSource.data}
            payment={paymentSource.data ?? undefined}
            releases={copiedReleases}
            journalVoucher={{ id: page.existingRecord?.id, no: page.values.transactionNo }}
            settlementSteps={settlementSteps}
            onSelectRefundReceipt={previewRefund && !page.isReadonly && refundQuery && !refundSummary?.classificationWarning
              ? (kind) => page.requestSave("For Approval", `${receiptHrefs[kind]}/add?${refundQuery}`)
              : undefined}
            onSelectReimbursementVoucher={previewReimbursement && !page.isReadonly && cashAdvanceNo && !refundSummary?.classificationWarning
              ? (kind) => {
                  if (!refundSummary?.permissions[kind === "CV" ? "canCreateReimbursementCash" : "canCreateReimbursementCheck"]) return;
                  const query = new URLSearchParams({ sourceCaNo: cashAdvanceNo, settlement: "reimbursement" });
                  page.requestSave("For Approval", `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${query}`);
                }
              : undefined}
          />
        ) : null}
        {showLiquidationPreview && liquidationPreview.requiresEmployeeAssignment ? (
          <p role="status" className="text-sm text-darknavy/65">
            Assign each liquidation expense to the matching employee to calculate unused advances and required disbursements.
          </p>
        ) : null}
        {previewRefund || previewReimbursement ? (
          <p role="status" className="text-sm text-darknavy/65">
            {previewRefund ? <>Estimated unused advance: {formatJournalVoucherSummaryMoney(liquidationPreview.refund, page.values.currencyType)}. </> : null}
            {previewReimbursement ? <>Needs disbursement: {formatJournalVoucherSummaryMoney(liquidationPreview.reimbursement, page.values.currencyType)}. </> : null}
            Post this Journal Voucher before creating {previewRefund && previewReimbursement ? "settlement documents" : previewRefund ? "a return receipt" : "a reimbursement voucher"}.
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
              <TransactionField compact controlId="journal-voucher-status" label="Status" error={page.errors.status}>
                <input id="journal-voucher-status" value={status} readOnly className={TransactionFieldClassName} />
              </TransactionField>
            </div>
          </TransactionSection>
        </div>

        <JournalVoucherLinkedReferenceTable
          emptyState={referenceRows.length === 0 ? <p role="status">No linked references for this Journal Voucher.</p> : undefined}
          sourceDocument={page.existingRecord ? { type: "JV", id: page.existingRecord.id } : paymentSource.data ? { type: paymentSource.data.kind, id: paymentSource.data.id } : undefined}
          referenceText={paymentSource.data?.referenceNo ?? ""}
          currentDocumentNo={page.values.transactionNo}
          rowNumberColumnWidth={64}
          collapsible
          rows={referenceRows}
          number={3}
          matchDataEntrySizing
        />
        <JournalVoucherDetailEntryTable details={page.values.sourceDetails} maintenanceTypes={page.maintenanceTypes} taxCodes={taxCodes} partyOptions={detailPartyOptions} responsibilityCenterOptions={detailResponsibilityCenterOptions} onAddPartyName={partyStore.permissions.canCreate ? (id) => setPartyAddTarget({ kind: "detail", id }) : undefined} onAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate ? (id) => setResponsibilityCenterAddTarget({ kind: "detail", id }) : undefined} onAddDisbursementType={disbursementTypeStore.permissions.canCreate ? setDisbursementTypeAddTarget : undefined} page={page} />
        {showCashAdvanceSettlement ? (
          <TransactionSection number={5} title="Cash Advance Settlement" flush collapsible>
            <div className="bg-offwhite/45 px-4 py-4 [&>div]:mt-0 [&>div]:border-t-0 [&>div]:pt-0">
              {cashAdvanceSettlement.isLoading ? (
                <p role="status" className="text-right text-xs">
                  Loading Cash Advance settlement…
                </p>
              ) : cashAdvanceSettlement.isError ? (
                <p role="alert" className="text-right text-xs">
                  Could not load Cash Advance settlement.{" "}
                  <button type="button" className="underline" onClick={() => void cashAdvanceSettlement.refetch()}>
                    Retry
                  </button>
                </p>
              ) : (
                <CashAdvanceSettlementActions
                  currency={page.values.currencyType}
                  summary={cashAdvanceSettlement.data}
                  transactionNo={cashAdvanceSource.data?.no}
                  journalVoucherId={page.existingRecord?.id}
                />
              )}
            </div>
          </TransactionSection>
        ) : null}
        {!isCashAdvanceProcess ? <TransactionTotalsSummary
          customizationKey={JournalVoucherTotalsPreferencesStorageKey}
          defaultCollapsed
          number={5}
          title="Journal Voucher Totals"
          rowOptions={JournalVoucherTotalsRowOptions}
          rows={[
            ...(page.detailTotals.grossAmount !== 0 ? [{ label: "Subtotal (Gross Amount)", amount: page.detailTotals.grossAmount }] : []),
            ...(page.detailTotals.taxRows.some((row) => row.label === "Input VAT" || row.label === "Output VAT")
              ? [{ label: "Net of VAT", amount: page.detailTotals.netOfVat }]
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
        <JournalVoucherAccountingEntryTable canAddPartyName={partyStore.permissions.canCreate} onAddPartyName={(id) => setPartyAddTarget({ kind: "line", id })} onAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate ? (id) => setResponsibilityCenterAddTarget({ kind: "line", id }) : undefined} page={page} sectionNumber={hasSummarySection ? 6 : 5} />

        <TransactionSection number={hasSummarySection ? 7 : 6} title="Attachments, Approval & Audit" flush collapsible>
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

      <PartyManagementDrawer
        isOpen={!page.isReadonly && partyAddTarget !== null}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        title="Add Party"
        onAddRecord={partyStore.addRecord}
        onClose={() => setPartyAddTarget(null)}
        onCreateParty={handleCreateParty}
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
  emptyMessage = "No linked Cash Advance references.",
  emptyState,
  ...props
}: ComponentProps<typeof ModuleReferenceTable> & Omit<JournalVoucherLinkedReferenceOptions, "rows">) {
  const { mergedRows, isLoading, isError, hasLinkedRows, retry } = useJournalVoucherLinkedReferences({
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
          Loading Cash Advance references...
        </p>
      ) : null}
      {isError ? (
        <p role="alert" className="text-sm">
          Could not load Cash Advance references.{" "}
          <button type="button" className="underline" onClick={retry}>
            Retry
          </button>
        </p>
      ) : null}
      {(!isLoading && !isError) || mergedRows.length > 0 ? (
        <ModuleReferenceTable
          {...props}
          emptyState={mergedRows.length === 0 ? (emptyState ?? <p role="status">{emptyMessage}</p>) : undefined}
          rows={mergedRows}
          showAmount={hasLinkedRows || props.showAmount}
        />
      ) : null}
    </>
  );
}

function CashAdvanceWorkflowTracker({
  currentStep,
  cashAdvance,
  payment,
  releases = [],
  journalVoucher,
  canCreatePayment = false,
  canCreateCv = canCreatePayment,
  canCreateDv = canCreatePayment,
  canCreateJournal = false,
  onCreatePayment,
  onCreateJournal,
  settlementSteps = [],
  onSelectRefundReceipt,
  onSelectReimbursementVoucher,
}: {
  currentStep: "CA" | "CV" | "DV" | "JV";
  cashAdvance?: JournalVoucherWorkflowDocument;
  payment?: JournalVoucherWorkflowDocument & { kind: "CV" | "DV" };
  releases?: Array<{ kind: "CV" | "DV"; no: string; id?: string }>;
  journalVoucher?: JournalVoucherWorkflowDocument;
  canCreatePayment?: boolean;
  canCreateCv?: boolean;
  canCreateDv?: boolean;
  canCreateJournal?: boolean;
  onCreatePayment?: (kind: "CV" | "DV") => void;
  onCreateJournal?: () => void;
  settlementSteps?: ModuleTransactionTrackerStep[];
  onSelectRefundReceipt?: (kind: "AR" | "CR" | "OR") => void;
  onSelectReimbursementVoucher?: (kind: "CV" | "DV") => void;
}) {
  const router = useRouter();
  const paymentKind = releases.length > 1 ? "RELEASES" : currentStep === "CV" || currentStep === "DV" ? currentStep : (payment?.kind ?? "DV/CV");
  const sourceCaQuery = cashAdvance?.no ? new URLSearchParams({ sourceCaNo: cashAdvance.no }) : null;
  const paymentHref = payment?.id
    ? payment.kind === "CV"
      ? getCashVoucherViewLink(payment.id)
      : getDisbursementVoucherViewLink(payment.id)
    : undefined;
  const sourceVoucherQuery =
    payment?.id && payment.no
      ? new URLSearchParams({ sourceVoucherKind: payment.kind, sourceVoucherId: payment.id, sourceVoucherNo: payment.no })
      : null;

  return (
    <ModuleTransactionTracker
      label="Cash advance workflow"
      currentStep={currentStep}
      onStepClick={
        (canCreatePayment && onCreatePayment) || (canCreateJournal && onCreateJournal) || onSelectRefundReceipt || onSelectReimbursementVoucher
          ? (step) => {
              if (onSelectRefundReceipt && (step.code === "AR" || step.code === "CR" || step.code === "OR")) onSelectRefundReceipt(step.code);
              else if (onSelectReimbursementVoucher && (step.code === "REIMBURSEMENT_CV" || step.code === "REIMBURSEMENT_DV"))
                onSelectReimbursementVoucher(step.code === "REIMBURSEMENT_CV" ? "CV" : "DV");
              else if (step.code === "JV" && canCreateJournal && onCreateJournal && !journalVoucher?.id) onCreateJournal();
              else if (((step.code === "DV" && canCreateDv) || (step.code === "CV" && canCreateCv)) && onCreatePayment && !payment?.id)
                onCreatePayment(step.code as "DV" | "CV");
              else if (step.href) router.push(step.href);
            }
          : undefined
      }
      steps={[
        {
          code: "CA",
          label: "Cash Advance",
          documentNo: cashAdvance?.no,
          href: currentStep !== "CA" && cashAdvance?.id ? getCashAdvanceViewLink(cashAdvance.id) : undefined,
        },
        ...(paymentKind === "RELEASES"
          ? [{
              code: releases.every((release) => release.kind === releases[0].kind) ? releases[0].kind : "DV/CV",
              label: releases.every((release) => release.kind === "CV") ? "Cash Voucher Releases"
                : releases.every((release) => release.kind === "DV") ? "Disbursement Voucher Releases"
                  : "Cash Voucher / Disbursement Voucher",
              documentNo: `${releases.slice(0, 2).map(formatReleaseReference).join(" · ")}${releases.length > 2 ? ` + ${releases.length - 2} more` : ""}`,
              references: releases.map((release) => ({
                label: formatReleaseReference(release),
                href: release.id ? release.kind === "CV" ? getCashVoucherViewLink(release.id) : getDisbursementVoucherViewLink(release.id) : undefined,
              })),
            }]
          : paymentKind === "DV/CV"
          ? [
              {
                code: "DV",
                label: "Disbursement Voucher",
                href:
                  currentStep === "CA" && canCreateDv
                    ? `${DisbursementVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}`
                    : undefined,
              },
              {
                code: "CV",
                label: "Cash Voucher",
                href: currentStep === "CA" && canCreateCv ? `${CashVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}` : undefined,
                alternativeToPrevious: true,
              },
            ]
          : [
              {
                code: paymentKind,
                label: paymentKind === "DV" ? "Disbursement Voucher" : "Cash Voucher",
                documentNo: payment?.no,
                href: currentStep !== paymentKind ? paymentHref : undefined,
              },
            ]),
        {
          code: "JV",
          label: "Journal Voucher",
          documentNo: journalVoucher?.no,
          href:
            currentStep !== "JV" && journalVoucher?.id
              ? `${JournalVoucherHref}/view/${journalVoucher.id}`
              : canCreateJournal && onCreateJournal
                ? `${JournalVoucherHref}/add`
                : canCreateJournal && sourceVoucherQuery
                  ? `${JournalVoucherHref}/add?${sourceVoucherQuery}`
                  : undefined,
        },
        ...settlementSteps,
      ]}
    />
  );
}

function formatReleaseReference(release: { kind: "CV" | "DV"; no: string }) {
  return release.no.trim().toUpperCase().startsWith(release.kind) ? release.no : `${release.kind} ${release.no}`;
}

function formatJournalVoucherSummaryMoney(amount: number | string, _currency: string, deduction = false) {
  return `${deduction ? "− " : ""}${formatAmount(parseMoneyNumberInput(amount))}`;
}
