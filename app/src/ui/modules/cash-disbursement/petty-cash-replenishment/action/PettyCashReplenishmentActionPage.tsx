"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  PettyCashReplenishmentActionTabs,
  PettyCashReplenishmentLink,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { usePettyCashReplenishmentActionPage } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentActionPage";
import { useHasActiveApprovalWorkflow } from "@/app/src/hooks/shared/approval-management/useHasActiveApprovalWorkflow";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import type { PettyCashReplenishmentActionMode } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import { PettyCashReplenishmentActionHeader } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentActionHeader";
import { PettyCashReplenishmentFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentFileAttachmentFields";
import { PettyCashReplenishmentDetailsFields } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentDetailsFields";
import { PettyCashReplenishmentEntrySection } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntrySection";
import { PettyCashReplenishmentNotFound } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentNotFound";
import { PettyCashReplenishmentReportPreview } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/reports/PettyCashReplenishmentReportPreview";
import { openPettyCashReplenishmentPdf } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/reports/PettyCashReplenishmentPdf";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ModuleTabs } from "@/app/src/ui/shared/module/module-tabs/ModuleTabs";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { ResolveFormSignatorySetup } from "@/app/src/services/modules/system-administration/form-signatory/FormSignatoryApi";
import { FormSignatoryQueryKeys } from "@/app/src/services/modules/system-administration/form-signatory/FormSignatoryQueryKeys";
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
  const accessToken = useAppStore((state) => state.accessToken);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const companyQuery = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined);
  const company = companyQuery.data;
  const signatoryQuery = useQuery({
    queryKey: FormSignatoryQueryKeys.resolve(activeBranchId, ["PCR"]),
    queryFn: () => ResolveFormSignatorySetup(accessToken, activeBranchId!, ["PCR"]),
    enabled: Boolean(accessToken && activeBranchId !== null),
  });
  const signatories = signatoryQuery.data?.rows ?? [];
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
      <section className="grid gap-5">
        <PettyCashReplenishmentActionHeader hasApprovalSetup={hasApprovalSetup} page={page} onPreview={() => page.setIsPreviewOpen(true)} />
        <ModuleTabs
          activeTab={page.activeTab}
          ariaLabel="Petty cash replenishment sections"
          tabs={PettyCashReplenishmentActionTabs}
          onTabChange={page.setActiveTab}
        />
        {page.activeTab === "details" ? (
          <>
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
          </>
        ) : (
          <PettyCashReplenishmentFileAttachmentFields page={page} />
        )}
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
