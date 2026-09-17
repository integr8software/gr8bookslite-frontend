"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AdvancesToSuppliersActionTabs,
  AdvancesToSuppliersLink,
} from "@/app/src/constants/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersConstants";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { useAdvancesToSuppliersActionPage } from "@/app/src/hooks/modules/cash-disbursement/advances-to-suppliers/useAdvancesToSuppliersActionPage";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useProjectMaintenanceStore } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenter";
import type { AdvancesToSuppliersActionMode } from "@/app/src/types/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersTypes";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import { AdvancesToSuppliersActionHeader } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersActionHeader";
import { AdvancesToSuppliersFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersFileAttachmentFields";
import { AdvancesToSuppliersDetailsFields } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersDetailsFields";
import { AdvancesToSuppliersNotFound } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersNotFound";
import { AdvancesToSuppliersReportPreview } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/reports/AdvancesToSuppliersReportPreview";
import { openAdvancesToSuppliersPdf } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/reports/AdvancesToSuppliersPdf";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ModuleTabs } from "@/app/src/ui/shared/module/module-tabs/ModuleTabs";

export function AdvancesToSuppliersActionPage({ mode }: { mode: AdvancesToSuppliersActionMode }) {
  const router = useRouter();
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const partyStore = usePartyManagementStore();
  const projectStore = useProjectMaintenanceStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const page = useAdvancesToSuppliersActionPage({
    mode,
    onSaved: () => router.push(AdvancesToSuppliersLink),
  });
  if (page.isRecordMissing) return <AdvancesToSuppliersNotFound />;
  function handleCreateParty(record: PartyInformationRecord) {
    page.updateField("partyCode", record.partyCodeNo);
    page.updateField("partyName", getPartyDisplayName(record));
    setIsPartyDrawerOpen(false);
  }
  return (
    <>
      <section className="grid gap-5">
        <AdvancesToSuppliersActionHeader page={page} onPreview={() => page.setIsPreviewOpen(true)} />
        <ModuleTabs
          activeTab={page.activeTab}
          ariaLabel="Advances to Suppliers sections"
          tabs={AdvancesToSuppliersActionTabs}
          onTabChange={page.setActiveTab}
        />
        {page.activeTab === "details" ? (
          <AdvancesToSuppliersDetailsFields
            canAddPartyName={partyStore.permissions.canCreate}
            canAddProjectName={projectStore.permissions.canCreate}
            canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
            page={page}
            onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
            onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
            onOpenResponsibilityCenterDrawer={() => setIsResponsibilityCenterDrawerOpen(true)}
          />
        ) : (
          <AdvancesToSuppliersFileAttachmentFields page={page} />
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
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => setIsResponsibilityCenterDrawerOpen(false)}
        onSaved={(center) => {
          page.updateField("responsibilityCenterCode", center.code);
          page.updateField("responsibilityCenter", center.name);
          setIsResponsibilityCenterDrawerOpen(false);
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
      <AdvancesToSuppliersReportPreview
        isOpen={page.isPreviewOpen}
        onClose={() => page.setIsPreviewOpen(false)}
        onGeneratePdf={() => openAdvancesToSuppliersPdf(page.values)}
        page={page}
      />
    </>
  );
}
