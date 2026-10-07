"use client";

import { Suspense, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CashAdvanceLink, CashAdvanceStatuses } from "@/app/src/constants/modules/cash-disbursement/cash-advance/CashAdvanceConstants";
import {
  createCashAdvanceResponsibilityCenterDropdownOptions,
  createCashAdvanceResponsibilityCenterInitialValues,
} from "@/app/src/data/modules/cash-disbursement/cash-advance/CashAdvanceData";
import { createProjectNameLookupOptions } from "@/app/src/data/modules/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { replaceCashAdvanceRow, useCashAdvanceActionForm } from "@/app/src/hooks/modules/cash-disbursement/cash-advance/useCashAdvance";
import { useResponsibilityCenterStore } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import type { CashAdvanceActionMode } from "@/app/src/types/modules/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import { CashAdvanceNotFound } from "@/app/src/ui/modules/cash-disbursement/cash-advance/action/CashAdvanceNotFound";
import { CashAdvanceDetailsFields } from "@/app/src/ui/modules/cash-disbursement/cash-advance/action/CashAdvanceDetailsFields";
import { CashAdvanceActionHeader } from "@/app/src/ui/modules/cash-disbursement/cash-advance/action/CashAdvanceActionHeader";
import { CashAdvanceEntrySection } from "@/app/src/ui/modules/cash-disbursement/cash-advance/entries/CashAdvanceEntrySection";
import { CashAdvanceReportPreview } from "@/app/src/ui/modules/cash-disbursement/cash-advance/reports/CashAdvanceReportPreview";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useFormSignatories } from "@/app/src/hooks/shared/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@/app/src/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { CashAdvanceFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/cash-advance/action/CashAdvanceFileAttachmentFields";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";

export function CashAdvanceActionPage({ mode }: { mode: CashAdvanceActionMode }) {
  return (
    <Suspense fallback={null}>
      <CashAdvanceActionInner mode={mode} />
    </Suspense>
  );
}

