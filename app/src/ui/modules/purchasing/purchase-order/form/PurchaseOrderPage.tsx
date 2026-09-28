"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PurchaseOrderHref } from "@/app/src/constants/modules/purchasing/purchase-order/PurchaseOrderConstants";
import { usePurchaseOrderFormPage } from "@/app/src/hooks/modules/purchasing/purchase-order/usePurchaseOrderFormPage";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { formatPurchaseTypesFromSelection } from "@/app/src/data/modules/party-management/PartyPurchaseTypeData";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  formatPartyAddress,
  generateDefaultPaymentSchedule,
  getPurchaseOrderPartyAddress,
  getPurchaseOrderTotals,
  hasPartyTaxInformation,
  recalculatePurchaseOrderItem,
} from "@/app/src/data/modules/purchasing/purchase-order/PurchaseOrderData";
import { useTermDropdownOptions } from "@/app/src/hooks/modules/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import { useAlphanumericTaxCodes } from "@/app/src/hooks/shared/tax/useAlphanumericTaxCodeOptions";
import { getPartyDefaultEwtCode } from "@/app/src/data/shared/tax/PartyTaxDefaultsData";
import { getEwtPercentFromCode } from "@/app/src/data/shared/tax/TaxData";
import { PurchaseOrderDetailsForm } from "@/app/src/ui/modules/purchasing/purchase-order/form/PurchaseOrderFieldContent";
import { PurchaseOrderFormHeader } from "@/app/src/ui/modules/purchasing/purchase-order/form/PurchaseOrderPageHeader";
import { PurchaseOrderEntrySection } from "@/app/src/ui/modules/purchasing/purchase-order/entries/PurchaseOrderEntrySection";
import { PurchaseOrderReportPreview } from "@/app/src/ui/modules/purchasing/purchase-order/reports/PurchaseOrderReportPreview";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { ModuleReferenceTable } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { PurchaseOrderFileAttachmentFields } from "@/app/src/ui/modules/purchasing/purchase-order/action/PurchaseOrderFileAttachmentFields";
import { applyPurchaseOrderOcr } from "@/app/src/services/ocr/mappers/PurchaseOrderOcrMapper";
import { useProjectMaintenanceLookup } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { createProjectCodeLookupOptions } from "@/app/src/data/modules/project-maintenance/ProjectMaintenanceLookupData";
import { useTransactionAuditTrail } from "@/app/src/hooks/shared/audit-logs/useTransactionAuditTrail";
import { WorkspaceAuditLogsHref } from "@/app/src/constants/workspace/audit-logs/WorkspaceAuditLogConstants";

export function PurchaseOrderActionPage() {
  return (
    <Suspense fallback={<PurchaseOrderFormSkeleton />}>
      <PurchaseOrderActionPageInner />
    </Suspense>
  );
}

