"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { SalesInvoiceHref, SalesInvoiceModuleCode } from "@/app/src/constants/modules/sales/sales-invoice/SalesInvoiceConstants";
import {
  getInitialDeliveryReceipts,
  isDeliveryReceiptActiveStatus,
} from "@/app/src/data/modules/inventory/delivery-receipt/DeliveryReceiptData";
import { useSalesInvoiceActionForm } from "@/app/src/hooks/modules/sales/sales-invoice/useSalesInvoice";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useProjectMaintenanceStore } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import type {
  SalesInvoiceAccountEntry,
  SalesInvoiceActionMode,
  SalesInvoiceLineItem,
} from "@/app/src/types/modules/sales/sales-invoice/SalesInvoiceTypes";
import type { ModuleFileAttachment } from "@/app/src/types/shared/module/ModuleFileAttachmentTypes";
import { SalesInvoiceEntries } from "@/app/src/ui/modules/sales/sales-invoice/entries/SalesInvoiceEntries";
import { SalesInvoiceReportPreview } from "@/app/src/ui/modules/sales/sales-invoice/reports/SalesInvoiceReportPreview";
import { SalesInvoiceActionHeader } from "@/app/src/ui/modules/sales/sales-invoice/action/SalesInvoiceActionHeader";
import { SalesInvoiceDetailsForm } from "@/app/src/ui/modules/sales/sales-invoice/action/SalesInvoiceDetailsForm";
import type { AppCopyFromRecord } from "@/app/src/types/shared/transaction-setup/AppCopyFromTypes";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { TransactionFileAttachmentFields } from "@/app/src/ui/shared/transaction-setup/TransactionFileAttachmentFields";
import { SalesDocumentSupportSections } from "@/app/src/ui/modules/sales/shared/SalesDocumentSupportSections";
import { DeliveryReceiptHref } from "@/app/src/constants/modules/inventory/delivery-receipt/DeliveryReceiptConstants";
import { ModuleReferenceTable } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@/app/src/ui/shared/module/transaction-layout/ModuleTransactionTracker";

