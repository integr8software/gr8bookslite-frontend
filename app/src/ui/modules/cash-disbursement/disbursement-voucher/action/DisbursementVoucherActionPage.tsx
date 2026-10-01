"use client";

import { Suspense, useState } from "react";
import type { ReactNode } from "react";
import { ClipboardList, ChevronRight, FileText, ShoppingCart, Wallet } from "lucide-react";
import {
  DisbursementVoucherActionTabs,
  DisbursementVoucherCopySources,
  DisbursementVoucherPaymentInformationErrorFields,
  DisbursementVoucherStatuses,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { useDisbursementVoucherActionPage } from "@/app/src/hooks/modules/cash-disbursement/disbursement-voucher/useDisbursementVoucherActionPage";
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
import { openDisbursementVoucherPdf } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/reports/DisbursementVoucherPdf";
import { DisbursementVoucherReportPreview } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/reports/DisbursementVoucherReportPreview";
import { AppSkeleton, AppSkeletonCard } from "@/app/src/ui/shared/app/AppSkeleton";
import { ModuleUi2Card } from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2";
import { moduleAccentClassNames } from "@/app/src/ui/shared/module/module-table/utils";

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
    <div className="grid min-w-0 gap-3">
      <DisbursementVoucherActionShell voucherAction={voucherAction}>
        <DisbursementVoucherActionContent voucherAction={voucherAction} />
      </DisbursementVoucherActionShell>
      <DisbursementVoucherActionDialogs voucherAction={voucherAction} />
    </div>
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
  const [activeWorkflowTab, setActiveWorkflowTab] = useState<"workflow" | "audit">("workflow");
  const [activeDocumentsTab, setActiveDocumentsTab] = useState<"related" | "attachments">("related");
  const paymentDetailKind = getPaymentTypeDetailKind(voucherAction.values.paymentMethod, voucherAction.selectedPaymentTypeRecord);
  const requiresBankInformation = paymentDetailKind !== "" && paymentDetailKind !== "cash";
  const status = voucherAction.values.status;
  const apvNumbers = Array.from(
    new Set(
      voucherAction.values.lineEntries.flatMap((entry) => {
        const match = entry.refId?.match(/^APV:(.+)$/i);
        return match ? [match[1]] : [];
      }),
    ),
  );

  return (
    <div className="grid min-w-0 gap-3">
      <DisbursementVoucherActionHeader
        copyFromRecords={voucherAction.copyFromRecords}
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
        onPreview={() => voucherAction.setIsReportPreviewOpen(true)}
        onSaveDraft={() => voucherAction.requestDisbursementVoucherSubmit(DisbursementVoucherStatuses.Draft)}
        onSubmit={() => voucherAction.requestDisbursementVoucherSubmit(DisbursementVoucherStatuses.ForApproval)}
        onUpdateStatus={voucherAction.handleUpdateStatus}
      />
      <div className="w-full lg:w-[45%]">
        <DisbursementVoucherDocumentTrack apvNumbers={apvNumbers} voucherNo={voucherAction.values.voucherNo} />
      </div>
      <DisbursementVoucherDetailsFields
        bankInformation={
          requiresBankInformation ? (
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
          ) : undefined
        }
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
        values={values}
        onOpenPartyNameDrawer={() => voucherAction.setIsPartyNameDrawerOpen(true)}
        onOpenPaymentTypeDrawer={() => voucherAction.setIsPaymentTypeDrawerOpen(true)}
        onOpenProjectNameDrawer={() => voucherAction.setIsProjectNameDrawerOpen(true)}
        onCurrencyChange={voucherAction.handleCurrencyChange}
        onPartyChange={voucherAction.handlePartyChange}
        onPaymentTypeChange={voucherAction.handlePaymentTypeChange}
        onUpdateField={voucherAction.updateField}
      />
      <ModuleUi2Card number={2} title="Accounting Entries" titleClassName="!text-black">
        <DisbursementVoucherEntrySection
          bankAccount={voucherAction.selectedBankAccount}
          canAddExpenseType={voucherAction.defaultAccountStore.permissions.canCreate}
          canAddPartyName={voucherAction.partyStore.permissions.canCreate}
          canAddResponsibilityCenter={voucherAction.responsibilityCenterStore.permissions.canCreate}
          chartAccountOptions={voucherAction.chartAccountOptions}
          defaultAccounts={voucherAction.defaultAccounts}
          entries={voucherAction.values.lineEntries}
          errors={voucherAction.errors}
          isMultiCheckNumber={Boolean(voucherAction.values.paymentDetails.isMultiCheckNumber)}
          isReadonly={voucherAction.isReadonly}
          copyFromRecords={voucherAction.copyFromRecords}
          remarks={voucherAction.values.remarks}
          partyCode={voucherAction.values.partyCode}
          partyName={voucherAction.values.partyName}
          paymentMethod={voucherAction.values.paymentMethod}
          paymentTypeRecord={voucherAction.selectedPaymentTypeRecord}
          partyOptions={voucherAction.partyOptions}
          responsibilityCenterOptions={voucherAction.responsibilityCenterOptions}
          totalCredit={voucherAction.totalCredit}
          totalDebit={voucherAction.totalDebit}
          onCopyFrom={voucherAction.handleCopyFrom}
          onAddEntries={voucherAction.handleAddEntries}
          onAddExpenseType={() => voucherAction.setIsDisbursementTypeDrawerOpen(true)}
          onAddPartyName={() => voucherAction.setIsPartyNameDrawerOpen(true)}
          onAddResponsibilityCenter={voucherAction.handleOpenResponsibilityCenterDrawer}
          onClearEntries={voucherAction.handleClearEntries}
          onDuplicateEntry={voucherAction.handleDuplicateEntry}
          onInsertEntry={voucherAction.handleInsertEntry}
          onMoveEntry={voucherAction.handleMoveEntry}
          onRemoveEntry={voucherAction.handleRemoveEntry}
          onRemarksChange={(remarks) => voucherAction.updateField("remarks", remarks)}
          onReplaceEntries={voucherAction.handleReplaceLineEntries}
          onUpdateEntry={voucherAction.handleUpdateEntry}
          onUpdateEntryFields={voucherAction.handleUpdateEntryFields}
        />
      </ModuleUi2Card>
      <div className="grid min-w-0 gap-3 xl:grid-cols-[1.05fr_1fr]">
        <ModuleUi2Card number={3} title="Workflow" titleClassName="!text-black">
          <div role="tablist" aria-label="Approval workflow tabs" className="mb-3 flex border-b border-[#c7ccd4]">
            <button
              type="button"
              role="tab"
              id="dv-workflow-tab"
              aria-selected={activeWorkflowTab === "workflow"}
              aria-controls="dv-workflow-panel"
              onClick={() => setActiveWorkflowTab("workflow")}
              className={`border-x border-t px-3 py-2 text-sm font-semibold ${activeWorkflowTab === "workflow" ? "border-[#c7ccd4] bg-white text-black" : "border-transparent text-black hover:bg-[#f4f6f9]"}`}
            >
              Approval Workflow
            </button>
            <button
              type="button"
              role="tab"
              id="dv-workflow-audit-tab"
              aria-selected={activeWorkflowTab === "audit"}
              aria-controls="dv-workflow-audit-panel"
              onClick={() => setActiveWorkflowTab("audit")}
              className={`border-x border-t px-3 py-2 text-sm font-semibold ${activeWorkflowTab === "audit" ? "border-[#c7ccd4] bg-white text-black" : "border-transparent text-black hover:bg-[#f4f6f9]"}`}
            >
              Audit Trail
            </button>
          </div>
          {activeWorkflowTab === "workflow" ? (
            <div role="tabpanel" id="dv-workflow-panel" aria-labelledby="dv-workflow-tab" className="pt-4">
              <div className="mx-auto grid w-full max-w-2xl grid-cols-4 gap-2">
                {["Encoded", "For Approval", "Approved", "Posted"].map((step, index) => {
                  const currentStep =
                    status === DisbursementVoucherStatuses.Draft
                      ? 0
                      : status === DisbursementVoucherStatuses.ForApproval
                        ? 1
                        : status === DisbursementVoucherStatuses.Posted
                          ? 3
                          : 1;
                  const isCurrent = index === currentStep;
                  const isComplete = index < currentStep;
                  return (
                    <div key={step} className="relative flex min-w-0 flex-col items-center gap-2 text-center">
                      {index < 3 ? <span className="absolute left-1/2 top-4 z-0 h-0.5 w-full bg-black" aria-hidden="true" /> : null}
                      <span
                        className={`z-10 grid h-8 w-8 place-items-center rounded-full border text-sm font-bold ${isCurrent || isComplete ? `border-[var(--skyblue)] ${moduleAccentClassNames.solidBackground} ${moduleAccentClassNames.solidContrastText}` : "border-[#b8bec8] bg-white text-[#354154]"}`}
                      >
                        {index + 1}
                      </span>
                      <span className="text-xs font-semibold text-black">{step}</span>
                      <span className="text-[11px] text-black">{isCurrent ? "Current" : isComplete ? "Complete" : "Pending"}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div role="tabpanel" id="dv-workflow-audit-panel" aria-labelledby="dv-workflow-audit-tab" className="pt-4">
              {voucherAction.existingVoucher?.history.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm text-black">
                    <thead>
                      <tr className={`text-left ${moduleAccentClassNames.navigationActiveBackground}`}>
                        <th className="border border-[#bdc3cc] px-2 py-2">Date &amp; Time</th>
                        <th className="border border-[#bdc3cc] px-2 py-2">User</th>
                        <th className="border border-[#bdc3cc] px-2 py-2">Action</th>
                        <th className="border border-[#bdc3cc] px-2 py-2">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {voucherAction.existingVoucher.history.map((event) => (
                        <tr key={event.id}>
                          <td className="whitespace-nowrap border border-[#c7ccd4] px-2 py-2">
                            <time dateTime={event.createdAt}>{new Date(event.createdAt).toLocaleString()}</time>
                          </td>
                          <td className="border border-[#c7ccd4] px-2 py-2">{event.actor}</td>
                          <td className="border border-[#c7ccd4] px-2 py-2">{event.action}</td>
                          <td className="border border-[#c7ccd4] px-2 py-2">{event.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className=" py-8 text-center text-sm text-black">No audit activity.</div>
              )}
            </div>
          )}
        </ModuleUi2Card>
        <ModuleUi2Card number={4} title="Related Documents" titleClassName="!text-black">
          <div role="tablist" aria-label="Related document tabs" className="mb-3 flex border-b border-[#c7ccd4]">
            <button
              type="button"
              role="tab"
              id="dv-related-documents-tab"
              aria-selected={activeDocumentsTab === "related"}
              aria-controls="dv-related-documents-panel"
              onClick={() => setActiveDocumentsTab("related")}
              className={`border-x border-t px-3 py-2 text-sm font-semibold ${activeDocumentsTab === "related" ? "border-[#c7ccd4] bg-white text-black" : "border-transparent text-black hover:bg-[#f4f6f9]"}`}
            >
              Related Documents
            </button>
            <button
              type="button"
              role="tab"
              id="dv-attachments-tab"
              aria-selected={activeDocumentsTab === "attachments"}
              aria-controls="dv-attachments-panel"
              onClick={() => setActiveDocumentsTab("attachments")}
              className={`border-x border-t px-3 py-2 text-sm font-semibold ${activeDocumentsTab === "attachments" ? "border-[#c7ccd4] bg-white text-black" : "border-transparent text-black hover:bg-[#f4f6f9]"}`}
            >
              Attachments ({voucherAction.values.attachments.length})
            </button>
          </div>
          {activeDocumentsTab === "related" ? (
            <div role="tabpanel" id="dv-related-documents-panel" aria-labelledby="dv-related-documents-tab">
              <table className="w-full border-collapse text-sm text-black">
                <thead>
                  <tr className={`text-left ${moduleAccentClassNames.navigationActiveBackground}`}>
                    <th className="border border-[#bdc3cc] px-2 py-2">Document Type</th>
                    <th className="border border-[#bdc3cc] px-2 py-2">Document No.</th>
                    <th className="border border-[#bdc3cc] px-2 py-2">Date</th>
                    <th className="border border-[#bdc3cc] px-2 py-2 text-right">Amount ({voucherAction.values.currency})</th>
                  </tr>
                </thead>
                <tbody>
                  {voucherAction.selectedTransaction ? (
                    <tr>
                      <td className="border border-[#c7ccd4] px-2 py-2">Source Transaction</td>
                      <td className="border border-[#c7ccd4] px-2 py-2 underline">{voucherAction.selectedTransaction.transactionNo}</td>
                      <td className="border border-[#c7ccd4] px-2 py-2">{voucherAction.selectedTransaction.transactionDate || "-"}</td>
                      <td className="border border-[#c7ccd4] px-2 py-2 text-right">{voucherAction.values.amount}</td>
                    </tr>
                  ) : null}
                  {voucherAction.values.voucherReferenceNo ? (
                    <tr>
                      <td className="border border-[#c7ccd4] px-2 py-2">Voucher Reference</td>
                      <td className="border border-[#c7ccd4] px-2 py-2">{voucherAction.values.voucherReferenceNo}</td>
                      <td className="border border-[#c7ccd4] px-2 py-2">{voucherAction.values.voucherDate}</td>
                      <td className="border border-[#c7ccd4] px-2 py-2 text-right">-</td>
                    </tr>
                  ) : null}
                  {voucherAction.values.invoiceReferenceNo ? (
                    <tr>
                      <td className="border border-[#c7ccd4] px-2 py-2">Invoice Reference</td>
                      <td className="border border-[#c7ccd4] px-2 py-2">{voucherAction.values.invoiceReferenceNo}</td>
                      <td className="border border-[#c7ccd4] px-2 py-2">-</td>
                      <td className="border border-[#c7ccd4] px-2 py-2 text-right">-</td>
                    </tr>
                  ) : null}
                  {!voucherAction.selectedTransaction &&
                  !voucherAction.values.voucherReferenceNo &&
                  !voucherAction.values.invoiceReferenceNo ? (
                    <tr>
                      <td colSpan={4} className=" py-8 text-center text-[#657184]">
                        No related documents.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          ) : (
            <div role="tabpanel" id="dv-attachments-panel" aria-labelledby="dv-attachments-tab">
              <DisbursementVoucherFileAttachmentFields
                attachments={voucherAction.values.attachments}
                isReadonly={voucherAction.isReadonly}
                onAttachmentsChange={(attachments) => voucherAction.updateField("attachments", attachments)}
              />
            </div>
          )}
        </ModuleUi2Card>
      </div>
    </div>
  );
}

function DisbursementVoucherDocumentTrack({ apvNumbers, voucherNo }: { apvNumbers: string[]; voucherNo: string }) {
  const steps = [
    { code: "PR", label: "Purchase Request", reference: "", Icon: ClipboardList },
    { code: "PO", label: "Purchase Order", reference: "", Icon: ShoppingCart },
    { code: "APV", label: "AP Voucher", reference: apvNumbers.join(", "), Icon: FileText },
    { code: "DV", label: "Disbursement Voucher", reference: voucherNo || "New voucher", Icon: Wallet },
  ];

  return (
    <nav aria-label="Purchase-to-payment document track" className="overflow-x-auto">
      <ol className="flex min-w-[38rem] items-center border border-[#d6dee8] bg-[#f8fafc] px-2 py-1 shadow-sm">
        {steps.map((step, index) => (
          <li key={step.code} className="flex min-w-0 flex-1 items-center">
            <div
              className={`flex min-w-0 flex-1 items-center gap-3 border border-transparent px-3 py-2 transition-all duration-200 ease-out ${
                index === steps.length - 1
                  ? `${moduleAccentClassNames.navigationActiveBackground} border-[rgb(var(--skyblue-rgb)/0.35)] pl-6 shadow-sm`
                  : ""
              }`}
              style={index === steps.length - 1 ? { clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 14px 50%)" } : undefined}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center ${
                  index === steps.length - 1
                    ? `${moduleAccentClassNames.solidBackground} ${moduleAccentClassNames.solidContrastText}`
                    : "text-[#36536f]"
                }`}
              >
                <step.Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-[#173f73]">{step.reference || step.code}</span>
                <span className="block truncate text-xs font-medium text-[#5c6878]">{step.label}</span>
              </span>
            </div>
            {index < steps.length - 1 ? <ChevronRight className="mx-2 h-7 w-7 shrink-0 text-[#718198]" aria-hidden="true" /> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function DisbursementVoucherActionDialogs({ voucherAction }: { voucherAction: DisbursementVoucherActionPageState }) {
  return (
    <>
      <DisbursementVoucherReportPreview
        isOpen={voucherAction.isReportPreviewOpen}
        values={voucherAction.values}
        onClose={() => voucherAction.setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openDisbursementVoucherPdf(voucherAction.values)}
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
