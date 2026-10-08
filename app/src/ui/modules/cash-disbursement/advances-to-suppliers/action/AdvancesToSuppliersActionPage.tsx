"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdvancesToSuppliersLink } from "@/app/src/constants/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersConstants";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { useAdvancesToSuppliersActionPage } from "@/app/src/hooks/modules/cash-disbursement/advances-to-suppliers/useAdvancesToSuppliersActionPage";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useProjectMaintenanceStore } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { useDisbursementTypeStore } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementType";
import type { DisbursementType } from "@/app/src/types/modules/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { AdvancesToSuppliersActionMode } from "@/app/src/types/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersTypes";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import { AdvancesToSuppliersActionHeader } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersActionHeader";
import { ModuleStickyActionHeader } from "@/app/src/ui/shared/module/layout/ModuleStickyActionHeader";
import { AdvancesToSuppliersApprovalAuditSection } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersApprovalAuditSection";
import { AdvancesToSuppliersDetailsFields } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersDetailsFields";
import { AdvancesToSuppliersNotFound } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersNotFound";
import { AdvancesToSuppliersReportPreview } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/reports/AdvancesToSuppliersReportPreview";
import { openAdvancesToSuppliersPdf } from "@/app/src/ui/modules/cash-disbursement/advances-to-suppliers/reports/AdvancesToSuppliersPdf";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { DisbursementTypeDrawer } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeDrawer";

export function AdvancesToSuppliersActionPage({ mode }: { mode: AdvancesToSuppliersActionMode }) {
  const router = useRouter();
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isDisbursementTypeDrawerOpen, setIsDisbursementTypeDrawerOpen] = useState(false);
  const partyStore = usePartyManagementStore();
  const projectStore = useProjectMaintenanceStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const disbursementTypeStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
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
  function handleCreateDisbursementType(record?: DisbursementType) {
    if (!record) return;
    const account = record.generatedAccounts.find((item) => item.role === "EXPENSE") ?? record.generatedAccounts[0];
    page.updateField("disbursementTypeId", record.id);
    page.updateField("disbursementType", record.disbursementTypeName);
    page.updateField("accountId", account?.chartAccountId ?? record.expenseCoaId ?? "");
    page.updateField("accountCode", account?.accountCode ?? "");
    page.updateField("accountTitle", account?.accountTitle ?? "");
    page.handleAccountLookupOpen();
    setIsDisbursementTypeDrawerOpen(false);
  }
  return (
    <>
      <section className="grid gap-5">
        <ModuleStickyActionHeader>
        <AdvancesToSuppliersActionHeader page={page} onPreview={() => page.setIsPreviewOpen(true)} />
        </ModuleStickyActionHeader>
        <AdvancesToSuppliersDetailsFields
            canAddDisbursementType={disbursementTypeStore.permissions.canCreate}
            canAddPartyName={partyStore.permissions.canCreate}
            canAddProjectName={projectStore.permissions.canCreate}
            canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
            page={page}
            onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
            onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
            onOpenResponsibilityCenterDrawer={() => setIsResponsibilityCenterDrawerOpen(true)}
            onOpenDisbursementTypeDrawer={() => setIsDisbursementTypeDrawerOpen(true)}
        />
        <AdvancesToSuppliersApprovalAuditSection page={page} />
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
      <DisbursementTypeDrawer
        isOpen={!page.isReadonly && isDisbursementTypeDrawerOpen}
        kind="disbursement"
        mode="add"
        permissions={disbursementTypeStore.permissions}
        onClose={() => setIsDisbursementTypeDrawerOpen(false)}
        onSaved={handleCreateDisbursementType}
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