function PurchaseOrderActionPageInner() {
  const page = usePurchaseOrderFormPage();
  const audit = useTransactionAuditTrail("Purchase Order", page.existingOrder?.id);
  const partyStore = usePartyManagementStore();
  const projectOptionsQuery = useProjectMaintenanceLookup();
  const termDropdown = useTermDropdownOptions();
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const partyOptions = useMemo(
    () => createPartyOptions(partyStore.records, page.values),
    [page.values, partyStore.records],
  );
  const projectOptions = useMemo(
    () => createProjectCodeLookupOptions({
      currentProjectCode: page.values.projectCode,
      currentProjectName: page.values.projectName,
      options: projectOptionsQuery.data ?? [],
    }),
    [page.values.projectCode, page.values.projectName, projectOptionsQuery.data],
  );
  const referenceRows = useMemo(() => {
    const references = [
      ...(page.values.prNo ? page.values.prNo.split(/[;,]/) : []),
      ...page.values.items.flatMap((item) => [item.linePrNo, item.canvassNo]),
    ];
    return [...new Set(references.map((reference) => reference.trim()).filter(Boolean))].map((reference, index) => ({
      moduleRefNo: reference,
      sourceModule: reference.toLowerCase().startsWith("cf") ? "Canvass Form" : "Purchase Request",
      otherRefNo: "-",
      referenceDate: "-",
      id: index,
    }));
  }, [page.values.items, page.values.prNo]);
  const auditTrailHref = `${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Purchase Order")}&dateRange=all`;

  if (page.needsRecord && !page.existingOrder && !page.isRecordLoading) {
    return <PurchaseOrderNotFound />;
  }

  return (
    <section className="grid gap-5">
      <PurchaseOrderFormHeader
        copyFromRecords={page.copyFromRecords}
        isSubmitting={page.isSubmitting}
        mode={page.mode}
        recordId={page.recordId}
        values={page.values}
        onCopyFromSource={page.copyFromSourceRecords}
        onPreview={() => page.setShowPreview(true)}
        onSubmit={page.handleSubmit}
      />

      <PurchaseOrderDetailsForm
            isReadonly={page.isReadonly}
            isTransactionNumberReadonly={page.isTransactionNumberReadonly}
            partyOptions={partyOptions}
            projectOptions={projectOptions}
            values={page.values}
            onSelectParty={(partyCode) => {
              const party = partyStore.records.find((record) => record.partyCodeNo === partyCode);
              const termName = party?.termName ?? "";
              const termId = party?.termId ?? "";

              page.updateField("partyId", party?.id ?? "");
              page.updateField("vceCode", party?.partyCodeNo ?? "");
              page.updateField("vceName", party ? getPartyDisplayName(party) : "");
              page.updateField("address", party ? formatPartyAddress(getPurchaseOrderPartyAddress(party)) : "");
              page.updateField("emailAddress", party?.email ?? "");
              page.updateField("contactNo", party?.contactNo ?? "");
              page.updateField("termId", termId);
              page.updateField("termsOfPayment", termName);
              if (party?.purchaseType) {
                page.updateField("purchaseType", formatPurchaseTypesFromSelection(party.purchaseType));
              }

              const partyAtcCode = party?.atcCode || getPartyDefaultEwtCode(party, taxCodes) || "";
              const partyEwtRate = partyAtcCode ? getEwtPercentFromCode(partyAtcCode, taxCodes) : 0;
              const partyEwtStr = partyAtcCode && partyEwtRate ? `${partyEwtRate}%` : "";

              // Check if party has tax information recorded (Input VAT, EWT, WVAT, FWT, or ATC Code)
              const hasPartyTaxInfo = Boolean(
                hasPartyTaxInformation(party) || partyAtcCode || partyEwtStr,
              );

              // If party has tax info, default to VAT Inc and VATable: True; only off if none recorded
              const nextVatMode: "VAT Inc" | "VAT Ex" = hasPartyTaxInfo ? "VAT Inc" : "VAT Ex";
              const nextVatInclusiveStr = nextVatMode === "VAT Inc" ? "True" : "False";

              page.updateField("vatInclusiveMode", nextVatMode);

              const updatedItems = page.values.items.map((item) => {
                const itemAtcCode = item.atcCode || partyAtcCode;
                const itemEwt = item.ewt || partyEwtStr;
                const isVatable = Boolean(hasPartyTaxInfo || itemAtcCode || itemEwt);

                return recalculatePurchaseOrderItem({
                  ...item,
                  vatable: isVatable ? "True" : "False",
                  vatInclusive: nextVatInclusiveStr,
                  atcCode: itemAtcCode,
                  ewt: itemEwt,
                });
              });
              page.updateItems(updatedItems);

              if (termId || termName) {
                const nextSchedules = generateDefaultPaymentSchedule(
                  page.values.documentDate,
                  termId || termName,
                  getPurchaseOrderTotals({ items: updatedItems }).grossAmount,
                  termDropdown.terms,
                );
                page.updateField("paymentSchedules", nextSchedules);
              }
            }}
            onSelectProject={(projectCode) => {
              if (page.isReadonly || page.values.copyFromSource) return;

              const selectedProject = (projectOptionsQuery.data ?? []).find(
                (project) => (project.projectCode || project.projectName).toLowerCase() === projectCode.toLowerCase(),
              );
              page.updateField("projectResponsibilityCenterId", selectedProject?.id ?? "");
              page.updateField("projectCode", selectedProject?.projectCode || projectCode);
              page.updateField("projectName", selectedProject?.projectName ?? "");
            }}
            onUpdateField={page.updateField}
            onUpdateVatInclusiveMode={(nextMode) => {
              const nextVatIncStr = nextMode === "VAT Inc" ? "True" : "False";
              const updatedItems = page.values.items.map((item) =>
                recalculatePurchaseOrderItem({
                  ...item,
                  vatInclusive: nextVatIncStr,
                }),
              );
              page.updateItems(updatedItems);
            }}
          />

      <ModuleReferenceTable rows={referenceRows} number={3} collapsible />

      <ModuleSection number={4} title="Purchase Order Details" flush collapsible>
          <PurchaseOrderEntrySection
            tab="details"
            accountingRows={page.values.accountingEntries}
            error={page.errors.items}
            itemDescriptionOptions={page.itemDescriptionOptions}
            isReadonly={page.isReadonly}
            purchaseType={page.values.purchaseType}
            vatInclusiveMode={page.values.vatInclusiveMode ?? "VAT Inc"}
            copyFromSource={page.values.copyFromSource}
            rows={page.values.items}
            serviceDescriptionOptions={page.serviceDescriptionOptions}
            onAccountingRowsChange={page.updateAccountingEntries}
            onRowsChange={page.updateItems}
          />
      </ModuleSection>

      <ModuleSection number={5} title="Attachments, Approval & Audit" flush collapsible>
        <ModuleApprovalAuditPanel
          compact
          layout="three-column"
          currentApprover="-"
          approvalLevel="-"
          approvalHistory={[
            { label: "Purchase Order created", detail: "Purchase order was created.", completed: true },
            {
              label: page.values.status === "Draft" ? "Submit for approval" : "Submitted for approval",
              detail: page.values.status === "Draft" ? "Waiting for submission." : "Purchase order entered the approval workflow.",
              completed: page.values.status !== "Draft",
              active: page.values.status === "Draft",
            },
            {
              label: page.values.status === "Posted" ? "Approved" : page.values.status === "Disapproved" ? "Disapproved" : page.values.status === "Cancelled" ? "Cancelled" : "Approval routing",
              detail: page.values.status === "For Approval" ? "Waiting for an approver to be assigned." : `Current transaction status: ${page.values.status}.`,
              completed: page.values.status === "Posted",
              rejected: page.values.status === "Disapproved",
              active: page.values.status === "For Approval",
            },
          ]}
          auditTrail={audit.timeline}
          auditTrailTotalCount={audit.total}
          auditTrailHref={auditTrailHref}
          attachments={
            <PurchaseOrderFileAttachmentFields
              attachments={page.values.attachments}
              compact
              isReadonly={page.isReadonly}
              onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
              onOcrApply={(attachments) => page.applyOcrValues((current) => applyPurchaseOrderOcr(current, attachments, partyStore.records))}
            />
          }
        />
      </ModuleSection>
      <PurchaseOrderReportPreview isOpen={page.showPreview} record={page.previewRecord} onClose={() => page.setShowPreview(false)} />
    </section>
  );
}

