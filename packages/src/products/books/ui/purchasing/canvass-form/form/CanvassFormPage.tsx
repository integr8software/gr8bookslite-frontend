"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CanvassFormHref } from "@gr8books/frontend/products/books/constants/purchasing/canvass-form/CanvassFormConstants";
import { useCanvassFormActionPage } from "@gr8books/frontend/products/books/hooks/purchasing/canvass-form/useCanvassFormActionPage";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { CanvassFormDetailsForm } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/form/CanvassFormFieldContent";
import { CanvassFormEntrySection } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/entries/CanvassFormEntrySection";
import { CanvassFormAccountingEntrySection } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/entries/CanvassFormAccountingEntrySection";
import { CanvassFormFormHeader } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/form/CanvassFormPageHeader";
import { CanvassFormReportPreview } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/reports/CanvassFormReportPreview";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";

export function CanvassFormActionPage() {
  return (
    <Suspense fallback={<CanvassFormSkeleton />}>
      <CanvassFormActionPageInner />
    </Suspense>
  );
}

function CanvassFormActionPageInner() {
  const page = useCanvassFormActionPage();
  const partyStore = usePartyManagementStore();
  const supplierOptions = useMemo(
    () =>
      partyStore.records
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
        })),
    [partyStore.records],
  );

  if (page.needsRecord && !page.existingForm) {
    return <CanvassFormNotFound />;
  }

  return (
    <section className="grid gap-5">
      <CanvassFormFormHeader
        copyFromRecords={page.copyFromRecords}
        isSubmitting={page.isSubmitting}
        mode={page.mode}
        recordId={page.recordId}
        values={page.values}
        onCopyFromSource={page.copyFromSourceRecords}
        onPreview={() => page.setShowPreview(true)}
        onSubmit={page.handleSubmit}
      />
      <CanvassFormDetailsForm isReadonly={page.isReadonly} values={page.values} onUpdateField={page.updateField} />
      <ModuleReferenceTable
        number={3}
        collapsible
        rows={[
          { moduleRefNo: page.values.prNo.trim() || "â€”", sourceModule: "Purchase Request" },
          { moduleRefNo: page.values.poNo.trim() || "â€”", sourceModule: "Purchase Order" },
        ]}
      />
      <TransactionSection number={4} title="Canvass Details" flush collapsible>
        <CanvassFormEntrySection
        accountingRows={page.values.accountingEntries}
        error={page.errors.items}
        itemDescriptionOptions={page.itemDescriptionOptions}
        isReadonly={page.isReadonly}
        purchaseType={page.values.purchaseType}
        rows={page.values.items}
        serviceDescriptionOptions={page.serviceDescriptionOptions}
        supplierOptions={supplierOptions}
        onAccountingRowsChange={page.updateAccountingEntries}
        onRowsChange={page.updateItems}
        />
      </TransactionSection>
      <TransactionSection number={5} title="Accounting Entries" flush collapsible>
        <CanvassFormAccountingEntrySection
          error={page.errors.items}
          isReadonly={page.isReadonly}
          rows={page.values.accountingEntries}
          onRowsChange={page.updateAccountingEntries}
        />
      </TransactionSection>
      <TransactionSection number={6} title="Approval & Audit" flush collapsible>
        <ModuleApprovalAuditPanel
          layout="default"
          currentApprover="-"
          approvalLevel="-"
          remarks={page.values.remarks}
          onRemarksChange={(remarks) => page.updateField("remarks", remarks)}
          approvalHistory={[
            { label: page.values.status, detail: "Current transaction status", active: true },
            ...(page.values.status === "For Approval" ? [{ label: "Pending approval" }] : []),
          ]}
          auditTrail={[]}
        />
      </TransactionSection>
      <CanvassFormReportPreview isOpen={page.showPreview} record={page.previewRecord} onClose={() => page.setShowPreview(false)} />
    </section>
  );
}

function CanvassFormNotFound() {
  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Canvass Order Not Found"
        description="The selected canvass order could not be found."
        actions={
          <Link href={CanvassFormHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to List
          </Link>
        }
      />
    </section>
  );
}

function CanvassFormSkeleton() {
  return (
    <section className="grid gap-5">
      <div className="h-36 animate-pulse rounded-xl bg-white shadow-sm" />
      <div className="h-96 animate-pulse rounded-lg bg-white shadow-sm" />
    </section>
  );
}
