"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { RequestForPaymentLink } from "@/app/src/products/accounting/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import { getPartyDisplayName } from "@/app/src/products/accounting/data/party-management/PartyManagementData";
import { createRequestForPaymentReferenceRows } from "@/app/src/products/accounting/data/cash-disbursement/request-for-payment/RequestForPaymentData";
import { useRequestForPaymentActionPage } from "@/app/src/products/accounting/hooks/cash-disbursement/request-for-payment/useRequestForPaymentActionPage";
import { useHasActiveApprovalWorkflow } from "@/app/src/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { usePartyManagementStore } from "@/app/src/products/accounting/hooks/party-management/usePartyManagement";
import type { RequestForPaymentActionMode } from "@/app/src/products/accounting/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { ResponsibilityCenter } from "@/app/src/products/accounting/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PartyInformationRecord } from "@/app/src/products/accounting/types/party-management/PartyManagementTypes";
import { PartyManagementDrawer } from "@/app/src/products/accounting/ui/party-management/dialogs/PartyManagementDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/products/accounting/ui/project-maintenance/ProjectMaintenanceDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/products/accounting/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@/app/src/products/accounting/ui/transaction-screen/ModuleApprovalAuditPanel";
import { ModuleReferenceTable } from "@/app/src/products/accounting/ui/transaction-screen/ModuleReferenceTable";
import { RequestForPaymentActionHeader } from "@/app/src/products/accounting/ui/cash-disbursement/request-for-payment/action/RequestForPaymentActionHeader";
import { ModuleStickyActionHeader } from "@/app/src/shared/ui/modules/screen-elements/ModuleStickyActionHeader";
import { RequestForPaymentDetailsFields } from "@/app/src/products/accounting/ui/cash-disbursement/request-for-payment/action/RequestForPaymentDetailsFields";
import { RequestForPaymentFileAttachmentFields } from "@/app/src/products/accounting/ui/cash-disbursement/request-for-payment/action/RequestForPaymentFileAttachmentFields";
import { RequestForPaymentEntrySection } from "@/app/src/products/accounting/ui/cash-disbursement/request-for-payment/entries/RequestForPaymentEntrySection";
import { RequestForPaymentNotFound } from "@/app/src/products/accounting/ui/cash-disbursement/request-for-payment/action/RequestForPaymentNotFound";
import { RequestForPaymentReportPreview } from "@/app/src/products/accounting/ui/cash-disbursement/request-for-payment/reports/RequestForPaymentReportPreview";
import { openRequestForPaymentPdf } from "@/app/src/products/accounting/ui/cash-disbursement/request-for-payment/reports/RequestForPaymentPdf";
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
        <ModuleReferenceTable collapsible rows={createRequestForPaymentReferenceRows(page.values.items)} number={3} matchDataEntrySizing />
        <RequestForPaymentEntrySection page={page} onOpenResponsibilityCenterDrawer={handleOpenEntryResponsibilityCenterDrawer} />
        <TransactionSection collapsible number={5} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleName="Request for Payment"
            recordId={page.record?.id}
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