function createPartyOptions(
  records: PartyInformationRecord[],
  values: { vceCode: string; vceName: string },
): AppAdvancedDropdownOption[] {
  const options = records
    .filter(
      (record) =>
        record.status === "Active" &&
        record.partyCodeNo.trim() !== "" &&
        record.partyTypes.some((partyType) => partyType.trim().toUpperCase() === "VENDOR"),
    )
    .map((record) => ({
      description: record.partyTypes.join(", "),
      label: record.partyCodeNo,
      name: getPartyDisplayName(record),
      selectedDetails: record.partyCodeNo,
      value: record.partyCodeNo,
    }));
  const selectedValue = values.vceCode;

  if (selectedValue && !options.some((option) => option.value === selectedValue)) {
    options.unshift({
      description: "Current party",
      label: values.vceCode,
      name: values.vceName || values.vceCode,
      selectedDetails: values.vceCode,
      value: selectedValue,
    });
  }

  return options;
}


function PurchaseOrderNotFound() {
  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Purchase Order Not Found"
        description="The selected purchase order could not be found."
        actions={
          <Link href={PurchaseOrderHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to List
          </Link>
        }
      />
    </section>
  );
}

function PurchaseOrderFormSkeleton() {
  return (
    <section className="grid gap-5">
      <div className="h-36 animate-pulse rounded-xl bg-white shadow-sm" />
      <div className="h-96 animate-pulse rounded-lg bg-white shadow-sm" />
    </section>
  );
}
