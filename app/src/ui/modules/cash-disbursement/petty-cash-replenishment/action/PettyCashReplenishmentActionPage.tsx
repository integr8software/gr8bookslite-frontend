"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PettyCashReplenishmentLink } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { usePettyCashReplenishmentActionPage } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentActionPage";
import { useHasActiveApprovalWorkflow } from "@/app/src/hooks/shared/approval-management/useHasActiveApprovalWorkflow";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import type { PettyCashReplenishmentActionMode } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import { PettyCashReplenishmentActionHeader } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentActionHeader";
import { PettyCashReplenishmentActionHistory } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentActionHistory";
import { PettyCashReplenishmentFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentFileAttachmentFields";
import { PettyCashReplenishmentDetailsFields } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentDetailsFields";
import { PettyCashReplenishmentEntrySection } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntrySection";
import { PettyCashReplenishmentNotFound } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentNotFound";
import { PettyCashReplenishmentReportPreview } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/reports/PettyCashReplenishmentReportPreview";
import { openPettyCashReplenishmentPdf } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/reports/PettyCashReplenishmentPdf";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { TransactionSection } from "@/app/src/ui/shared/transaction-setup/TransactionSection";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useFormSignatories } from "@/app/src/hooks/shared/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@/app/src/hooks/workspace/companies/useWorkspaceCompanyRecord";

export function PettyCashReplenishmentActionPage({ mode }: { mode: PettyCashReplenishmentActionMode }) {
  const router = useRouter();
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false);
  const [pendingSupplierEntryId, setPendingSupplierEntryId] = useState<string | null>(null);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterEntryId, setPendingResponsibilityCenterEntryId] = useState<string | null>(null);
  const partyStore = usePartyManagementStore();
  const page = usePettyCashReplenishmentActionPage({
    mode,
    onSaved: () => router.push(PettyCashReplenishmentLink),
  });
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const companyQuery = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined);
  const company = companyQuery.data;
  const { signatories } = useFormSignatories("PCR");
  const hasApprovalSetup = useHasActiveApprovalWorkflow("PCR");
  if (page.isRecordMissing) return <PettyCashReplenishmentNotFound />;
  function handleCreateParty(record: PartyInformationRecord) {
    page.updateField("partyCode", record.partyCodeNo);
    page.updateField("partyName", getPartyDisplayName(record));
    setIsPartyDrawerOpen(false);
  }
  function handleOpenSupplierDrawer(rowId: string) {
    setPendingSupplierEntryId(rowId);
    setIsSupplierDrawerOpen(true);
  }
  function handleCreateSupplier(record: PartyInformationRecord) {
    if (pendingSupplierEntryId) {
      page.updateEntry(pendingSupplierEntryId, {
        employee: getPartyDisplayName(record),
        supplierCode: record.partyCodeNo,
        supplierName: getPartyDisplayName(record),
      });
    }
    setPendingSupplierEntryId(null);
    setIsSupplierDrawerOpen(false);
  }
  function handleOpenResponsibilityCenterDrawer(rowId: string) {
    setPendingResponsibilityCenterEntryId(rowId);
    setIsResponsibilityCenterDrawerOpen(true);
  }
  return (
    <>
      <section className="grid gap-3">
        <PettyCashReplenishmentActionHeader hasApprovalSetup={hasApprovalSetup} page={page} onPreview={() => page.setIsPreviewOpen(true)} />
        <PettyCashReplenishmentDetailsFields
          canAddPartyName={partyStore.permissions.canCreate}
          page={page}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
        />
        <PettyCashReplenishmentEntrySection
          canAddSupplierName={partyStore.permissions.canCreate}
          page={page}
          onOpenSupplierDrawer={handleOpenSupplierDrawer}
          onOpenResponsibilityCenterDrawer={handleOpenResponsibilityCenterDrawer}
        />
        <TransactionSection number={5} title="Attachments & History">
          <div className="grid min-w-0 gap-4 2xl:grid-cols-2">
            <div className="rounded-md border border-darknavy/10 p-4">
              <h3 className="mb-3 text-sm font-semibold text-darknavy">Attachments</h3>
              <PettyCashReplenishmentFileAttachmentFields page={page} />
            </div>
            <div className="rounded-md border border-darknavy/10 p-4">
              <h3 className="mb-3 text-sm font-semibold text-darknavy">History</h3>
              <PettyCashReplenishmentActionHistory record={page.record} />
            </div>
          </div>
        </TransactionSection>
      </section>
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        title="Add Party"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={handleCreateParty}
      />
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isSupplierDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Vendor"
        title="Add Supplier"
        onAddRecord={partyStore.addRecord}
        onClose={() => {
          setPendingSupplierEntryId(null);
          setIsSupplierDrawerOpen(false);
        }}
        onCreateParty={handleCreateSupplier}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => {
          setPendingResponsibilityCenterEntryId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
        onSaved={(center) => {
          if (pendingResponsibilityCenterEntryId) {
            page.updateEntry(pendingResponsibilityCenterEntryId, {
              responsibilityCenterCode: center.code,
              responsibilityCenterName: center.name,
            });
          }
          setPendingResponsibilityCenterEntryId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
      />
      <PettyCashReplenishmentReportPreview
        isOpen={page.isPreviewOpen}
        onClose={() => page.setIsPreviewOpen(false)}
        onGeneratePdf={() => openPettyCashReplenishmentPdf(page.values, signatories, company)}
        page={page}
        signatories={signatories}
        company={company}
      />
    </>
  );
}