function CashAdvanceActionInner({ mode }: { mode: CashAdvanceActionMode }) {
  const params = useParams<{ recordId?: string }>();
  const router = useRouter();
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingAccountingPartyRowId, setPendingAccountingPartyRowId] = useState<string | null>(null);
  const [pendingAccountingResponsibilityCenterRowId, setPendingAccountingResponsibilityCenterRowId] = useState<string | null>(null);
  const [pendingItemResponsibilityCenterRowId, setPendingItemResponsibilityCenterRowId] = useState<string | null>(null);
  const [pendingItemPartyRowId, setPendingItemPartyRowId] = useState<string | null>(null);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const form = useCashAdvanceActionForm(mode, recordId, () => {
    router.push(CashAdvanceLink);
  });
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const company = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined).data;
  const { signatories } = useFormSignatories("CA");
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const partyStore = usePartyManagementStore();
  const projectQuery = useProjectMaintenanceLookup();
  const projectOptions = useMemo(
    () =>
      createProjectNameLookupOptions({
        currentProjectCode: form.values.projectCode,
        currentProjectName: form.values.projectName,
        options: projectQuery.data ?? [],
      }),
    [form.values.projectCode, form.values.projectName, projectQuery.data],
  );
  const responsibilityCenterOptions = useMemo(
    () =>
      createCashAdvanceResponsibilityCenterDropdownOptions({
        centers: responsibilityCenterStore.centers,
      }),
    [responsibilityCenterStore.centers],
  );
  const responsibilityCenterInitialValues = useMemo(
    () => createCashAdvanceResponsibilityCenterInitialValues(responsibilityCenterStore.classifications, responsibilityCenterStore.types),
    [responsibilityCenterStore.classifications, responsibilityCenterStore.types],
  );

  if (form.isLoading) {
    return null;
  }

  if (form.isRecordMissing) {
    return <CashAdvanceNotFound />;
  }

  const isReadonly = mode === "view";

  return (
    <>
      <section className="grid gap-5">
        <CashAdvanceActionHeader
          availabilityWarning={form.availabilityWarning}
          mode={mode}
          hasApprovalSetup={form.hasApprovalSetup}
          hasDiscardableChanges={form.hasDiscardableChanges}
          isSubmitting={form.isSubmitting}
          onBack={form.saveDraft}
          onDiscard={form.discardDraft}
          record={form.record}
          onPreview={() => setIsReportPreviewOpen(true)}
          onSaveDraft={() => {
            void form.submitEntry(CashAdvanceStatuses.Draft);
          }}
          onSubmit={() => {
            void form.submitEntry(
              form.hasApprovalSetup ? CashAdvanceStatuses.ForApproval : CashAdvanceStatuses.Saved,
            );
          }}
          onUpdateStatus={form.updateEntryStatus}
          onValidate={form.validateEntry}
        />
        <CashAdvanceDetailsFields
          currencyOptions={form.currencyOptions}
          errors={form.errors}
          isExchangeRateLoading={form.isExchangeRateLoading}
          isReadonly={isReadonly}
          projectOptions={projectOptions}
          values={form.values}
          onOpenPartyDrawer={() => {
            setPendingItemPartyRowId(null);
            setIsPartyDrawerOpen(true);
          }}
          onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
          onUpdateCurrency={form.updateCurrency}
          onUpdateField={form.updateField}
        />
        <CashAdvanceEntrySection
          accountingRows={form.values.accountingEntries}
          isReadonly={isReadonly}
          rows={form.values.items}
          onAddAccountingRows={form.addAccountingEntries}
          onAddRows={form.addItems}
          onAccountingRowsChange={form.updateAccountingEntries}
          onOpenAccountingPartyDrawer={(rowId) => {
            setPendingAccountingPartyRowId(rowId);
            setIsPartyDrawerOpen(true);
          }}
          onOpenAccountingResponsibilityCenterDrawer={(rowId) => {
            setPendingAccountingResponsibilityCenterRowId(rowId);
            setPendingItemResponsibilityCenterRowId(null);
            setIsResponsibilityCenterDrawerOpen(true);
          }}
          onOpenItemResponsibilityCenterDrawer={(rowId) => {
            setPendingAccountingResponsibilityCenterRowId(null);
            setPendingItemResponsibilityCenterRowId(rowId);
            setIsResponsibilityCenterDrawerOpen(true);
          }}
          onOpenItemPartyDrawer={(rowId) => {
            setPendingItemPartyRowId(rowId);
            setIsPartyDrawerOpen(true);
          }}
          responsibilityCenterOptions={responsibilityCenterOptions}
          onRowsChange={form.updateItems}
        />
        <ModuleSection collapsible number={4} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            moduleScope="CA"
            moduleName="Cash Advance"
            recordId={form.record?.id}
            attachments={
              <CashAdvanceFileAttachmentFields
                attachments={form.values.attachments}
                isReadonly={isReadonly}
                onAttachmentsChange={(attachments) => form.updateField("attachments", attachments)}
              />
            }
          />
        </ModuleSection>
      </section>
      {!isReadonly && isPartyDrawerOpen ? (
        <PartyManagementDrawer
          isOpen
          isPending={partyStore.isMutating}
          records={partyStore.records}
          suggestedPartyType="Employee"
          title="Add Employee"
          onAddRecord={partyStore.addRecord}
          onClose={() => {
            setPendingAccountingPartyRowId(null);
            setPendingItemPartyRowId(null);
            setIsPartyDrawerOpen(false);
          }}
          onCreateParty={(record: PartyInformationRecord) => {
            const partyName = getPartyDisplayName(record);

            if (pendingAccountingPartyRowId) {
              form.updateAccountingEntries(
                replaceCashAdvanceRow(form.values.accountingEntries, pendingAccountingPartyRowId, {
                  partyCode: record.partyCodeNo,
                  partyName,
                }),
              );
            } else if (pendingItemPartyRowId) {
              form.updateItems(
                replaceCashAdvanceRow(form.values.items, pendingItemPartyRowId, {
                  partyCode: record.partyCodeNo,
                  partyName,
                  cashAdvanceBalance: record.cashAdvanceLimit ?? "",
                  cashAdvanceLimit: record.cashAdvanceLimit ?? "",
                }),
              );
            } else {
              form.updateField("partyCode", record.partyCodeNo);
              form.updateField("partyName", partyName);
            }

            setPendingAccountingPartyRowId(null);
            setPendingItemPartyRowId(null);
            setIsPartyDrawerOpen(false);
          }}
        />
      ) : null}
      <ProjectMaintenanceDrawer
        isOpen={!isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={(project) => {
          form.updateField("projectCode", project.projectCode);
          form.updateField("projectName", project.projectName);
          setIsProjectDrawerOpen(false);
        }}
      />
      <ResponsibilityCenterDrawer
        initialValues={responsibilityCenterInitialValues}
        isOpen={!isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => {
          setPendingAccountingResponsibilityCenterRowId(null);
          setPendingItemResponsibilityCenterRowId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
        onSaved={(center) => {
          if (pendingAccountingResponsibilityCenterRowId) {
            form.updateAccountingEntries(
              replaceCashAdvanceRow(form.values.accountingEntries, pendingAccountingResponsibilityCenterRowId, {
                responsibilityCenter: center.name,
              }),
            );
          } else if (pendingItemResponsibilityCenterRowId) {
            form.updateItems(
              replaceCashAdvanceRow(form.values.items, pendingItemResponsibilityCenterRowId, {
                responsibilityCenter: center.name,
              }),
            );
          }

          setPendingAccountingResponsibilityCenterRowId(null);
          setPendingItemResponsibilityCenterRowId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
      />
      <CashAdvanceReportPreview
        isOpen={isReportPreviewOpen}
        responsibilityCenterOptions={responsibilityCenterOptions}
        values={form.values}
        company={company}
        signatories={signatories}
        onClose={() => setIsReportPreviewOpen(false)}
      />
    </>
  );
}
