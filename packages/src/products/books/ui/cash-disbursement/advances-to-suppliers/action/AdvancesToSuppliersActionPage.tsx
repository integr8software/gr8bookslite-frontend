"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdvancesToSuppliersLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { useAdvancesToSuppliersActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/advances-to-suppliers/useAdvancesToSuppliersActionPage";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { AdvancesToSuppliersActionMode } from "@gr8books/frontend/products/books/types/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { AdvancesToSuppliersActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersActionHeader";
import { ModuleStickyActionHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStickyActionHeader";
import { AdvancesToSuppliersApprovalAuditSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersApprovalAuditSection";
import { AdvancesToSuppliersDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersDetailsFields";
import { AdvancesToSuppliersNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersNotFound";
import { AdvancesToSuppliersReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursement/advances-to-suppliers/reports/AdvancesToSuppliersReportPreview";
import { openAdvancesToSuppliersPdf } from "@gr8books/frontend/products/books/ui/cash-disbursement/advances-to-suppliers/reports/AdvancesToSuppliersPdf";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/project-maintenance/ProjectMaintenanceDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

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
        <TransactionTotalsSummary
          number={5}
          title="Advances to Suppliers Totals"
          rows={[{ label: "Basis Amount", value: formatAdvancesToSuppliersSummaryMoney(page.values.totalPoAmount, page.values.currency) }]}
          totalValue={formatAdvancesToSuppliersSummaryMoney(page.values.advancePaymentAmount, page.values.currency)}
          totalLabel="Total Amount"
          className="[&_h2]:text-black [&_dt]:text-black [&_dd]:text-black"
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

function formatAdvancesToSuppliersSummaryMoney(amount: number | string, currency: string, deduction = false) {
  return `${deduction ? "− " : ""}${currency.trim() || "PHP"} ${formatAmount(parseMoneyNumberInput(amount))}`;
}
