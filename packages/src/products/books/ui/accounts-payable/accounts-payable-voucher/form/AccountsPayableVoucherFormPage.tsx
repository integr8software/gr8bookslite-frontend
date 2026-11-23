"use client";

import {
  AccountsPayableVoucherModuleCode,
  AccountsPayableVoucherHref,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import {
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import {
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { PurchaseOrderHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { PurchaseRequestHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { useAccountsPayableVoucherFormController } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucherFormController";
import { applyAccountsPayableVoucherOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/AccountsPayableVoucherOcrMapper";
import { AccountsPayableVoucherDataEntryTables } from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/entries/AccountsPayableVoucherDataEntryTables";
import { AccountsPayableVoucherHeaderPage } from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/form/AccountsPayableVoucherHeaderPage";
import { AccountsPayableVoucherInvoiceInformationSection } from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/form/AccountsPayableVoucherInvoiceInformationSection";
import { AccountsPayableVoucherSupplierInformationSection } from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/form/AccountsPayableVoucherSupplierInformationSection";
import { AccountsPayableVoucherNotFound } from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/overview/AccountsPayableVoucherNotFound";
import { AccountsPayableVoucherReportPreview } from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/reports/AccountsPayableVoucherReportPreview";
import { TermsMaintenanceQuickAddDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/terms-maintenance/TermsMaintenanceQuickAddDialog";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/project-maintenance/ProjectMaintenanceDrawer";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";
import { PurchaseOrderPaymentScheduleModal } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/form/PurchaseOrderPaymentScheduleModal";

export function AccountsPayableVoucherFormPage() {
  const {
    page,
    audit,
    partyStore,
    canCreateParty,
    canCreateTerms,
    isPayableAccountLoading,
    isResponsibilityCenterLoading,
    partyAddTarget,
    setPartyAddTarget,
    linkedDisbursementVoucher,
    linkedCashVoucher,
    handleTrackerStepClick,
    isProjectNameDialogOpen,
    setIsProjectNameDialogOpen,
    isReportPreviewOpen,
    setIsReportPreviewOpen,
    isTermsDialogOpen,
    setIsTermsDialogOpen,
    isPaymentScheduleOpen,
    setIsPaymentScheduleOpen,
    partyRecords,
    scheduleTerms,
    defaultPayableAccounts,
    partyOptions,
    projectOptions,
    termOptions,
    auditTrailHref,
    costCenterOptions,
    referenceRows,
    partyEmptyMessage,
    refreshPartyOptions,
    termEmptyMessage,
    projectEmptyMessage,
    handleCreateParty,
    handleCreateProject,
    handleCreateTerm,
    selectParty,
    selectTerm,
    updateDocumentDate,
    updateSupplierInvoiceDate,
    selectProject,
    selectCostCenter,
  } = useAccountsPayableVoucherFormController();

  if (page.needsRecord && page.isRecordLoading) {
    return (
      <section className="grid min-h-[22rem] place-items-center rounded-md border border-darknavy/10 bg-white p-8 text-center shadow-sm shadow-darknavy/5">
        <p className="text-sm font-semibold text-darknavy/65">Loading accounts payable voucher...</p>
      </section>
    );
  }

  if (page.needsRecord && !page.existingRecord) {
    return <AccountsPayableVoucherNotFound />;
  }

  return (
    <>
      <form onSubmit={page.handleSubmit} className="grid gap-5">
        <AccountsPayableVoucherHeaderPage page={page} onPreview={() => setIsReportPreviewOpen(true)} />

        <ModuleTransactionTracker
          currentStep={AccountsPayableVoucherModuleCode}
          onStepClick={handleTrackerStepClick}
          steps={[
            {
              code: "PR",
              label: "Purchase Request",
              documentNo: page.workflowPurchaseRequestNo,
              href: page.workflowPurchaseRequestId ? `${PurchaseRequestHref}/view/${page.workflowPurchaseRequestId}` : undefined,
            },
            {
              code: "PO",
              label: "Purchase Order",
              documentNo: page.workflowPurchaseOrderNo,
              href: page.workflowPurchaseOrderId ? `${PurchaseOrderHref}/view/${page.workflowPurchaseOrderId}` : undefined,
            },
            {
              code: AccountsPayableVoucherModuleCode,
              label: "AP Voucher",
              documentNo: page.isReadonly ? page.existingRecord?.transactionNo ?? page.values.transactionNo : page.values.transactionNo,
              href: page.existingRecord?.id ? `${AccountsPayableVoucherHref}/view/${page.existingRecord.id}` : undefined,
            },
            linkedDisbursementVoucher || page.workflowDvId
              ? {
                  code: "DV",
                  label: "Disbursement Voucher",
                  documentNo: linkedDisbursementVoucher?.voucherNo || page.workflowDvNo || undefined,
                  href: getDisbursementVoucherViewLink(linkedDisbursementVoucher?.id ?? page.workflowDvId),
                }
              : linkedCashVoucher
                ? {
                    code: "CV",
                    label: "Cash Voucher",
                    documentNo: linkedCashVoucher.voucherNo,
                    href: getCashVoucherViewLink(linkedCashVoucher.id),
                  }
                : {
                    code: "PAY",
                    label: "Payment",
                    documentNo: "Choose voucher",
                    choices: [
                      {
                        code: "DV",
                        label: "Disbursement Voucher",
                        href: page.existingRecord?.id
                          ? `${DisbursementVoucherAddLink}?sourceApvId=${encodeURIComponent(page.existingRecord.id)}`
                          : undefined,
                      },
                      {
                        code: "CV",
                        label: "Cash Voucher",
                        href: page.existingRecord?.id
                          ? `${CashVoucherAddLink}?sourceApvId=${encodeURIComponent(page.existingRecord.id)}`
                          : undefined,
                      },
                    ],
                  },
          ]}
        />

        <div className="grid gap-4 xl:grid-cols-2">
          <AccountsPayableVoucherSupplierInformationSection
            page={page}
            canCreateParty={canCreateParty}
            partyOptions={partyOptions}
            partyRecords={partyRecords}
            partyEmptyMessage={partyEmptyMessage}
            projectOptions={projectOptions}
            projectEmptyMessage={projectEmptyMessage}
            onAddParty={() => setPartyAddTarget("header")}
            onAddProject={() => setIsProjectNameDialogOpen(true)}
            onRefreshPartyOptions={refreshPartyOptions}
            onSelectParty={selectParty}
            onSelectProject={selectProject}
          />
          <AccountsPayableVoucherInvoiceInformationSection
            page={page}
            canCreateTerms={canCreateTerms}
            isPayableAccountLoading={isPayableAccountLoading}
            isResponsibilityCenterLoading={isResponsibilityCenterLoading}
            defaultPayableAccounts={defaultPayableAccounts}
            termOptions={termOptions}
            costCenterOptions={costCenterOptions}
            termEmptyMessage={termEmptyMessage}
            onAddTerms={() => setIsTermsDialogOpen(true)}
            onOpenPaymentSchedule={() => setIsPaymentScheduleOpen(true)}
            onSelectTerm={selectTerm}
            onUpdateDocumentDate={updateDocumentDate}
            onUpdateSupplierInvoiceDate={updateSupplierInvoiceDate}
            onSelectCostCenter={selectCostCenter}
          />
        </div>

        <ModuleReferenceTable rows={referenceRows} number={3} collapsible />

        <AccountsPayableVoucherDataEntryTables canAddPartyName={canCreateParty} onAddPartyName={setPartyAddTarget} page={page} />

        <TransactionSection number={6} title="Attachments, Approval & Audit" flush collapsible>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            currentApprover={page.values.status === "For Approval" ? "Pending approver" : "-"}
            approvalLevel="Level 1 - Department Head"
            remarks={page.values.remarks}
            onRemarksChange={(remarks) => page.updateHeaderField("remarks", remarks)}
            approvalHistory={[
              {
                label: "Voucher created",
                detail: "Accounts payable voucher was created.",
                completed: true,
              },
              {
                label: page.values.status === "Draft" ? "Submit for approval" : "Submitted for approval",
                detail: page.values.status === "Draft" ? "Waiting for submission." : "Voucher entered the approval workflow.",
                completed: page.values.status !== "Draft",
                active: page.values.status === "Draft",
              },
              {
                label:
                  page.values.status === "Posted"
                    ? "Approved"
                    : page.values.status === "Disapproved"
                      ? "Disapproved"
                      : page.values.status === "Cancelled"
                        ? "Cancelled"
                        : "Approval routing",
                detail:
                  page.values.status === "For Approval"
                    ? "Level 1 - Department Head is reviewing."
                    : `Current transaction status: ${page.values.status}.`,
                completed: page.values.status === "Posted",
                rejected: page.values.status === "Disapproved",
                active: page.values.status === "For Approval",
              },
            ]}
            auditTrail={audit.timeline}
            auditTrailTotalCount={audit.total}
            auditTrailHref={auditTrailHref}
            attachments={
              <TransactionFileAttachmentFields
                attachments={page.values.attachments ?? []}
                compact
                inputId="accounts-payable-voucher-file-attachments"
                inputName="accountsPayableVoucherAttachments"
                isReadonly={page.isReadonly}
                uploadTitle="Attach Accounts Payable Voucher Files"
                enableOcr={true}
                moduleCode={AccountsPayableVoucherModuleCode}
                onAttachmentsChange={(attachments) => page.updateHeaderField("attachments", attachments)}
                onOcrApply={(attachments) => {
                  page.applyOcrValues((current) => applyAccountsPayableVoucherOcr(current, attachments, partyRecords));
                }}
              />
            }
          />
        </TransactionSection>
      </form>

      <PurchaseOrderPaymentScheduleModal
        availableTerms={scheduleTerms}
        currencyCode={page.values.currency}
        isOpen={isPaymentScheduleOpen}
        isReadonly={page.isReadonly}
        poDate={page.values.supplierInvoiceDate || page.values.documentDate}
        schedules={page.values.paymentSchedules ?? []}
        termId={page.values.termId}
        termsOfPayment={page.values.terms}
        totalAmount={page.expenseTotals.totalAmountDue}
        totalAmountLabel="Total Payable"
        onClose={() => setIsPaymentScheduleOpen(false)}
        onSave={(paymentSchedules) => page.updateHeaderField("paymentSchedules", paymentSchedules)}
      />

      <AppDialog
        isOpen={page.isSaveDialogOpen}
        isPending={page.isMutating}
        title="Save accounts payable voucher?"
        description="Are you sure you want to save?"
        confirmLabel="Save"
        iconTone="save"
        tone="default"
        onCancel={page.handleCancelSaveVoucher}
        onConfirm={page.handleConfirmSaveVoucher}
      />

      <AppDialog
        isOpen={page.isCancelDialogOpen}
        isPending={page.isMutating}
        title="Cancel accounts payable voucher?"
        description={`This will change ${page.existingRecord?.transactionNo ?? "the selected accounts payable voucher"} status to Cancelled.`}
        confirmLabel="Cancel Accounts Payable Voucher"
        tone="danger"
        onCancel={() => page.setIsCancelDialogOpen(false)}
        onConfirm={page.handleConfirmCancelVoucher}
      />

      <AccountsPayableVoucherReportPreview
        isOpen={isReportPreviewOpen}
        values={page.values}
        onClose={() => setIsReportPreviewOpen(false)}
      />

      <PartyManagementDrawer
        isOpen={!page.isReadonly && partyAddTarget !== null}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        title="Add Party Name"
        onAddRecord={partyStore.addRecord}
        onClose={() => setPartyAddTarget(null)}
        onCreateParty={handleCreateParty}
      />

      <TermsMaintenanceQuickAddDialog
        isOpen={!page.isReadonly && isTermsDialogOpen}
        onClose={() => setIsTermsDialogOpen(false)}
        onSaved={handleCreateTerm}
      />

      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectNameDialogOpen}
        mode="add"
        onClose={() => setIsProjectNameDialogOpen(false)}
        onSaved={handleCreateProject}
      />
    </>
  );
}
