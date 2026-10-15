"use client";

import { useMemo, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { BillingHref } from "@/app/src/products/accounting/constants/sales/billing/BillingConstants";
import { useBillingActionForm } from "@/app/src/products/accounting/hooks/sales/billing/useBilling";
import type { BillingActionMode } from "@/app/src/products/accounting/types/sales/billing/BillingTypes";
import { BillingDetailsForm } from "@/app/src/products/accounting/ui/sales/billing/form/BillingContent";
import { BillingFormHeader } from "@/app/src/products/accounting/ui/sales/billing/form/BillingFormHeader";
import { BillingEntrySection } from "@/app/src/products/accounting/ui/sales/billing/entries/BillingEntrySection";
import { BillingNotFound } from "@/app/src/products/accounting/ui/sales/billing/overview/BillingNotFound";
import { openBillingPdf } from "@/app/src/products/accounting/ui/sales/billing/reports/BillingPdf";
import { BillingReportPreview } from "@/app/src/products/accounting/ui/sales/billing/reports/BillingReportPreview";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";
import { ModuleFileAttachmentFields } from "@/app/src/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";
import { SalesDocumentSupportSections } from "@/app/src/products/accounting/ui/transactions/sales/SalesDocumentSupportSections";
import { ModuleTransactionTracker } from "@/app/src/products/accounting/ui/transaction-screen/ModuleTransactionTracker";
import { CollectionReceiptHref } from "@/app/src/products/accounting/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { createProjectNameLookupOptions } from "@/app/src/products/accounting/data/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@/app/src/products/accounting/hooks/project-maintenance/useProjectMaintenance";
import toast from "react-hot-toast";
import { showApprovalRequiredToast } from "@/app/src/products/accounting/ui/transaction-screen/ApprovalRequiredToast";

export function BillingActionPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const invoiceForm = useBillingActionForm(mode, recordId, (savedRecord) => {
    if (mode === "add") {
      router.replace(`${BillingHref}/edit/${savedRecord.id}`);
    }
  });
  const projectOptionsQuery = useProjectMaintenanceLookup();
  const projectOptions = useMemo(
    () => createProjectNameLookupOptions({
      currentProjectCode: invoiceForm.values.projectCode,
      currentProjectName: invoiceForm.values.projectName,
      options: projectOptionsQuery.data ?? [],
    }),
    [invoiceForm.values.projectCode, invoiceForm.values.projectName, projectOptionsQuery.data],
  );

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code !== "CR") return;

    if (invoiceForm.values.status === "Posted") {
      router.push(getCollectionReceiptAddHref(recordId, invoiceForm.values.transactionNo));
      return;
    }

    if (invoiceForm.values.status === "For Approval" && recordId) {
      showBillingApprovalToast(recordId, invoiceForm.values.transactionNo);
      return;
    }

    if (isReadonly) {
      toast.error("Submit Billing for approval before proceeding to a Collection Receipt.");
      return;
    }

    const savedBilling = await invoiceForm.saveForWorkflow();
    if (!savedBilling) return;

    showBillingApprovalToast(savedBilling.id, savedBilling.transactionNo);
  }

  function showBillingApprovalToast(billingId: string, documentNo: string) {
    showApprovalRequiredToast({
      moduleCode: "B",
      moduleLabel: "Billing",
      documentNo,
      referenceId: billingId,
      returnTo: getCollectionReceiptAddHref(billingId, documentNo),
      navigate: router.push,
    });
  }

  if (invoiceForm.isRecordMissing) {
    return <BillingNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <BillingFormHeader
          mode={mode}
          recordId={recordId}
          onPreview={() => setIsReportPreviewOpen(true)}
          values={invoiceForm.values}
          onSubmit={invoiceForm.submitInvoice}
        />
        <ModuleTransactionTracker
          currentStep="B"
          onStepClick={handleTrackerStepClick}
          steps={[
            {
              code: "B",
              label: "Billing",
              documentNo: invoiceForm.values.transactionNo,
              href: recordId ? `${BillingHref}/view/${recordId}` : undefined,
            },
            {
              code: "CR",
              label: "Collection Receipt",
              href: `${CollectionReceiptHref}/add?source=billing&sourceNo=${encodeURIComponent(invoiceForm.values.transactionNo)}${
                recordId ? `&sourceId=${encodeURIComponent(recordId)}` : ""
              }`,
            },
          ]}
        />
        <div className="grid min-w-0 gap-5 xl:grid-cols-2">
          <TransactionSection number={1} title="Customer Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <BillingDetailsForm
                customerPartyOptions={invoiceForm.customerPartyOptions}
                isReadonly={isReadonly}
                projectOptions={projectOptions}
                responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
                section="customer"
                termOptions={invoiceForm.termOptions}
                values={invoiceForm.values}
                onUpdateField={invoiceForm.updateField}
              />
            </div>
          </TransactionSection>
          <TransactionSection number={2} title="Billing Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <BillingDetailsForm
                customerPartyOptions={invoiceForm.customerPartyOptions}
                isReadonly={isReadonly}
                projectOptions={projectOptions}
                responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
                section="invoice"
                termOptions={invoiceForm.termOptions}
                values={invoiceForm.values}
                onUpdateField={invoiceForm.updateField}
              />
            </div>
          </TransactionSection>
        </div>
        <TransactionSection number={3} title="Billing Details" collapsible flush>
          <BillingEntrySection
            customerPartyOptions={invoiceForm.customerPartyOptions}
            entryView="service"
            isReadonly={isReadonly}
            responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
            values={invoiceForm.values}
            onAccountingRowsChange={invoiceForm.updateAccountingEntries}
            onRowsChange={invoiceForm.updateLineEntries}
          />
        </TransactionSection>
        <TransactionSection number={4} title="Accounting Entries" collapsible flush>
          <BillingEntrySection
            customerPartyOptions={invoiceForm.customerPartyOptions}
            entryView="accounting"
            isReadonly={isReadonly}
            responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
            values={invoiceForm.values}
            onAccountingRowsChange={invoiceForm.updateAccountingEntries}
            onRowsChange={invoiceForm.updateLineEntries}
          />
        </TransactionSection>
        <SalesDocumentSupportSections
          number={5}
          apiPath="/accounting/sales/billing"
          recordId={recordId}
          status={invoiceForm.values.status}
          attachments={
            <ModuleFileAttachmentFields
              attachments={invoiceForm.values.attachments}
              inputId="billing-attachments"
              inputName="billing-attachments"
              isReadonly={isReadonly}
              title="Attach Billing Files"
              onAttachmentsChange={(attachments) => invoiceForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>
      <BillingReportPreview
        isOpen={isReportPreviewOpen}
        values={invoiceForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openBillingPdf(invoiceForm.values)}
      />
    </>
  );
}

function getCollectionReceiptAddHref(billingId: string | undefined, billingNo: string) {
  const query = new URLSearchParams({ source: "billing", sourceNo: billingNo });
  if (billingId) query.set("sourceId", billingId);
  return `${CollectionReceiptHref}/add?${query.toString()}`;
}

function getModeFromPathname(pathname: string): BillingActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
