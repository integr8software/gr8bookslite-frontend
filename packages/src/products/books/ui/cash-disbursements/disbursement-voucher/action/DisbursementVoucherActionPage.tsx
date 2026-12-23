"use client";
import { createRequestForPaymentSourceSteps } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentSourceData";
import { useRequestForPaymentVoucherSource } from "@gr8books/frontend/products/books/hooks/cash-disbursements/request-for-payment/useRequestForPaymentVoucherSource";
import { getRequestForPaymentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import { getPaymentVoucherSourceModuleLabel } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import { useCashAdvanceProcessTracker } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceProcessTracker";
import { CashAdvanceVoucherSummarySection } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceVoucherSummarySection";
import { CashAdvanceDuplicateReleaseDialog } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceDuplicateReleaseDialog";
import { Suspense, type ReactNode, type ComponentProps } from "react";

import {
  DisbursementVoucherCopySources,
  DisbursementVoucherStatuses,
  getDisbursementVoucherViewLink,
  DisbursementVoucherAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import {
  AccountsPayableVoucherModuleCode,
  AccountsPayableVoucherHref,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { useDisbursementVoucherActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherActionPage";
import { useDisbursementVoucherApprovalAudit } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherApprovalAudit";
import { useDisbursementVoucherReferenceRows } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherReferenceRows";
import { useFundReferenceRow } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundReferenceRow";
import { FundsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/funds/FundsDrawer";
import type {
  DisbursementVoucherActionMode,
  DisbursementVoucherActionPageState,
  DisbursementVoucherWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { BankAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsDrawer";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/payment-methods/PaymentTypeDrawer";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceDrawer";
import { DisbursementVoucherActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherActionHeader";
import { getCopiedCashAdvanceVoucherSources } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceProcessData";
import { DisbursementVoucherProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherProcessTracker";
import { DisbursementVoucherBankInformationFields } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherBankInformationFields";
import { getPaymentTypeDetailKind } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherPaymentFields";
import { DisbursementVoucherEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/entries/DisbursementVoucherEntrySection";
import { DisbursementVoucherDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherDetailsFields";
import { DisbursementVoucherFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherFileAttachmentFields";
import { DisbursementVoucherNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherNotFound";
import { DisbursementVoucherReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/reports/DisbursementVoucherReportPreview";
import { AppSkeleton, AppSkeletonCard } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { useDisbursementVoucherCheckRelease } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherCheckRelease";
import { DisbursementVoucherCheckActionDialog, getDisbursementVoucherCheckMenuItems } from "./DisbursementVoucherCheckActionMenu";
import { useWorkflowSaveConfirmation } from "@gr8books/frontend/products/books/hooks/approval-management/useWorkflowSaveConfirmation";
import { WorkflowSaveConfirmDialog } from "@gr8books/frontend/products/books/ui/transaction-screen/WorkflowSaveConfirmDialog";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

import {
  type ModuleReferenceRow,
  ModuleReferenceTable,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import {
  ModuleTransactionTracker,
  type ModuleTransactionTrackerStep,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

import {
  getPettyCashReplenishmentViewLink,
  PettyCashReplenishmentAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";

import { ModuleScopePcr } from "@gr8books/frontend/products/books/hooks/cash-disbursements/petty-cash-replenishment/usePettyCashReplenishmentApprovalAudit";
import { PurchaseOrderHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { PurchaseRequestHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { useRouter } from "next/navigation";
import { useAccountsPayableVoucherRecord, useAccountsPayableVoucherStore } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { usePurchaseOrderStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrder";
import { usePurchaseRequestStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequest";

import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { getJournalVoucherNotReleasedMessage } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherCopyFromData";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import toast from "react-hot-toast";
import {
  getPettyCashReplenishmentReference,
  getRevolvingFundReplenishmentReference,
  getCashAdvanceReference,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import {
  usePettyCashWorkflowSource,
  useRevolvingFundWorkflowSource,
  useCashAdvanceWorkflowJournal,
  useDisbursementVoucherLinkedReferences,
} from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherWorkflowSources";

import {
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";

import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";

import {
  RevolvingFundReplenishmentAddLink,
  getRevolvingFundReplenishmentViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";

import { getRevolvingFundViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";

export function DisbursementVoucherActionPage({ mode }: { mode: DisbursementVoucherActionMode }) {
  return (
    <Suspense fallback={<DisbursementVoucherActionSkeleton />}>
      <DisbursementVoucherActionInner mode={mode} />
    </Suspense>
  );
}
function DisbursementVoucherActionInner({ mode }: { mode: DisbursementVoucherActionMode }) {
  const voucherAction = useDisbursementVoucherActionPage(mode);
  if (voucherAction.isRecordMissing) {
    return <DisbursementVoucherNotFound />;
  }
  return (
    <>
      <DisbursementVoucherActionShell voucherAction={voucherAction}>
        <DisbursementVoucherActionContent voucherAction={voucherAction} />
      </DisbursementVoucherActionShell>
      <DisbursementVoucherActionDialogs voucherAction={voucherAction} />
      <CashAdvanceDuplicateReleaseDialog
        conflict={voucherAction.cashAdvanceReleaseGuard.conflict}
        onCancel={voucherAction.cashAdvanceReleaseGuard.cancel}
        onConfirm={voucherAction.cashAdvanceReleaseGuard.confirm}
      />
    </>
  );
}
function DisbursementVoucherActionShell({
  children,
  voucherAction,
}: {
  children: ReactNode;
  voucherAction: DisbursementVoucherActionPageState;
}) {
  if (voucherAction.isReadonly) {
    return <section className="grid min-w-0 gap-5">{children}</section>;
  }
  return (
    <form className="grid min-w-0 gap-5" onSubmit={voucherAction.handleSubmit}>
      {children}
    </form>
  );
}
function DisbursementVoucherActionContent({ voucherAction }: { voucherAction: DisbursementVoucherActionPageState }) {
  const { approvalHistory, auditTrail } = useDisbursementVoucherApprovalAudit(voucherAction.existingVoucher);
  // Check release is recorded on saved vouchers only (view mode), from the header action menu.
  const checkRelease = useDisbursementVoucherCheckRelease(
    voucherAction.isReadonly ? voucherAction.existingVoucher?.id : undefined,
    voucherAction.values.partyName,
  );
  const checkMenuItems = getDisbursementVoucherCheckMenuItems(checkRelease);
  const saveConfirmation = useWorkflowSaveConfirmation({ moduleCode: "DV", amount: Number(voucherAction.values.amount) || 0, documentLabel: "disbursement voucher" });
  const router = useRouter();
  const pettyCashSource = usePettyCashWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourcePcrId);
  const revolvingFundSource = useRevolvingFundWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourceRfrId);
  const resolvedReferenceRows = useDisbursementVoucherReferenceRows(voucherAction.values);
  const requestForPaymentSource = useRequestForPaymentVoucherSource({
    sourceModule: voucherAction.values.sourceModule,
    voucherReferenceNo: voucherAction.values.voucherReferenceNo,
    sourceRfpId: voucherAction.sourceRfpId,
  });
  const linkedJournal = useCashAdvanceWorkflowJournal("DV", voucherAction.existingVoucher?.id ?? "");
  const hasApprovalSetup = useHasActiveApprovalWorkflow("DV");
  const isPettyCashFlow = Boolean(voucherAction.sourcePcrId || getPettyCashReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isRevolvingFundFlow = Boolean(voucherAction.sourceRfrId || getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isReimbursement = voucherAction.values.sourceModule === "CASH_ADVANCE_REIMBURSEMENT";
  const isCashAdvanceRelease = !isReimbursement && Boolean(voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo));
  const copiedProcessSources = getCopiedCashAdvanceVoucherSources(voucherAction.values.lineEntries, voucherAction.values.cashAdvanceReimbursementId);
  const cashAdvanceProcess = useCashAdvanceProcessTracker({
    documentType: "DV", documentId: voucherAction.existingVoucher?.id,
    documentNo: voucherAction.values.voucherNo,
    copiedSources: voucherAction.isReadonly ? undefined : copiedProcessSources,
  });
  const hasCashAdvanceSummary = cashAdvanceProcess.sources.length > 0;
  const isCashAdvanceFlow = isCashAdvanceRelease || isReimbursement || hasCashAdvanceSummary;
  const apvRecords = useAccountsPayableVoucherStore((state) => state.records);
  const purchaseOrders = usePurchaseOrderStore((state) => state.orders);
  const purchaseRequests = usePurchaseRequestStore((state) => state.requests);
  const paymentDetailKind = getPaymentTypeDetailKind(voucherAction.values.paymentMethod, voucherAction.selectedPaymentTypeRecord);
  const requiresBankInformation = paymentDetailKind !== "" && paymentDetailKind !== "cash";
  const voucherReferenceNumbers = voucherAction.values.voucherReferenceNo
    .split(/[;,]/)
    .map((reference) => reference.trim())
    .filter(Boolean);
  // The copied APV is the line link (one source module per voucher).
  const persistedApvId = voucherAction.existingVoucher?.lineEntries.find((entry) => entry.source?.accountsPayableVoucherId)?.source?.accountsPayableVoucherId;
  const linkedApvId = voucherAction.sourceApvId || persistedApvId;
  const sourceApvRecord = linkedApvId
    ? voucherAction.copyFromRecords.find(
        (record) => record.source === "Accounts Payable Voucher" && record.id.endsWith(`:${linkedApvId}`),
      )
    : undefined;
  const sourceApvReference = sourceApvRecord?.sourceNo ? `APV:${sourceApvRecord.sourceNo}` : "";
  const ownReferenceNumbers = [voucherAction.values.voucherNo, voucherAction.values.transactionId]
    .map((number) => number.trim().toUpperCase())
    .filter(Boolean);
  const linkedReferenceNumbers =
    sourceApvReference && !voucherReferenceNumbers.some((reference) => reference.toLowerCase() === sourceApvReference.toLowerCase())
      ? [...voucherReferenceNumbers, sourceApvReference]
      : voucherReferenceNumbers;
  const fallbackSourceModule = getPaymentVoucherSourceModuleLabel(voucherAction.values.sourceModule) || undefined;
  const referenceRows: ModuleReferenceRow[] = linkedReferenceNumbers.filter((reference) => {
    const normalized = reference.toUpperCase();
    return !ownReferenceNumbers.some((number) => normalized === number || normalized === `DV:${number}`);
  }).map((reference) => {
    const separatorIndex = reference.indexOf(":");
    const sourcePrefix = separatorIndex >= 0 ? reference.slice(0, separatorIndex).trim() : "";
    const moduleRefNo = separatorIndex >= 0 ? reference.slice(separatorIndex + 1).trim() : reference;
    const sourceRecord = voucherAction.copyFromRecords.find(
      (record) =>
        record.sourceNo?.trim().toLowerCase() === moduleRefNo.toLowerCase() &&
        (sourcePrefix !== AccountsPayableVoucherModuleCode || record.source === "Accounts Payable Voucher"),
    );
    const linkedReference = resolvedReferenceRows.find((row) => row.moduleRefNo.trim().toLowerCase() === reference.toLowerCase());
    const workflowPcr = pettyCashSource.data?.pcr;
    const pcrHref = sourcePrefix.toUpperCase() === ModuleScopePcr
      ? linkedReference?.href ?? (workflowPcr?.no.trim().toLowerCase() === moduleRefNo.toLowerCase()
        ? getPettyCashReplenishmentViewLink(workflowPcr.id)
        : undefined)
      : undefined;
    return {
      moduleRefNo,
      href: linkedReference?.href ?? pcrHref,
      sourceModule: sourceRecord?.source ?? linkedReference?.sourceModule ?? (sourcePrefix === AccountsPayableVoucherModuleCode ? "Accounts Payable Voucher" : fallbackSourceModule),
      referenceDate: sourceRecord?.documentDate || linkedReference?.referenceDate || "-",
    };
  });
  const referencedApvNo =
    sourceApvRecord?.sourceNo ??
    voucherReferenceNumbers.find((reference) => reference.toUpperCase().startsWith("APV:"))?.slice(4);
  const cachedLinkedApv = apvRecords.find(
    (record) =>
      record.id === linkedApvId ||
      (Boolean(referencedApvNo) && record.transactionNo.trim().toLowerCase() === referencedApvNo?.trim().toLowerCase()) ||
      referenceMatches(voucherAction.values.voucherReferenceNo, record.transactionNo) ||
      referenceMatches(voucherAction.values.invoiceReferenceNo, record.transactionNo),
  );
  const linkedApvQuery = useAccountsPayableVoucherRecord(linkedApvId || cachedLinkedApv?.id);
  const linkedApv = linkedApvQuery.data ?? cachedLinkedApv;
  const apvDocumentNo = linkedApv?.transactionNo ?? referencedApvNo;
  const linkedPurchaseOrder = linkedApv
    ? purchaseOrders.find(
        (order) =>
          referenceMatches(linkedApv.referenceNo, order.transNo) ||
          referenceMatches(linkedApv.referenceNo, order.id) ||
          linkedApv.expenseLines.some(
            (line) => referenceMatches(line.referenceNo, order.transNo) || referenceMatches(line.referenceNo, order.id),
          ),
      )
    : undefined;
  const linkedPurchaseRequest = linkedPurchaseOrder
    ? purchaseRequests.find(
        (request) =>
          request.id === linkedPurchaseOrder.purchaseRequestId ||
          request.transNo.trim().toLowerCase() === linkedPurchaseOrder.prNo.trim().toLowerCase(),
      )
    : undefined;
  const hasPurchaseWorkflowSource = Boolean(
    voucherAction.sourceApvId ||
    persistedApvId ||
    voucherAction.sourceApvNo ||
    referencedApvNo ||
    voucherAction.sourcePurchaseOrderId ||
    voucherAction.sourcePurchaseOrderNo ||
    voucherAction.sourcePurchaseRequestId ||
    voucherAction.sourcePurchaseRequestNo ||
    voucherAction.values.sourceModule === "ACCOUNTS_PAYABLE_VOUCHER",
  );
  const addLinkedReference = (row: ModuleReferenceRow) => {
    const existing = referenceRows.find(
      (current) =>
        current.sourceModule === row.sourceModule &&
        current.moduleRefNo.trim().toLowerCase() === row.moduleRefNo.trim().toLowerCase(),
    );
    if (!existing) {
      referenceRows.push(row);
      return;
    }
    // The row built from the reference text has no link; give it the resolved document's link and date.
    if (!existing.onView) existing.href ??= row.href;
    if (!existing.referenceDate || existing.referenceDate === "-") existing.referenceDate = row.referenceDate;
  };
  if (linkedApv) {
    addLinkedReference({
      moduleRefNo: linkedApv.transactionNo,
      sourceModule: "Accounts Payable Voucher",
      referenceDate: formatTransactionDisplayDate(linkedApv.documentDate),
      href: `${AccountsPayableVoucherHref}/view/${linkedApv.id}`,
    });
  }
  if (linkedPurchaseOrder) {
    addLinkedReference({
      moduleRefNo: linkedPurchaseOrder.transNo,
      sourceModule: "Purchase Order",
      referenceDate: formatTransactionDisplayDate(linkedPurchaseOrder.documentDate),
      href: `${PurchaseOrderHref}/view/${linkedPurchaseOrder.id}`,
    });
  }
  if (linkedPurchaseRequest) {
    addLinkedReference({
      moduleRefNo: linkedPurchaseRequest.transNo,
      sourceModule: "Purchase Request",
      referenceDate: formatTransactionDisplayDate(linkedPurchaseRequest.prDate),
      href: `${PurchaseRequestHref}/view/${linkedPurchaseRequest.id}`,
    });
  }
  // A fund establishment/increase links by fundId only (no reference text): add its row with the
  // fund's creation date and a View that opens the fund.
  const fundReference = useFundReferenceRow(voucherAction.values.fundId, referenceRows);
  const linkedReferences = useDisbursementVoucherLinkedReferences({
    sourceDocument: { type: "DV", id: voucherAction.existingVoucher?.id },
    referenceText: voucherAction.values.voucherReferenceNo,
    currentDocumentNo: voucherAction.values.voucherNo,
    isReimbursement,
    rows: fundReference.rows,
  });
  async function handleCreateJournal() {
    if (voucherAction.isSubmitting) return;
    const journalStatus = hasApprovalSetup ? DisbursementVoucherStatuses.ForApproval : DisbursementVoucherStatuses.Posted;
    if (!voucherAction.isReadonly && !voucherAction.validateDisbursementVoucherSubmit(journalStatus)) return;
    if (!voucherAction.isReadonly && !(await saveConfirmation.confirm())) return;
    const savedVoucher = voucherAction.isReadonly
      ? voucherAction.existingVoucher
      : await voucherAction.saveForWorkflow(journalStatus);
    if (!savedVoucher) return;
    const query = new URLSearchParams({ sourceVoucherKind: "DV", sourceVoucherId: savedVoucher.id, sourceVoucherNo: savedVoucher.voucherNo });
    const nextHref = `${JournalVoucherHref}/add?${query}`;
    if (savedVoucher.status === DisbursementVoucherStatuses.ForApproval) {
      if (!voucherAction.isReadonly) router.replace(getDisbursementVoucherViewLink(savedVoucher.id));
      showApprovalRequiredToast({ moduleCode: "DV", moduleLabel: "Disbursement Voucher", documentNo: savedVoucher.voucherNo,
        referenceId: savedVoucher.id, returnTo: nextHref, navigate: router.push });
      return;
    }
    if (savedVoucher.status !== DisbursementVoucherStatuses.Posted) {
      toast.error("The Disbursement Voucher must be posted before continuing to JV.");
      router.push(getDisbursementVoucherViewLink(savedVoucher.id));
      return;
    }
    // Liquidation needs the release: every check on this DV must be released first.
    // A user who can release checks is asked to release them here, then continues to JV.
    const settlement = cashAdvanceProcess.source?.id ? (await cashAdvanceProcess.summary.refetch()).data : undefined;
    if (settlement?.awaitingCheckReleaseDocuments?.some((document) => document.type === "DV" && document.documentId === savedVoucher.id)) {
      if (await checkRelease.releaseAllForJournal(savedVoucher.id)) {
        router.push(nextHref);
        return;
      }
      toast.error(getJournalVoucherNotReleasedMessage([savedVoucher.voucherNo]));
      if (!voucherAction.isReadonly) router.replace(getDisbursementVoucherViewLink(savedVoucher.id));
      return;
    }
    router.push(nextHref);
  }

  // A reimbursement DV is the last CA step, so its checks are released right after a posted save.
  async function handleConfirmSubmit(approveNow = false) {
    if (!isReimbursement) {
      await voucherAction.confirmDisbursementVoucherSubmit(undefined, true, approveNow);
      return;
    }
    const savedVoucher = await voucherAction.confirmDisbursementVoucherSubmit(undefined, false, approveNow);
    if (!savedVoucher) return;
    if (savedVoucher.status === DisbursementVoucherStatuses.Posted) await checkRelease.releaseAllForJournal(savedVoucher.id);
    router.push(voucherAction.returnLink);
  }

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === "DV") return;
    if (step.code === AccountsPayableVoucherModuleCode && !step.href) return;
    if (!step.href) return;
    if (!voucherAction.isReadonly && !(await saveConfirmation.confirm())) return;
    const savedDv = voucherAction.isReadonly
      ? voucherAction.existingVoucher
      : await voucherAction.saveForWorkflow();
    if (!savedDv) return;
    const target = new URL(step.href, window.location.origin);
    target.searchParams.set("workflowDvId", savedDv.id);
    target.searchParams.set("workflowDvNo", savedDv.voucherNo);
    const apvId = linkedApv?.id ?? linkedApvId;
    if (apvId) target.searchParams.set("workflowApvId", apvId);
    if (apvDocumentNo) target.searchParams.set("workflowApvNo", apvDocumentNo);
    if (voucherAction.sourcePurchaseOrderNo) target.searchParams.set("workflowPurchaseOrderNo", voucherAction.sourcePurchaseOrderNo);
    if (voucherAction.sourcePurchaseRequestNo) target.searchParams.set("workflowPurchaseRequestNo", voucherAction.sourcePurchaseRequestNo);
    router.push(`${target.pathname}${target.search}`);
  }
  return (
    <>
      <DisbursementVoucherActionHeader
        approvalAmount={Number(voucherAction.values.amount) || 0}
        copyFromRecords={voucherAction.copyFromRecords}
        isCopyFromLoading={voucherAction.isCopyFromLoading}
        copyFromSources={DisbursementVoucherCopySources}
        partyName={voucherAction.values.partyName}
        hasDiscardableChanges={voucherAction.hasDiscardableChanges}
        mode={voucherAction.isReadonly ? "view" : voucherAction.mode}
        isSubmitting={voucherAction.isSubmitting}
        pendingSubmitStatus={voucherAction.pendingSubmitStatus}
        returnLink={voucherAction.returnLink}
        transaction={voucherAction.selectedTransaction}
        voucher={voucherAction.existingVoucher}
        onBack={voucherAction.saveDraft}
        onDiscard={voucherAction.discardDraft}
        onCancelSubmit={voucherAction.cancelDisbursementVoucherSubmit}
        onConfirmSubmit={(approveNow) => void handleConfirmSubmit(approveNow)}
        onCopyFrom={voucherAction.handleCopyFrom}
        onCopyFromOpen={voucherAction.refreshCopyFromRecords}
        onCopyFromRefresh={voucherAction.refreshCopyFromRecords}
        onPreview={() => voucherAction.setIsReportPreviewOpen(true)}
        onSaveDraft={() => voucherAction.requestDisbursementVoucherSubmit(DisbursementVoucherStatuses.Draft)}
        onSubmit={() => voucherAction.handleSubmit()}
        onSubmitForApproval={() => voucherAction.requestDisbursementVoucherSubmit(DisbursementVoucherStatuses.ForApproval)}
        viewActions={checkMenuItems.length > 0 ? (
          <ModuleActionMenu items={checkMenuItems} label={`More actions for disbursement voucher ${voucherAction.values.voucherNo}`} />
        ) : null}
      />
      <DisbursementVoucherCheckActionDialog state={checkRelease} />
      <WorkflowSaveConfirmDialog dialog={saveConfirmation.dialog} />
      {isRevolvingFundFlow ? (
        <RevolvingFundWorkflowTracker
          currentStep="DV"
          rf={revolvingFundSource.data?.rf}
          rfr={revolvingFundSource.data?.rfr ?? { no: getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo) }}
          paymentNo={voucherAction.values.voucherNo}
        />
      ) : isPettyCashFlow ? (
        <PettyCashWorkflowTracker
          currentStep="DV"
          pcv={pettyCashSource.data?.pcv}
          pcr={pettyCashSource.data?.pcr ?? { no: getPettyCashReplenishmentReference(voucherAction.values.voucherReferenceNo) }}
          paymentNo={voucherAction.values.voucherNo}
        />
      ) : requestForPaymentSource.data ? (
        <ModuleTransactionTracker
          currentStep="DV"
          steps={[
            ...createRequestForPaymentSourceSteps(requestForPaymentSource.data.formValues?.items ?? []),
            {
              code: "RFP",
              label: "Request for Payment",
              documentNo: requestForPaymentSource.data.transactionNo,
              href: getRequestForPaymentViewLink(requestForPaymentSource.data.id),
            },
            {
              code: "DV",
              label: "Disbursement Voucher",
              documentNo: voucherAction.values.voucherNo || undefined,
              href: voucherAction.existingVoucher?.id ? getDisbursementVoucherViewLink(voucherAction.existingVoucher.id) : undefined,
            },
          ]}
        />
      ) : (voucherAction.isReadonly || isCashAdvanceFlow) && (isCashAdvanceFlow || !hasPurchaseWorkflowSource) ? (
        <DisbursementVoucherProcessTracker
          tracker={cashAdvanceProcess}
          documentId={voucherAction.existingVoucher?.id}
          voucherNo={voucherAction.values.voucherNo}
          copiedSources={voucherAction.isReadonly ? undefined : copiedProcessSources}
          onCreateJournal={(isCashAdvanceRelease || cashAdvanceProcess.source?.role === "ADVANCE_RELEASE") && !voucherAction.isSubmitting && !linkedJournal.isLoading && !linkedJournal.isError && !linkedJournal.data ? () => void handleCreateJournal() : undefined}
        />
      ) : hasPurchaseWorkflowSource ? (
      <ModuleTransactionTracker
        currentStep="DV"
        onStepClick={handleTrackerStepClick}
        steps={[
          {
            code: "PR",
            label: "Purchase Request",
            documentNo: linkedPurchaseRequest?.transNo || voucherAction.sourcePurchaseRequestNo || undefined,
            href: linkedPurchaseRequest
              ? `${PurchaseRequestHref}/view/${linkedPurchaseRequest.id}`
              : voucherAction.sourcePurchaseRequestId
                ? `${PurchaseRequestHref}/view/${voucherAction.sourcePurchaseRequestId}`
              : undefined,
          },
          {
            code: "PO",
            label: "Purchase Order",
            documentNo: linkedPurchaseOrder?.transNo || voucherAction.sourcePurchaseOrderNo || undefined,
            href: linkedPurchaseOrder
              ? `${PurchaseOrderHref}/view/${linkedPurchaseOrder.id}`
              : voucherAction.sourcePurchaseOrderId
                ? `${PurchaseOrderHref}/view/${voucherAction.sourcePurchaseOrderId}`
              : undefined,
          },
          {
            code: AccountsPayableVoucherModuleCode,
            label: "AP Voucher",
            documentNo: apvDocumentNo || voucherAction.sourceApvNo || undefined,
            href: linkedApv?.id || linkedApvId
              ? `${AccountsPayableVoucherHref}/view/${linkedApv?.id ?? linkedApvId}`
              : undefined,
          },
          {
            code: "DV",
            label: "Disbursement Voucher",
            documentNo: voucherAction.values.voucherNo || undefined,
            href: voucherAction.existingVoucher?.id
              ? getDisbursementVoucherViewLink(voucherAction.existingVoucher.id)
              : undefined,
          },
        ]}
      />
      ) : null}
      <DisbursementVoucherDetailsFields
        isCopyLocked={Boolean(
          linkedApvId ||
          (voucherAction.values.sourceModule && voucherAction.values.lineEntries.some((entry) => Boolean(entry.source)))
        )}
        bankInformation={requiresBankInformation ? (
          <DisbursementVoucherBankInformationFields
            bankAccounts={voucherAction.bankAccounts}
            canAddBankAccount={voucherAction.bankAccountsStore.permissions.canCreate}
            errors={voucherAction.errors}
            isMultiCheckNumber={Boolean(voucherAction.values.paymentDetails.isMultiCheckNumber)}
            isReadonly={voucherAction.isReadonly}
            paymentType={voucherAction.values.paymentMethod}
            paymentTypeRecord={voucherAction.selectedPaymentTypeRecord}
            paymentTypeRecords={voucherAction.paymentTypeRecords}
            values={voucherAction.values}
            onOpenBankAccountDrawer={() => voucherAction.setIsBankAccountsDrawerOpen(true)}
            onUpdateBankAccount={voucherAction.handleBankAccountChange}
            onUpdatePaymentDetails={voucherAction.updatePaymentDetails}
          />
        ) : undefined}
        canAddPartyName={voucherAction.partyStore.permissions.canCreate}
        canAddPaymentType={voucherAction.paymentTypeStore.permissions.canCreate}
        canAddProjectName={voucherAction.projectStore.permissions.canCreate}
        currencyOptions={voucherAction.currencyOptions}
        errors={voucherAction.errors}
        isExchangeRateLoading={voucherAction.isExchangeRateLoading}
        isReadonly={voucherAction.isReadonly}
        isTransactionNumberReadonly={voucherAction.isTransactionNumberReadonly}
        partyOptions={voucherAction.partyOptions}
        paymentTypeOptions={voucherAction.paymentTypeOptions}
        paymentTypeRecords={voucherAction.paymentTypeRecords}
        projectOptions={voucherAction.projectOptions}
        values={voucherAction.values}
        onOpenPartyNameDrawer={() => voucherAction.setIsPartyNameDrawerOpen(true)}
        onOpenPaymentTypeDrawer={() => voucherAction.setIsPaymentTypeDrawerOpen(true)}
        onOpenProjectNameDrawer={() => voucherAction.setIsProjectNameDrawerOpen(true)}
        onCurrencyChange={voucherAction.handleCurrencyChange}
        onPartyChange={voucherAction.handlePartyChange}
        onPaymentTypeChange={voucherAction.handlePaymentTypeChange}
        onUpdateField={voucherAction.updateField}
      />
      <CashAdvanceVoucherSummarySection tracker={cashAdvanceProcess} documentType="DV" documentId={voucherAction.existingVoucher?.id} status={voucherAction.values.status} entries={voucherAction.values.lineEntries} />
      <DisbursementVoucherLinkedReferenceTable
        linkedReferences={linkedReferences}
        rowNumberColumnWidth={48}
        number={hasCashAdvanceSummary ? 4 : 3}
        collapsible
        matchDataEntrySizing
      />
      {fundReference.fund && fundReference.isDrawerOpen ? (
        <FundsDrawer
          mode="view"
          record={fundReference.fund}
          branchUnitId={fundReference.fund.branchUnitId}
          onClose={fundReference.closeDrawer}
          onSaved={() => undefined}
        />
      ) : null}
      <DisbursementVoucherEntrySection
        sectionOffset={hasCashAdvanceSummary ? 1 : 0}
        isCashAdvanceFlow={isCashAdvanceFlow || Boolean(voucherAction.values.fundId)}
        fundId={voucherAction.values.fundId}
        reimbursementJournalNo={linkedReferences.reimbursementJournalNo}
        reimbursementRemarks={isReimbursement && !voucherAction.isReadonly ? voucherAction.values.remarks : undefined}
        currency={voucherAction.values.currency}
        bankAccount={voucherAction.selectedBankAccount}
        canAddDisbursementType={voucherAction.defaultAccountStore.permissions.canCreate}
        canAddPartyName={voucherAction.partyStore.permissions.canCreate}
        canAddResponsibilityCenter={voucherAction.responsibilityCenterStore.permissions.canCreate}
        chartAccountOptions={voucherAction.chartAccountOptions}
        defaultAccounts={voucherAction.defaultAccounts}
        entries={voucherAction.values.lineEntries}
        errors={voucherAction.errors}
        isMultiCheckNumber={Boolean(voucherAction.values.paymentDetails.isMultiCheckNumber)}
        isReadonly={voucherAction.isReadonly}
        partyCode={voucherAction.values.partyCode}
        partyName={voucherAction.values.partyName}
        paymentMethod={voucherAction.values.paymentMethod}
        paymentTypeRecord={voucherAction.selectedPaymentTypeRecord}
        partyOptions={voucherAction.partyOptions}
        responsibilityCenterOptions={voucherAction.responsibilityCenterOptions}
        totalCredit={voucherAction.totalCredit}
        totalDebit={voucherAction.totalDebit}
        onAddEntries={voucherAction.handleAddEntries}
        onAddDisbursementType={() => voucherAction.setIsDisbursementTypeDrawerOpen(true)}
        onAddPartyName={() => voucherAction.setIsPartyNameDrawerOpen(true)}
        onAddResponsibilityCenter={voucherAction.handleOpenResponsibilityCenterDrawer}
        onClearEntries={voucherAction.handleClearEntries}
        onDuplicateEntry={voucherAction.handleDuplicateEntry}
        onInsertEntry={voucherAction.handleInsertEntry}
        onMoveEntry={voucherAction.handleMoveEntry}
        onRemoveEntry={voucherAction.handleRemoveEntry}
        onReplaceEntries={voucherAction.handleReplaceLineEntries}
        onUpdateEntry={voucherAction.handleUpdateEntry}
        onUpdateEntryFields={voucherAction.handleUpdateEntryFields}
      />
      <TransactionSection
        number={hasCashAdvanceSummary ? 7 : isCashAdvanceFlow || voucherAction.values.fundId ? 6 : 7}
        title="Attachments, Approval & Audit"
        collapsible
        flush
      >
        <ModuleApprovalAuditPanel
          compact
          layout="three-column"
          moduleName="Disbursement Voucher"
          recordId={voucherAction.existingVoucher?.id}
          isUnsaved={!voucherAction.existingVoucher?.id}
          approvalHistory={approvalHistory}
          auditTrail={auditTrail}
          attachments={
          <DisbursementVoucherFileAttachmentFields
            attachments={voucherAction.values.attachments}
            isReadonly={voucherAction.isReadonly}
            onAttachmentsChange={(attachments) => voucherAction.updateField("attachments", attachments)}
          />
          }
        />
      </TransactionSection>
    </>
  );
}
function DisbursementVoucherActionDialogs({ voucherAction }: { voucherAction: DisbursementVoucherActionPageState }) {
  return (
    <>
      <DisbursementVoucherReportPreview
        isOpen={voucherAction.isReportPreviewOpen}
        values={voucherAction.values}
        onClose={() => voucherAction.setIsReportPreviewOpen(false)}
      />
      <PaymentTypeDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isPaymentTypeDrawerOpen}
        mode="add"
        onClose={() => voucherAction.setIsPaymentTypeDrawerOpen(false)}
      />
      <BankAccountsDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isBankAccountsDrawerOpen}
        mode="add"
        onClose={() => voucherAction.setIsBankAccountsDrawerOpen(false)}
        onSaved={(bank) => voucherAction.handleBankAccountChange(bank.accountCode, bank)}
      />
      <PartiesDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isPartyNameDrawerOpen}
        isPending={voucherAction.partyStore.isMutating}
        records={voucherAction.partyStore.records}
        title="Add Party Name"
        onAddRecord={voucherAction.partyStore.addRecord}
        onClose={() => voucherAction.setIsPartyNameDrawerOpen(false)}
        onCreateParty={voucherAction.handleCreateParty}
      />
      <ProjectMaintenanceDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isProjectNameDrawerOpen}
        mode="add"
        onClose={() => voucherAction.setIsProjectNameDrawerOpen(false)}
        onSaved={(project) => {
          voucherAction.updateField("projectCode", project.projectCode);
          voucherAction.updateField("costCenter", project.projectCode);
          voucherAction.updateField("projectName", project.projectName);
        }}
      />
      <ResponsibilityCenterDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={voucherAction.handleCloseResponsibilityCenterDrawer}
        onSaved={voucherAction.handleCreateResponsibilityCenter}
      />
      <DisbursementTypeDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isDisbursementTypeDrawerOpen}
        kind="disbursement"
        mode="add"
        permissions={voucherAction.defaultAccountStore.permissions}
        onClose={() => voucherAction.setIsDisbursementTypeDrawerOpen(false)}
      />
    </>
  );
}
function referenceMatches(references: string | null | undefined, candidate: string): boolean {
  const normalizedCandidate = candidate.trim().toLowerCase();
  if (!normalizedCandidate || !references) return false;
  return references.split(/[;,]/).some((reference) => {
    const normalizedReference = reference.trim().toLowerCase();
    return normalizedReference === normalizedCandidate || normalizedReference.endsWith(`:${normalizedCandidate}`);
  });
}
function DisbursementVoucherActionSkeleton() {
  return (
    <section className="grid gap-5 p-6">
      <AppSkeletonCard className="grid gap-3 rounded-lg p-5">
        <AppSkeleton className="h-4 w-40" />
        <AppSkeleton className="h-7 w-80 max-w-full" />
        <AppSkeleton className="h-4 w-full max-w-2xl" />
      </AppSkeletonCard>
      <AppSkeletonCard className="grid gap-4 rounded-lg p-5">
        <AppSkeleton className="h-10 w-full" />
        <AppSkeleton className="h-80 w-full rounded-lg" />
      </AppSkeletonCard>
    </section>
  );
}

function DisbursementVoucherLinkedReferenceTable({
  linkedReferences: { mergedRows, isLoading, isError, hasLinkedRows, retry },
  emptyState,
  ...props
}: Omit<ComponentProps<typeof ModuleReferenceTable>, "rows"> & {
  linkedReferences: ReturnType<typeof useDisbursementVoucherLinkedReferences>;
}) {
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
          emptyState={mergedRows.length === 0 ? emptyState : undefined}
          rows={mergedRows}
          showAmount={hasLinkedRows || props.showAmount || mergedRows.some((row) => row.amount)}
        />
      ) : null}
    </>
  );
}

function PettyCashWorkflowTracker({
  currentStep,
  pcv,
  pcr,
  canCreateReplenishment = false,
  canCreatePayment = false,
  paymentNo,
  payment,
  journalEntryNo,
  onStepClick,
  onCreatePayment,
}: {
  currentStep: "PCV" | typeof ModuleScopePcr | "DV" | "CV";
  pcv?: DisbursementVoucherWorkflowDocument;
  pcr?: DisbursementVoucherWorkflowDocument;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  paymentNo?: string;
  payment?: DisbursementVoucherWorkflowDocument & { kind: "CV" | "DV" };
  journalEntryNo?: string | null;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
  onCreatePayment?: (kind: "CV" | "DV") => void;
}) {
  const pcrSource = pcv?.id ? new URLSearchParams({ sourcePcvId: pcv.id, ...(pcv.no ? { sourcePcvNo: pcv.no } : {}) }) : null;
  const paymentSource = pcr?.id ? new URLSearchParams({ sourcePcrId: pcr.id, ...(pcr.no ? { sourcePcrNo: pcr.no } : {}) }) : null;
  const pcrAddHref = pcrSource ? `${PettyCashReplenishmentAddLink}?${pcrSource}` : undefined;
  const dvAddHref = paymentSource ? `${DisbursementVoucherAddLink}?${paymentSource}` : undefined;
  const cvAddHref = paymentSource ? `${CashVoucherAddLink}?${paymentSource}` : undefined;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : (payment?.kind ?? "DV/CV");
  const paymentHref = payment?.id
    ? payment.kind === "CV"
      ? getCashVoucherViewLink(payment.id)
      : getDisbursementVoucherViewLink(payment.id)
    : canCreatePayment
      ? (dvAddHref ?? DisbursementVoucherAddLink)
      : undefined;

  return (
    <ModuleTransactionTracker
      label="Petty cash workflow"
      currentStep={currentStep}
      onStepClick={
        onStepClick || onCreatePayment
          ? (step) => {
              if ((step.code === "DV" || step.code === "CV") && canCreatePayment && !payment?.id && onCreatePayment) {
                onCreatePayment(step.code);
                return;
              }
              onStepClick?.(step);
            }
          : undefined
      }
      steps={[
        {
          code: "PCV",
          label: "Petty Cash Voucher",
          documentNo: pcv?.no,
          href: currentStep !== "PCV" && pcv?.id ? getPettyCashVoucherViewLink(pcv.id) : undefined,
        },
        {
          code: ModuleScopePcr,
          label: "Petty Cash Replenishment",
          documentNo: pcr?.no,
          href:
            currentStep !== ModuleScopePcr && pcr?.id
              ? getPettyCashReplenishmentViewLink(pcr.id)
              : canCreateReplenishment
                ? (pcrAddHref ?? PettyCashReplenishmentAddLink)
                : undefined,
        },
        ...(paymentStep === "DV/CV"
          ? [
              { code: "DV", label: "Disbursement Voucher", href: canCreatePayment ? (dvAddHref ?? DisbursementVoucherAddLink) : undefined },
              {
                code: "CV",
                label: "Cash Voucher",
                href: canCreatePayment ? (cvAddHref ?? CashVoucherAddLink) : undefined,
                alternativeToPrevious: true,
              },
            ]
          : [
              {
                code: paymentStep,
                label: paymentStep === "DV" ? "Disbursement Voucher" : "Cash Voucher",
                documentNo: payment?.no ?? paymentNo,
                href: paymentHref,
              },
            ]),
        ...(journalEntryNo && paymentHref
          ? [{ code: "JE", label: "Journal Entry via CV/DV", documentNo: `JE No. ${journalEntryNo}`, href: paymentHref }]
          : []),
      ]}
    />
  );
}

function RevolvingFundWorkflowTracker({
  currentStep,
  rf,
  rfr,
  payment,
  paymentNo,
  canCreateReplenishment = false,
  canCreatePayment = false,
  onStepClick,
  onCreatePayment,
}: {
  currentStep: "RF" | "RFR" | "DV" | "CV";
  rf?: DisbursementVoucherWorkflowDocument;
  rfr?: DisbursementVoucherWorkflowDocument;
  payment?: DisbursementVoucherWorkflowDocument & { kind: "CV" | "DV" };
  paymentNo?: string;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
  onCreatePayment?: (kind: "CV" | "DV") => void;
}) {
  const replenishmentSource = rf?.id ? new URLSearchParams({ sourceRfId: rf.id, ...(rf.no ? { sourceRfNo: rf.no } : {}) }) : null;
  const paymentSource = rfr?.id ? new URLSearchParams({ sourceRfrId: rfr.id, ...(rfr.no ? { sourceRfrNo: rfr.no } : {}) }) : null;
  const replenishmentAddHref = replenishmentSource
    ? `${RevolvingFundReplenishmentAddLink}?${replenishmentSource}`
    : RevolvingFundReplenishmentAddLink;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : (payment?.kind ?? "DV/CV");
  const paymentHref = payment?.id
    ? payment.kind === "CV"
      ? getCashVoucherViewLink(payment.id)
      : getDisbursementVoucherViewLink(payment.id)
    : canCreatePayment
      ? `${DisbursementVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}`
      : undefined;

  return (
    <ModuleTransactionTracker
      label="Revolving fund workflow"
      currentStep={currentStep}
      onStepClick={
        onStepClick || onCreatePayment
          ? (step) => {
              if ((step.code === "DV" || step.code === "CV") && canCreatePayment && !payment?.id && onCreatePayment) {
                onCreatePayment(step.code);
                return;
              }
              onStepClick?.(step);
            }
          : undefined
      }
      steps={[
        {
          code: "RF",
          label: "Revolving Fund",
          documentNo: rf?.no,
          href: currentStep !== "RF" && rf?.id ? getRevolvingFundViewLink(rf.id) : undefined,
        },
        {
          code: "RFR",
          label: "Revolving Fund Replenishment",
          documentNo: rfr?.no,
          href:
            currentStep !== "RFR" && rfr?.id
              ? getRevolvingFundReplenishmentViewLink(rfr.id)
              : canCreateReplenishment
                ? replenishmentAddHref
                : undefined,
        },
        ...(paymentStep === "DV/CV"
          ? [
              {
                code: "DV",
                label: "Disbursement Voucher",
                href: canCreatePayment ? `${DisbursementVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined,
              },
              {
                code: "CV",
                label: "Cash Voucher",
                href: canCreatePayment ? `${CashVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined,
                alternativeToPrevious: true,
              },
            ]
          : [
              {
                code: paymentStep,
                label: paymentStep === "DV" ? "Disbursement Voucher" : "Cash Voucher",
                documentNo: payment?.no ?? paymentNo,
                href: paymentHref,
              },
            ]),
      ]}
    />
  );
}
