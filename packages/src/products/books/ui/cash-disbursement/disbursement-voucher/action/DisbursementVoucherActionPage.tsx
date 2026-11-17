"use client";
import { CashAdvanceDuplicateReleaseDialog } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceDuplicateReleaseDialog";
import { Suspense, type ReactNode, type ComponentProps } from "react";

import {
  DisbursementVoucherCopySources,
  DisbursementVoucherStatuses,
  getDisbursementVoucherViewLink,
  DisbursementVoucherAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import {
  AccountsPayableVoucherModuleCode,
  AccountsPayableVoucherHref,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { useDisbursementVoucherActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherActionPage";
import { useDisbursementVoucherApprovalAudit } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherApprovalAudit";
import { useDisbursementVoucherReferenceRows } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherReferenceRows";
import type {
  DisbursementVoucherActionMode,
  DisbursementVoucherActionPageState,
  DisbursementVoucherWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { BankMasterfileDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/project-maintenance/ProjectMaintenanceDrawer";
import { DisbursementVoucherActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherActionHeader";
import { DisbursementVoucherProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherProcessTracker";
import { DisbursementVoucherBankInformationFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherBankInformationFields";
import { getPaymentTypeDetailKind } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherPaymentFields";
import { DisbursementVoucherEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherEntrySection";
import { DisbursementVoucherDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherDetailsFields";
import { DisbursementVoucherFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherFileAttachmentFields";
import { DisbursementVoucherNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherNotFound";
import { DisbursementVoucherReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/reports/DisbursementVoucherReportPreview";
import { AppSkeleton, AppSkeletonCard } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";

import {
  type ModuleReferenceRow,
  ModuleReferenceTable,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import {
  ModuleTransactionTracker,
  type ModuleTransactionTrackerStep,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { ModuleStickyActionHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStickyActionHeader";

import {
  getPettyCashReplenishmentViewLink,
  PettyCashReplenishmentAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";

import { ModuleScopePcr } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentApprovalAudit";
import { PurchaseOrderHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { PurchaseRequestHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { useRouter } from "next/navigation";
import { useAccountsPayableVoucherRecord, useAccountsPayableVoucherStore } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { usePurchaseOrderStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrder";
import { usePurchaseRequestStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequest";

import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import toast from "react-hot-toast";
import {
  getPettyCashReplenishmentReference,
  getRevolvingFundReplenishmentReference,
  getCashAdvanceReference,
} from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import {
  usePettyCashWorkflowSource,
  useRevolvingFundWorkflowSource,
  useCashAdvanceWorkflowSource,
  useCashAdvanceWorkflowJournal,
  useDisbursementVoucherLinkedReferences,
} from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherWorkflowSources";

import {
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";

import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";

import {
  RevolvingFundReplenishmentAddLink,
  getRevolvingFundReplenishmentViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";

import { getRevolvingFundViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";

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
  const router = useRouter();
  const pettyCashSource = usePettyCashWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourcePcrId);
  const revolvingFundSource = useRevolvingFundWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourceRfrId);
  const cashAdvanceSource = useCashAdvanceWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourceCaNo, { type: "DV", id: voucherAction.existingVoucher?.id });
  const resolvedReferenceRows = useDisbursementVoucherReferenceRows(voucherAction.values);
  const linkedJournal = useCashAdvanceWorkflowJournal("DV", voucherAction.existingVoucher?.id ?? "");
  const hasApprovalSetup = useHasActiveApprovalWorkflow("DV");
  const isPettyCashFlow = Boolean(voucherAction.sourcePcrId || getPettyCashReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isRevolvingFundFlow = Boolean(voucherAction.sourceRfrId || getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isReimbursement = voucherAction.values.referenceModule === "Cash Advance Reimbursement";
  const isCashAdvanceRelease = !isReimbursement && Boolean(voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo));
  const isCashAdvanceFlow = isCashAdvanceRelease || isReimbursement;
  const apvRecords = useAccountsPayableVoucherStore((state) => state.records);
  const purchaseOrders = usePurchaseOrderStore((state) => state.orders);
  const purchaseRequests = usePurchaseRequestStore((state) => state.requests);
  const paymentDetailKind = getPaymentTypeDetailKind(voucherAction.values.paymentMethod, voucherAction.selectedPaymentTypeRecord);
  const requiresBankInformation = paymentDetailKind !== "" && paymentDetailKind !== "cash";
  const voucherReferenceNumbers = voucherAction.values.voucherReferenceNo
    .split(/[;,]/)
    .map((reference) => reference.trim())
    .filter(Boolean);
  const persistedApvId = voucherAction.existingVoucher?.referenceModule === "Accounts Payable Voucher"
    ? voucherAction.existingVoucher.referenceId
    : undefined;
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
  const fallbackSourceModule = voucherAction.values.referenceModule === "Disbursement Voucher" ? undefined : voucherAction.values.referenceModule;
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
      referenceDate: sourceRecord?.documentDate || "-",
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
    voucherAction.values.referenceModule === "Accounts Payable Voucher" ||
    voucherAction.values.referenceModule === "Purchase Order",
  );
  const addLinkedReference = (row: ModuleReferenceRow) => {
    const exists = referenceRows.some(
      (current) =>
        current.sourceModule === row.sourceModule &&
        current.moduleRefNo.trim().toLowerCase() === row.moduleRefNo.trim().toLowerCase(),
    );
    if (!exists) referenceRows.push(row);
  };
  if (linkedApv) {
    addLinkedReference({
      moduleRefNo: linkedApv.transactionNo,
      sourceModule: "Accounts Payable Voucher",
      referenceDate: formatTransactionDisplayDate(linkedApv.documentDate),
      onView: () => router.push(`${AccountsPayableVoucherHref}/view/${linkedApv.id}`),
    });
  }
  if (linkedPurchaseOrder) {
    addLinkedReference({
      moduleRefNo: linkedPurchaseOrder.transNo,
      sourceModule: "Purchase Order",
      referenceDate: formatTransactionDisplayDate(linkedPurchaseOrder.documentDate),
      onView: () => router.push(`${PurchaseOrderHref}/view/${linkedPurchaseOrder.id}`),
    });
  }
  if (linkedPurchaseRequest) {
    addLinkedReference({
      moduleRefNo: linkedPurchaseRequest.transNo,
      sourceModule: "Purchase Request",
      referenceDate: formatTransactionDisplayDate(linkedPurchaseRequest.prDate),
      onView: () => router.push(`${PurchaseRequestHref}/view/${linkedPurchaseRequest.id}`),
    });
  }
  const linkedReferences = useDisbursementVoucherLinkedReferences({
    sourceDocument: { type: "DV", id: voucherAction.existingVoucher?.id },
    referenceText: voucherAction.values.voucherReferenceNo,
    currentDocumentNo: voucherAction.values.voucherNo,
    isReimbursement,
    rows: referenceRows,
  });
  async function handleCreateJournal() {
    if (voucherAction.isSubmitting) return;
    const savedVoucher = voucherAction.isReadonly
      ? voucherAction.existingVoucher
      : await voucherAction.saveForWorkflow(hasApprovalSetup ? DisbursementVoucherStatuses.ForApproval : DisbursementVoucherStatuses.Posted);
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
    router.push(nextHref);
  }

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === "DV") return;
    if (step.code === AccountsPayableVoucherModuleCode && !step.href) return;
    if (!step.href) return;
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
      <ModuleStickyActionHeader>
      <DisbursementVoucherActionHeader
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
        onConfirmSubmit={voucherAction.confirmDisbursementVoucherSubmit}
        onCopyFrom={voucherAction.handleCopyFrom}
        onCopyFromOpen={voucherAction.refreshCopyFromRecords}
        onCopyFromRefresh={voucherAction.refreshCopyFromRecords}
        onPreview={() => voucherAction.setIsReportPreviewOpen(true)}
        onSaveDraft={() => voucherAction.requestDisbursementVoucherSubmit(DisbursementVoucherStatuses.Draft)}
        onSubmit={() => voucherAction.handleSubmit()}
        onSubmitForApproval={() => voucherAction.requestDisbursementVoucherSubmit(DisbursementVoucherStatuses.ForApproval)}
      />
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
      ) : voucherAction.isReadonly && (isCashAdvanceFlow || !hasPurchaseWorkflowSource) ? (
        <DisbursementVoucherProcessTracker
          documentId={voucherAction.existingVoucher?.id}
          voucherNo={voucherAction.values.voucherNo}
        />
      ) : !voucherAction.isReadonly && isCashAdvanceRelease ? (
        <CashAdvanceWorkflowTracker
          currentStep="DV"
          cashAdvance={cashAdvanceSource.data ?? { no: voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo) }}
          payment={{ id: voucherAction.existingVoucher?.id, no: voucherAction.values.voucherNo, kind: "DV" }}
          journalVoucher={linkedJournal.data ?? undefined}
          canCreateJournal={!voucherAction.isSubmitting && !linkedJournal.isLoading && !linkedJournal.isError && !linkedJournal.data &&
            (!voucherAction.isReadonly || voucherAction.existingVoucher?.status === DisbursementVoucherStatuses.Posted || voucherAction.existingVoucher?.status === DisbursementVoucherStatuses.ForApproval)}
          onCreateJournal={() => void handleCreateJournal()}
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
      </ModuleStickyActionHeader>
      <DisbursementVoucherDetailsFields
        isCopyLocked={Boolean(
          linkedApvId ||
          (voucherAction.values.referenceModule.trim() && voucherAction.values.lineEntries.some(
            (entry) => entry.refId?.trim() && entry.refId.trim().toUpperCase() !== voucherAction.values.voucherNo.trim().toUpperCase(),
          ))
        )}
        bankInformation={requiresBankInformation ? (
          <DisbursementVoucherBankInformationFields
            bankAccounts={voucherAction.bankAccounts}
            canAddBankAccount={voucherAction.bankMasterfileStore.permissions.canCreate}
            errors={voucherAction.errors}
            isMultiCheckNumber={Boolean(voucherAction.values.paymentDetails.isMultiCheckNumber)}
            isReadonly={voucherAction.isReadonly}
            paymentType={voucherAction.values.paymentMethod}
            paymentTypeRecord={voucherAction.selectedPaymentTypeRecord}
            paymentTypeRecords={voucherAction.paymentTypeRecords}
            values={voucherAction.values}
            onOpenBankAccountDrawer={() => voucherAction.setIsBankMasterfileDrawerOpen(true)}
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
      <DisbursementVoucherLinkedReferenceTable
        linkedReferences={linkedReferences}
        emptyMessage={isReimbursement ? "No linked Journal Voucher." : "No linked Cash Advance references."}
        rowNumberColumnWidth={48}
        number={3}
        collapsible
        matchDataEntrySizing
      />
      <DisbursementVoucherEntrySection
        isCashAdvanceFlow={isCashAdvanceFlow}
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
      <TransactionSection number={isCashAdvanceFlow ? 6 : 7} title="Attachments, Approval & Audit" collapsible flush>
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
      <BankMasterfileDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isBankMasterfileDrawerOpen}
        mode="add"
        onClose={() => voucherAction.setIsBankMasterfileDrawerOpen(false)}
        onSaved={(bank) => voucherAction.handleBankAccountChange(bank.accountCode, bank)}
      />
      <PartyManagementDrawer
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
  emptyMessage,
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
          emptyState={mergedRows.length === 0 ? (emptyState ?? <p role="status">{emptyMessage}</p>) : undefined}
          rows={mergedRows}
          showAmount={hasLinkedRows || props.showAmount}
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

function CashAdvanceWorkflowTracker({
  currentStep,
  cashAdvance,
  payment,
  journalVoucher,
  canCreatePayment = false,
  canCreateCv = canCreatePayment,
  canCreateDv = canCreatePayment,
  canCreateJournal = false,
  onCreatePayment,
  onCreateJournal,
}: {
  currentStep: "CA" | "CV" | "DV" | "JV";
  cashAdvance?: DisbursementVoucherWorkflowDocument;
  payment?: DisbursementVoucherWorkflowDocument & { kind: "CV" | "DV" };
  journalVoucher?: DisbursementVoucherWorkflowDocument;
  canCreatePayment?: boolean;
  canCreateCv?: boolean;
  canCreateDv?: boolean;
  canCreateJournal?: boolean;
  onCreatePayment?: (kind: "CV" | "DV") => void;
  onCreateJournal?: () => void;
}) {
  const router = useRouter();
  const paymentKind = currentStep === "CV" || currentStep === "DV" ? currentStep : (payment?.kind ?? "DV/CV");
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
        (canCreatePayment && onCreatePayment) || (canCreateJournal && onCreateJournal)
          ? (step) => {
              if (step.code === "JV" && canCreateJournal && onCreateJournal && !journalVoucher?.id) onCreateJournal();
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
        ...(paymentKind === "DV/CV"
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
      ]}
    />
  );
}
