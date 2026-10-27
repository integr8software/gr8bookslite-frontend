"use client";

import { CashDisbursementTotalsSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashDisbursementTotalsSection";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { RequestForPaymentLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { createRequestForPaymentReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentData";
import { useRequestForPaymentActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/request-for-payment/useRequestForPaymentActionPage";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import type { RequestForPaymentActionMode } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/project-maintenance/ProjectMaintenanceDrawer";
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
export function RequestForPaymentActionPage({ mode }: { mode: RequestForPaymentActionMode }) {
  const router = useRouter();
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RFP");
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isEntryResponsibilityCenterDrawerOpen, setIsEntryResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterItemId, setPendingResponsibilityCenterItemId] = useState<string | null>(null);
  const partyStore = usePartyManagementStore();
  const page = useRequestForPaymentActionPage({ mode, onSaved: () => router.push(RequestForPaymentLink) });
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
        <RequestForPaymentActionHeader page={page} onPreview={() => page.setIsPreviewOpen(true)} />
        </ModuleStickyActionHeader>
        <RequestForPaymentDetailsFields
              page={page}
              onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
              onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
              onOpenResponsibilityCenterDrawer={() => setIsResponsibilityCenterDrawerOpen(true)}
        />
        <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={createRequestForPaymentReferenceRows(page.values.items)} number={3} matchDataEntrySizing />
        <RequestForPaymentEntrySection page={page} onOpenResponsibilityCenterDrawer={handleOpenEntryResponsibilityCenterDrawer} />
        <CashDisbursementTotalsSection number={5} title="Request for Payment Totals" currency={page.values.currency} rows={[]} totalAmount={page.totals.totalAmount} />
        <TransactionSection collapsible number={6} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleName="Request for Payment"
            recordId={page.record?.id} isUnsaved={!page.record?.id}
            attachments={<RequestForPaymentFileAttachmentFields page={page} />}
            currentApprover={hasApprovalSetup ? "Pending assignment" : "No approval workflow configured"}
            approvalLevel={hasApprovalSetup ? "Pending" : "—"}
            approvalHistory={[{
              label: page.record ? page.record.status : "No approval history",
              detail: page.record
                ? `Request for Payment ${page.record.transactionNo} is ${page.record.status.toLowerCase()}.`
                : "This request has not been submitted for approval.",
            }]}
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
        title="Add Payee"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={handleCreateParty}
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
