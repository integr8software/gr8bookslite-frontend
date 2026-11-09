"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RequestForPaymentLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { createRequestForPaymentReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentData";
import { useRequestForPaymentActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/request-for-payment/useRequestForPaymentActionPage";
import { useRequestForPaymentCopyFrom } from "@gr8books/frontend/products/books/hooks/cash-disbursement/request-for-payment/useRequestForPaymentCopyFrom";
import { useRequestForPaymentSupportQueries } from "@gr8books/frontend/products/books/hooks/cash-disbursement/request-for-payment/useRequestForPaymentSupportQueries";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import type { RequestForPaymentActionMode } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/project-maintenance/ProjectMaintenanceDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { BankMasterfileDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { TermsMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/terms-maintenance/TermsMaintenanceDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { RequestForPaymentActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/action/RequestForPaymentActionHeader";
import { ModuleStickyActionHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStickyActionHeader";
import { RequestForPaymentDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/action/RequestForPaymentDetailsFields";
import { RequestForPaymentFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/action/RequestForPaymentFileAttachmentFields";
import { RequestForPaymentEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/entries/RequestForPaymentEntrySection";
import { RequestForPaymentNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/action/RequestForPaymentNotFound";
import { RequestForPaymentReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/reports/RequestForPaymentReportPreview";
import { openRequestForPaymentPdf } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/reports/RequestForPaymentPdf";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
export function RequestForPaymentActionPage({ mode }: { mode: RequestForPaymentActionMode }) {
  const router = useRouter();
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RFP");
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isPaymentTypeDrawerOpen, setIsPaymentTypeDrawerOpen] = useState(false);
  const [isBankDrawerOpen, setIsBankDrawerOpen] = useState(false);
  const [isTermsDrawerOpen, setIsTermsDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isEntryResponsibilityCenterDrawerOpen, setIsEntryResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterItemId, setPendingResponsibilityCenterItemId] = useState<string | null>(null);
  const partyStore = usePartyManagementStore();
  const page = useRequestForPaymentActionPage({ mode, onSaved: () => router.push(RequestForPaymentLink) });
  const copyFrom = useRequestForPaymentCopyFrom(page);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const { approvalTransactionsQuery, approvalHistoryQuery } = useRequestForPaymentSupportQueries({
    activeCompanyId,
    recordId: page.record?.id,
    enabled: mode !== "add",
  });
  const approvalTransaction = approvalTransactionsQuery.data?.find((transaction) =>
    transaction.moduleScope === "RFP" &&
    (transaction.referenceId === page.record?.id || transaction.referenceNo === page.record?.transactionNo),
  );
  const currentApprover = approvalTransaction?.approvers.find((approver) => approver.userId === approvalTransaction.currentApproverId);
  const historyEvents = approvalHistoryQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
  const approvalHistory = (approvalHistoryQuery.isLoading || approvalTransactionsQuery.isLoading) && page.record
    ? [{ label: "Loading approval history", detail: "Please wait while approval activity loads." }]
    : approvalHistoryQuery.isError || approvalTransactionsQuery.isError
    ? [{ label: "Approval history unavailable", detail: "Could not load approval activity. Try refreshing.", rejected: true }]
    : historyEvents.length
      ? historyEvents.map((event) => ({
          label: event.label,
          detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
        }))
      : approvalTransaction
        ? [
            { label: "Submitted for approval", detail: new Date(approvalTransaction.requestedAt).toLocaleString(), completed: true },
            ...approvalTransaction.approvers.slice().sort((first, second) => first.sequence - second.sequence).map((approver) => ({
              label: approver.status,
              detail: `Level ${approver.sequence} · ${approver.name}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
              completed: approver.status.toLowerCase() === "approved",
            })),
          ]
        : [{ label: "No approval history", detail: "This request has not been submitted for approval." }];
  if (page.isRecordMissing) return <RequestForPaymentNotFound />;
  function handleCreateParty(record: PartyInformationRecord) {
    page.updateField("partyCode", record.partyCodeNo);
    page.updateField("partyName", getPartyDisplayName(record));
    setIsPartyDrawerOpen(false);
  }
  function handleOpenEntryResponsibilityCenterDrawer(rowId: string) {
    setPendingResponsibilityCenterItemId(rowId);
    setIsEntryResponsibilityCenterDrawerOpen(true);
  }
  function handleCreateEntryResponsibilityCenter(center: ResponsibilityCenter) {
    if (pendingResponsibilityCenterItemId) {
      page.updateItem(pendingResponsibilityCenterItemId, {
        responsibilityCenterCode: center.code,
        responsibilityCenterName: center.name,
      });
    }
    setPendingResponsibilityCenterItemId(null);
    setIsEntryResponsibilityCenterDrawerOpen(false);
  }
  return (
    <>
      <section className="grid gap-5">
        <ModuleStickyActionHeader>
        <RequestForPaymentActionHeader page={page} copyFrom={copyFrom} onPreview={() => page.setIsPreviewOpen(true)} />
        </ModuleStickyActionHeader>
        <RequestForPaymentDetailsFields
              page={page}
              onOpenBankDrawer={() => setIsBankDrawerOpen(true)}
              onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
              onOpenPaymentTypeDrawer={() => setIsPaymentTypeDrawerOpen(true)}
              onOpenTermsDrawer={() => setIsTermsDrawerOpen(true)}
              onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
              onOpenResponsibilityCenterDrawer={() => setIsResponsibilityCenterDrawerOpen(true)}
        />
        <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={createRequestForPaymentReferenceRows(page.values.items)} number={3} matchDataEntrySizing />
        <RequestForPaymentEntrySection page={page} onOpenResponsibilityCenterDrawer={handleOpenEntryResponsibilityCenterDrawer} />
        <TransactionTotalsSummary
          number={5}
          title="Request for Payment Totals"
          rows={[]}
          totalValue={formatRequestForPaymentSummaryMoney(page.totals.totalAmount, page.values.currency)}
          totalLabel="Total Amount"
          className="[&_h2]:text-black [&_dt]:text-black [&_dd]:text-black"
        />
        <TransactionSection collapsible number={6} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleName="Request for Payment"
            recordId={page.record?.id} isUnsaved={!page.record?.id}
            attachments={<RequestForPaymentFileAttachmentFields page={page} />}
            currentApprover={hasApprovalSetup ? currentApprover?.name ?? "Pending assignment" : "No approval workflow configured"}
            approvalLevel={hasApprovalSetup ? currentApprover ? `Level ${currentApprover.sequence}` : "Pending" : "—"}
            approvalHistory={approvalHistory}
            auditTrail={page.record
              ? [{ label: "Created", detail: new Date(page.record.createdAt).toLocaleString(), completed: true }]
              : [{ label: "Not saved", detail: "Audit events will appear after this request is saved." }]}
          />
        </TransactionSection>
      </section>
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Vendor"
        title="Add Requestor"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={handleCreateParty}
      />
      <PaymentTypeDrawer
        isOpen={!page.isReadonly && isPaymentTypeDrawerOpen}
        mode="add"
        onClose={() => setIsPaymentTypeDrawerOpen(false)}
      />
      <BankMasterfileDrawer
        isOpen={!page.isReadonly && isBankDrawerOpen}
        mode="add"
        onClose={() => setIsBankDrawerOpen(false)}
        onSaved={(bank) => {
          page.updateField("bankId", bank.id);
          page.updateField("bankAccountNo", bank.accountNumber);
          page.updateField("bankName", bank.bankName);
        }}
      />
      <TermsMaintenanceDrawer
        isOpen={!page.isReadonly && isTermsDrawerOpen}
        mode="add"
        onClose={() => setIsTermsDrawerOpen(false)}
        onSaved={(term) => {
          page.updateField("termId", term.id);
          page.updateField("termName", term.name);
        }}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && (isResponsibilityCenterDrawerOpen || isEntryResponsibilityCenterDrawerOpen)}
        mode="add"
        onClose={() => {
          setIsResponsibilityCenterDrawerOpen(false);
          setIsEntryResponsibilityCenterDrawerOpen(false);
          setPendingResponsibilityCenterItemId(null);
        }}
        onSaved={(center: ResponsibilityCenter) => {
          if (isEntryResponsibilityCenterDrawerOpen) {
            handleCreateEntryResponsibilityCenter(center);
          } else {
            page.updateField("responsibilityCenterCode", center.code);
            page.updateField("responsibilityCenter", center.name);
            setIsResponsibilityCenterDrawerOpen(false);
          }
        }}
      />
      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={(project) => {
          page.updateField("projectCode", project.projectCode);
          page.updateField("projectName", project.projectName);
          setIsProjectDrawerOpen(false);
        }}
      />
      <RequestForPaymentReportPreview
        isOpen={page.isPreviewOpen}
        onClose={() => page.setIsPreviewOpen(false)}
        onGeneratePdf={() => openRequestForPaymentPdf(page.values)}
        page={page}
      />
    </>
  );
}

function formatRequestForPaymentSummaryMoney(amount: number | string, currency: string, deduction = false) {
  return `${deduction ? "− " : ""}${currency.trim() || "PHP"} ${formatAmount(parseMoneyNumberInput(amount))}`;
}