export function SalesInvoiceFormPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const invoiceForm = useSalesInvoiceActionForm(mode, recordId, (savedInvoice) => {
    if (mode === "add") {
      router.replace(`${SalesInvoiceHref}/view/${savedInvoice.id}`);
      return;
    }
    router.push(SalesInvoiceHref);
  });
  const { records: partyRecords } = usePartyManagementStore();
  const { projects } = useProjectMaintenanceStore();
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = partyRecords
      .filter((party) => party.status === "Active" && party.partyCodeNo.trim())
      .map((party) => ({
        description: party.partyTypes.join(", "),
        label: party.partyCodeNo,
        name: getPartyDisplayName(party),
        selectedDetails: party.partyCodeNo,
        value: party.partyCodeNo,
      }));
    if (invoiceForm.values.vceCode && !options.some((option) => option.value === invoiceForm.values.vceCode)) {
      options.unshift({
        description: "",
        label: invoiceForm.values.vceCode,
        name: invoiceForm.values.vceName || invoiceForm.values.vceCode,
        selectedDetails: invoiceForm.values.vceCode,
        value: invoiceForm.values.vceCode,
      });
    }
    return options;
  }, [invoiceForm.values.vceCode, invoiceForm.values.vceName, partyRecords]);
  const projectOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = projects
      .filter((project) => project.status === "Active" && project.projectCode.trim())
      .map((project) => ({
        label: project.projectCode,
        name: project.projectName,
        selectedDetails: project.projectCode,
        value: project.projectCode,
      }));
    if (invoiceForm.values.projectRef && !options.some((option) => option.value === invoiceForm.values.projectRef)) {
      options.unshift({
        label: invoiceForm.values.projectRef,
        name: invoiceForm.values.projectName || invoiceForm.values.projectRef,
        selectedDetails: invoiceForm.values.projectRef,
        value: invoiceForm.values.projectRef,
      });
    }
    return options;
  }, [invoiceForm.values.projectName, invoiceForm.values.projectRef, projects]);
  const deliveryReceiptCopyRecords = useMemo<AppCopyFromRecord[]>(
    () =>
      getInitialDeliveryReceipts()
        .filter((receipt) => receipt.status === "Posted" && isDeliveryReceiptActiveStatus(receipt.status))
        .map((receipt) => ({
          documentDate: receipt.documentDate,
          id: receipt.id,
          partyName: receipt.customerName,
          remarks: [receipt.referenceNo, `Qty: ${receipt.totalQuantity.toFixed(2)}`].filter(Boolean).join(" | "),
          source: "Delivery Receipt",
          sourceNo: receipt.transactionNo,
        })),
    [],
  );

  if (invoiceForm.isLoading) return null;
  if (invoiceForm.isRecordMissing)
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-white p-5 text-sm text-red-700">
        Sales invoice not found.
      </p>
    );

  function updateLineItems(lineItems: SalesInvoiceLineItem[]) {
    invoiceForm.updateField("lineItems", lineItems);
  }

  function updateAccountEntries(accountEntries: SalesInvoiceAccountEntry[]) {
    invoiceForm.updateField("accountEntries", accountEntries);
  }

  return (
    <>
      <section className="grid gap-5">
        <SalesInvoiceActionHeader
          copyFromRecords={deliveryReceiptCopyRecords}
          mode={mode}
          recordId={recordId}
          onCopyFromDeliveryReceipt={invoiceForm.copyFromDeliveryReceipts}
          onPreview={() => setIsReportPreviewOpen(true)}
          values={invoiceForm.values}
          onSubmit={invoiceForm.submitInvoice}
        />
        <ModuleTransactionTracker
          currentStep="SI"
          steps={[
            { code: "DR", label: "Delivery Receipt", documentNo: invoiceForm.values.drNo || undefined, href: DeliveryReceiptHref },
            {
              code: "SI",
              label: "Sales Invoice",
              documentNo: invoiceForm.values.transNo,
              href: recordId ? `${SalesInvoiceHref}/view/${recordId}` : undefined,
            },
            {
              code: "CR",
              label: "Collection Receipt",
              href:
                invoiceForm.values.status === "Approved" && recordId
                  ? `/cash-receipt/collection-receipt/add?source=sales-invoice&sourceId=${encodeURIComponent(recordId)}&sourceNo=${encodeURIComponent(invoiceForm.values.transNo)}`
                  : undefined,
            },
          ]}
        />
        <div className="grid min-w-0 gap-5 xl:grid-cols-2">
          <ModuleSection number={1} title="Customer Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <SalesInvoiceDetailsForm
                section="customer"
                isReadonly={isReadonly}
                partyOptions={partyOptions}
                projectOptions={projectOptions}
                values={invoiceForm.values}
                onUpdateField={invoiceForm.updateField}
              />
            </div>
          </ModuleSection>
          <ModuleSection number={2} title="Invoice Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <SalesInvoiceDetailsForm
                section="invoice"
                isReadonly={isReadonly}
                partyOptions={partyOptions}
                projectOptions={projectOptions}
                values={invoiceForm.values}
                onUpdateField={invoiceForm.updateField}
              />
            </div>
          </ModuleSection>
        </div>
        <ModuleReferenceTable
          number={3}
          collapsible
          rows={
            invoiceForm.values.drNo
              ? [
                  {
                    moduleRefNo: invoiceForm.values.drNo,
                    sourceModule: "Delivery Receipt",
                    referenceDate: getInitialDeliveryReceipts().find((record) => record.transactionNo === invoiceForm.values.drNo)
                      ?.documentDate,
                    onView: () => {
                      const receipt = getInitialDeliveryReceipts().find((record) => record.transactionNo === invoiceForm.values.drNo);
                      if (receipt) router.push(`${DeliveryReceiptHref}/view/${receipt.id}`);
                    },
                  },
                ]
              : []
          }
        />
        <ModuleSection number={4} title="Invoice Items" collapsible flush>
          <SalesInvoiceEntries
            entryView="items"
            accountRows={invoiceForm.values.accountEntries}
            isReadonly={isReadonly}
            rows={invoiceForm.values.lineItems}
            onAccountRowsChange={updateAccountEntries}
            onRowsChange={updateLineItems}
          />
        </ModuleSection>
        <ModuleSection number={5} title="Accounting Entries" collapsible flush>
          <SalesInvoiceEntries
            entryView="accounts"
            accountRows={invoiceForm.values.accountEntries}
            isReadonly={isReadonly}
            rows={invoiceForm.values.lineItems}
            onAccountRowsChange={updateAccountEntries}
            onRowsChange={updateLineItems}
          />
        </ModuleSection>
        <SalesDocumentSupportSections
          number={6}
          apiPath="/sales/sales-invoice"
          recordId={recordId}
          status={invoiceForm.values.status}
          attachments={
            <TransactionFileAttachmentFields<ModuleFileAttachment>
              attachments={invoiceForm.values.attachments}
              inputId="sales-invoice-attachments"
              inputName="sales-invoice-attachments"
              isReadonly={isReadonly}
              compact
              enableOcr
              moduleCode={SalesInvoiceModuleCode}
              uploadTitle="Attach Sales Invoice Files"
              onAttachmentsChange={(attachments) => invoiceForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>
      <SalesInvoiceReportPreview
        isOpen={isReportPreviewOpen}
        values={invoiceForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onPrint={() => window.print()}
      />
    </>
  );
}

function getModeFromPathname(pathname: string): SalesInvoiceActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
