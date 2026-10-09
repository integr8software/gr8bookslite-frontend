"use client";
import { useTransactionApprovalHistory } from "@/app/src/hooks/shared/approval-management/useTransactionApprovalHistory";

import { Suspense } from "react";

import type { ReactNode } from "react";
import {
  DisbursementVoucherCopySources,
  DisbursementVoucherStatuses,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { AccountsPayableVoucherModuleCode } from "@/app/src/constants/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { WorkspaceAuditLogsHref } from "@/app/src/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useDisbursementVoucherActionPage } from "@/app/src/hooks/modules/cash-disbursement/disbursement-voucher/useDisbursementVoucherActionPage";
import { useDisbursementVoucherReferenceRows } from "@/app/src/hooks/modules/cash-disbursement/disbursement-voucher/useDisbursementVoucherReferenceRows";
import type {
  DisbursementVoucherActionMode,
  DisbursementVoucherActionPageState,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { BankMasterfileDrawer } from "@/app/src/ui/modules/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { DisbursementTypeDrawer } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PaymentTypeDrawer } from "@/app/src/ui/modules/financial-maintenance/payment-type/PaymentTypeDrawer";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { DisbursementVoucherActionHeader } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherActionHeader";
import { DisbursementVoucherBankInformationFields } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherBankInformationFields";
import { getPaymentTypeDetailKind } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherPaymentFields";
import { DisbursementVoucherEntrySection } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherEntrySection";
import { DisbursementVoucherDetailsFields } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherDetailsFields";
import { DisbursementVoucherFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherFileAttachmentFields";
import { DisbursementVoucherNotFound } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherNotFound";
import { DisbursementVoucherReportPreview } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/reports/DisbursementVoucherReportPreview";
import { AppSkeleton, AppSkeletonCard } from "@/app/src/ui/shared/app/AppSkeleton";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { ModuleReferenceTable, type ModuleReferenceRow } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@/app/src/ui/shared/module/transaction-layout/ModuleTransactionTracker";
import { ModuleStickyActionHeader } from "@/app/src/ui/shared/module/layout/ModuleStickyActionHeader";
import { getDisbursementVoucherViewLink } from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getPettyCashReplenishmentViewLink } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { AccountsPayableVoucherHref } from "@/app/src/constants/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { PurchaseOrderHref } from "@/app/src/constants/modules/purchasing/purchase-order/PurchaseOrderConstants";
import { PurchaseRequestHref } from "@/app/src/constants/modules/purchasing/purchase-request/PurchaseRequestConstants";
import { useRouter } from "next/navigation";
import { useAccountsPayableVoucherStore } from "@/app/src/hooks/modules/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { usePurchaseOrderStore } from "@/app/src/hooks/modules/purchasing/purchase-order/usePurchaseOrder";
import { usePurchaseRequestStore } from "@/app/src/hooks/modules/purchasing/purchase-request/usePurchaseRequest";
import { getPettyCashReplenishmentReference, usePettyCashWorkflowSource } from "@/app/src/hooks/modules/cash-disbursement/shared/usePettyCashWorkflowSource";
import { PettyCashWorkflowTracker } from "@/app/src/ui/modules/cash-disbursement/shared/PettyCashWorkflowTracker";
import { getRevolvingFundReplenishmentReference, useRevolvingFundWorkflowSource } from "@/app/src/hooks/modules/cash-disbursement/shared/useRevolvingFundWorkflowSource";
import { RevolvingFundWorkflowTracker } from "@/app/src/ui/modules/cash-disbursement/shared/RevolvingFundWorkflowTracker";
import { getCashAdvanceReference, useCashAdvanceWorkflowSource } from "@/app/src/hooks/modules/cash-disbursement/shared/useCashAdvanceWorkflowSource";
import { CashAdvanceWorkflowTracker } from "@/app/src/ui/modules/cash-disbursement/shared/CashAdvanceWorkflowTracker";
import { useCashAdvanceWorkflowJournal } from "@/app/src/hooks/modules/cash-disbursement/shared/useCashAdvanceWorkflowJournal";
import { formatTransactionDisplayDate } from "@/app/src/utils/date.util";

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
  const router = useRouter();
  const pettyCashSource = usePettyCashWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourcePcrId);
  const revolvingFundSource = useRevolvingFundWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourceRfrId);
  const cashAdvanceSource = useCashAdvanceWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourceCaNo);
  const resolvedReferenceRows = useDisbursementVoucherReferenceRows(voucherAction.values);
  const linkedJournal = useCashAdvanceWorkflowJournal("DV", voucherAction.existingVoucher?.voucherNo ?? "");
  const isPettyCashFlow = Boolean(voucherAction.sourcePcrId || getPettyCashReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isRevolvingFundFlow = Boolean(voucherAction.sourceRfrId || getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isCashAdvanceFlow = Boolean(voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo));
  const apvRecords = useAccountsPayableVoucherStore((state) => state.records);
  const purchaseOrders = usePurchaseOrderStore((state) => state.orders);
  const purchaseRequests = usePurchaseRequestStore((state) => state.requests);
  const paymentDetailKind = getPaymentTypeDetailKind(voucherAction.values.paymentMethod, voucherAction.selectedPaymentTypeRecord);
  const requiresBankInformation = paymentDetailKind !== "" && paymentDetailKind !== "cash";
  const voucherReferenceNumbers = voucherAction.values.voucherReferenceNo
    .split(/[;,]/)
    .map((reference) => reference.trim())
    .filter(Boolean);
  const sourceApvRecord = voucherAction.sourceApvId
    ? voucherAction.copyFromRecords.find(
        (record) => record.source === "Accounts Payable Voucher" && record.id.endsWith(`:${voucherAction.sourceApvId}`),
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
    const pcrHref = sourcePrefix.toUpperCase() === "PCR"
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
  const linkedApv = apvRecords.find(
    (record) =>
      record.id === voucherAction.sourceApvId ||
      (Boolean(referencedApvNo) && record.transactionNo.trim().toLowerCase() === referencedApvNo?.trim().toLowerCase()) ||
      referenceMatches(voucherAction.values.voucherReferenceNo, record.transactionNo) ||
      referenceMatches(voucherAction.values.invoiceReferenceNo, record.transactionNo),
  );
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
  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === "DV") return;
    if (step.code === AccountsPayableVoucherModuleCode && !step.href) return;
    if (!step.href) return;
    if (!voucherAction.isReadonly && !(await voucherAction.saveForWorkflow())) return;
    const target = new URL(step.href, window.location.origin);
    const dvId = voucherAction.existingVoucher?.id ?? voucherAction.selectedTransaction?.id;
    if (dvId) target.searchParams.set("workflowDvId", dvId);
    if (voucherAction.values.voucherNo) target.searchParams.set("workflowDvNo", voucherAction.values.voucherNo);
    const apvId = linkedApv?.id ?? voucherAction.sourceApvId;
    if (apvId) target.searchParams.set("workflowApvId", apvId);
    if (apvDocumentNo) target.searchParams.set("workflowApvNo", apvDocumentNo);
    if (voucherAction.sourcePurchaseOrderNo) target.searchParams.set("workflowPurchaseOrderNo", voucherAction.sourcePurchaseOrderNo);
    if (voucherAction.sourcePurchaseRequestNo) target.searchParams.set("workflowPurchaseRequestNo", voucherAction.sourcePurchaseRequestNo);
    router.push(`${target.pathname}${target.search}`);
  }
  const auditTrailHref = `${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Disbursement Voucher")}&dateRange=all`;
  const status = voucherAction.values.status;
  const approvalHistoryQuery = useTransactionApprovalHistory("DV", voucherAction.existingVoucher?.id ?? voucherAction.selectedTransaction?.id);
  const approvalHistory = approvalHistoryQuery.isFetching && !approvalHistoryQuery.data
    ? [{ label: "Loading approval history", detail: "Please wait while approval activity loads." }]
    : approvalHistoryQuery.isError
    ? [{ label: "Approval history unavailable", detail: "Could not load approval activity. Try refreshing.", rejected: true }]
    : (() => {
        const events = (approvalHistoryQuery.data ?? [])
          .filter((event) => /Approved|Disapproved|Approval/i.test(event.label))
          .map((event) => ({
            label: event.label,
            detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
          }));
        return events.length
          ? events
          : [{ label: "No approval history", detail: "This transaction has not been submitted for approval." }];
      })();
  const disbursementVoucherRecordId = voucherAction.existingVoucher?.id ?? voucherAction.selectedTransaction?.id;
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
        onSubmit={() => voucherAction.requestDisbursementVoucherSubmit(DisbursementVoucherStatuses.ForApproval)}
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
      ) : isCashAdvanceFlow ? (
        <CashAdvanceWorkflowTracker
          currentStep="DV"
          cashAdvance={cashAdvanceSource.data ?? { no: voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo) }}
          payment={{ id: voucherAction.existingVoucher?.id, no: voucherAction.values.voucherNo, kind: "DV" }}
          journalVoucher={linkedJournal.data ?? undefined}
          canCreateJournal={voucherAction.existingVoucher?.status === "Posted" && !linkedJournal.isLoading && !linkedJournal.data}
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
            href: linkedApv?.id || voucherAction.sourceApvId
              ? `${AccountsPayableVoucherHref}/view/${linkedApv?.id ?? voucherAction.sourceApvId}`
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
      <ModuleReferenceTable rows={referenceRows} number={3} collapsible matchDataEntrySizing />
      <DisbursementVoucherEntrySection
        bankAccount={voucherAction.selectedBankAccount}
        canAddDisbursementType={voucherAction.defaultAccountStore.permissions.canCreate}
        canAddPartyName={voucherAction.partyStore.permissions.canCreate}
        canAddResponsibilityCenter={voucherAction.responsibilityCenterStore.permissions.canCreate}
        chartAccountOptions={voucherAction.chartAccountOptions}
        currencyCode={voucherAction.values.currency}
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
      <ModuleSection number={6} title="Attachments, Approval & Audit" flush collapsible>
        <ModuleApprovalAuditPanel
          compact
          layout="three-column"
          moduleName="Disbursement Voucher"
          recordId={disbursementVoucherRecordId}
          currentApprover={status === DisbursementVoucherStatuses.ForApproval ? "Pending approver" : "-"}
          approvalLevel={status === DisbursementVoucherStatuses.ForApproval ? "Level 1" : "-"}
          remarks={voucherAction.values.remarks}
          approvalHistory={approvalHistory}
          auditTrail={!disbursementVoucherRecordId ? [{ label: "Not saved", detail: "Audit events will appear after this voucher is saved." }] : undefined}
          auditTrailHref={auditTrailHref}
          attachments={
            <DisbursementVoucherFileAttachmentFields
              attachments={voucherAction.values.attachments}
              isReadonly={voucherAction.isReadonly}
              onAttachmentsChange={(attachments) => voucherAction.updateField("attachments", attachments)}
            />
          }
        />
      </ModuleSection>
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
