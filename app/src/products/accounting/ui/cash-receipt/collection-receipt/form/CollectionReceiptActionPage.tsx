"use client";

import dynamic from "next/dynamic";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  InitialAppDisbursementTypeRecords,
  type AppDisbursementTypeRecord,
} from "@/app/src/products/accounting/ui/transactions/dialogs/AppDisbursementTypeDialog";
import { useCollectionReceiptActionForm } from "@/app/src/products/accounting/hooks/cash-receipt/collection-receipt/useCollectionReceipt";
import { useCollectionReceiptCopyFrom } from "@/app/src/products/accounting/hooks/cash-receipt/collection-receipt/useCollectionReceiptCopyFrom";
import type { CollectionReceiptModuleConfig } from "@/app/src/products/accounting/hooks/cash-receipt/collection-receipt/useCollectionReceipt";
import { CollectionReceiptHref } from "@/app/src/products/accounting/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { BillingHref } from "@/app/src/products/accounting/constants/sales/billing/BillingConstants";
import { DeliveryReceiptHref } from "@/app/src/products/accounting/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesInvoiceHref } from "@/app/src/products/accounting/constants/sales/sales-invoice/SalesInvoiceConstants";
import { SalesOrderHref } from "@/app/src/products/accounting/constants/sales/sales-order/SalesOrderConstants";
import { SalesQuotationHref } from "@/app/src/products/accounting/constants/sales/sales-quotation/SalesQuotationConstants";
import { getPartyDisplayName } from "@/app/src/products/accounting/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@/app/src/products/accounting/hooks/party-management/usePartyManagement";
import { usePaymentTypeStore } from "@/app/src/products/accounting/hooks/financial-maintenance/payment-type/usePaymentType";
import type {
  CollectionReceiptActionMode,
  CollectionReceiptCopyFromRecord,
  CollectionReceiptSourceReference,
} from "@/app/src/products/accounting/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import type {
  DisbursementPaymentMethod,
  DisbursementType,
} from "@/app/src/products/accounting/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { PaymentTypeRecord } from "@/app/src/products/accounting/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { PartyInformationRecord } from "@/app/src/products/accounting/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { CollectionReceiptActionHeader } from "@/app/src/products/accounting/ui/cash-receipt/collection-receipt/form/CollectionReceiptActionHeader";
import { CollectionReceiptDetailsForm } from "@/app/src/products/accounting/ui/cash-receipt/collection-receipt/form/CollectionReceiptDetailsForm";
import { CollectionReceiptEntries } from "@/app/src/products/accounting/ui/cash-receipt/collection-receipt/entries/CollectionReceiptEntries";
import { CollectionReceiptNotFound } from "@/app/src/products/accounting/ui/cash-receipt/collection-receipt/overview/CollectionReceiptNotFound";
import { openCollectionReceiptPdf } from "@/app/src/products/accounting/ui/cash-receipt/collection-receipt/reports/CollectionReceiptPdf";
import { CollectionReceiptReportPreview } from "@/app/src/products/accounting/ui/cash-receipt/collection-receipt/reports/CollectionReceiptReportPreview";
import { ReceiptFileAttachmentFields } from "@/app/src/products/accounting/ui/cash-receipt/shared/ReceiptFileAttachmentFields";
import { PartyManagementDrawer } from "@/app/src/products/accounting/ui/party-management/dialogs/PartyManagementDrawer";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@/app/src/products/accounting/ui/transaction-screen/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@/app/src/products/accounting/ui/transaction-screen/ModuleTransactionTracker";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { SalesDocumentSupportSections } from "@/app/src/products/accounting/ui/transactions/sales/SalesDocumentSupportSections";

const AppPaymentTypeDialog = dynamic(
  () => import("@/app/src/products/accounting/ui/transactions/dialogs/AppPaymentTypeDialog").then((module) => module.AppPaymentTypeDialog),
  { ssr: false },
);

const AppDisbursementTypeDialog = dynamic(
  () => import("@/app/src/products/accounting/ui/transactions/dialogs/AppDisbursementTypeDialog").then((module) => module.AppDisbursementTypeDialog),
  { ssr: false },
);

type CollectionReceiptActionPageProps<
  TReceipt = Parameters<typeof useCollectionReceiptActionForm>[3] extends CollectionReceiptModuleConfig<infer TConfigReceipt>
    ? TConfigReceipt
    : never,
> = CollectionReceiptModuleConfig<TReceipt> & {
  baseHref?: string;
  copyFromRecords?: CollectionReceiptCopyFromRecord[];
  copyFromSources?: string[];
  notFoundFallback?: ReactNode;
  receiptCodeLabel?: string;
  receiptLabel?: string;
};

export function CollectionReceiptActionPage<TReceipt>({
  api,
  baseHref = CollectionReceiptHref,
  copyFromRecords,
  copyFromSources,
  notFoundFallback,
  receiptCodeLabel = "CR",
  receiptLabel = "Collection Receipt",
  storageKey,
}: CollectionReceiptActionPageProps<TReceipt> = {}) {
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const billingCopyFromRecords = useCollectionReceiptCopyFrom(activeBranchId);
  const availableCopyFromRecords = copyFromRecords ?? billingCopyFromRecords;
  const appliedSourceId = useRef<string | null>(null);
  const receiptForm = useCollectionReceiptActionForm(
    mode,
    recordId,
    (savedReceipt) => {
      if (mode === "add") {
        router.replace(`${baseHref}/view/${savedReceipt.id}`);
        return;
      }

      router.push(baseHref);
    },
    {
      api,
      copyFromRecords: availableCopyFromRecords,
      receiptLabel: receiptLabel.toLowerCase(),
      submitForApprovalOnCreate: true,
      transactionNumberCode: receiptCodeLabel,
      storageKey,
    },
  );
  const paymentTypeStore = usePaymentTypeStore();
  const partyStore = usePartyManagementStore();
  const [isPaymentTypeDialogOpen, setIsPaymentTypeDialogOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isCollectionTypeDialogOpen, setIsCollectionTypeDialogOpen] = useState(false);
  const [collectionTypeRecords, setCollectionTypeRecords] = useState(InitialAppDisbursementTypeRecords);
  const partyOptions = useMemo(() => createPartyOptions(partyStore.records), [partyStore.records]);
  const paymentTypeOptions = useMemo(() => createPaymentTypeOptions(paymentTypeStore.paymentTypes), [paymentTypeStore.paymentTypes]);
  const sourceKey = searchParams.get("source")?.replaceAll("-", " ").toLowerCase() ?? null;
  const sourceId = searchParams.get("sourceId");
  const sourceNo = searchParams.get("sourceNo");
  const linkedSourceRecord = availableCopyFromRecords.find(
    (record) => record.source.toLowerCase() === sourceKey && record.sourceRecordId === sourceId,
  ) ?? availableCopyFromRecords.find((record) => record.sourceNo === receiptForm.values.referenceNo);
  const isSalesInvoiceSource = linkedSourceRecord?.source === "Sales Invoice" || sourceKey === "sales invoice";
  const salesInvoiceSourceReferences = isSalesInvoiceSource ? linkedSourceRecord?.sourceReferences ?? [] : [];

  useEffect(() => {
    if (mode !== "add" || !sourceId || !sourceKey || appliedSourceId.current === sourceId) return;
    const sourceRecord = availableCopyFromRecords.find(
      (record) => record.source.toLowerCase() === sourceKey && record.sourceRecordId === sourceId,
    );
    if (!sourceRecord) return;
    receiptForm.applyCopyFrom([sourceRecord.id]);
    appliedSourceId.current = sourceId;
  }, [availableCopyFromRecords, mode, receiptForm.applyCopyFrom, sourceId, sourceKey]);

  useEffect(() => {
    if (mode !== "add" || !sourceNo || receiptForm.values.referenceNo) return;
    receiptForm.updateField("referenceNo", sourceNo);
  }, [mode, receiptForm.updateField, receiptForm.values.referenceNo, sourceNo]);

  if (receiptForm.isNotFound) {
    return notFoundFallback ?? <CollectionReceiptNotFound />;
  }

  function createCollectionType(record: AppDisbursementTypeRecord) {
    setCollectionTypeRecords((currentRecords) => [record, ...currentRecords]);

    return record;
  }

  function updateCollectionType(record: AppDisbursementTypeRecord) {
    setCollectionTypeRecords((currentRecords) =>
      currentRecords.map((currentRecord) => (currentRecord.id === record.id ? record : currentRecord)),
    );

    return record;
  }

  return (
    <>
      <section className="grid gap-5">
        <CollectionReceiptActionHeader
          baseHref={baseHref}
          copyFromRecords={availableCopyFromRecords}
          copyFromSources={copyFromSources}
          mode={mode}
          recordId={recordId}
          receiptLabel={receiptLabel}
          values={receiptForm.values}
          onCopyFrom={receiptForm.applyCopyFrom}
          onPreview={() => setIsReportPreviewOpen(true)}
          onSubmit={receiptForm.submitReceipt}
        />
        <ModuleTransactionTracker
          currentStep="CR"
          steps={[
            ...(isSalesInvoiceSource
              ? salesInvoiceSourceReferences.map((reference) => ({
                  code: reference.moduleCode,
                  label: reference.sourceModule,
                  documentNo: reference.moduleRefNo,
                  href: getSalesInvoiceSourceHref(reference),
                }))
              : [{
                  code: "B",
                  label: "Billing",
                  documentNo: linkedSourceRecord?.source === "Billing" ? linkedSourceRecord.sourceNo : receiptForm.values.referenceNo || sourceNo || undefined,
                  href: linkedSourceRecord?.source === "Billing" && linkedSourceRecord.sourceRecordId
                    ? `${BillingHref}/view/${linkedSourceRecord.sourceRecordId}`
                    : BillingHref,
                }]),
            ...(isSalesInvoiceSource
              ? [{
                  code: "SI",
                  label: "Sales Invoice",
                  documentNo: linkedSourceRecord?.source === "Sales Invoice" ? linkedSourceRecord.sourceNo : receiptForm.values.referenceNo || sourceNo || undefined,
                  href: linkedSourceRecord?.source === "Sales Invoice" && linkedSourceRecord.sourceRecordId
                    ? `${SalesInvoiceHref}/view/${linkedSourceRecord.sourceRecordId}`
                    : SalesInvoiceHref,
                }]
              : []),
            {
              code: "CR",
              label: receiptLabel,
              documentNo: receiptForm.values.receiptNo,
              href: recordId ? `${baseHref}/view/${recordId}` : undefined,
            },
          ]}
        />
        <div className="grid min-w-0 gap-4 xl:grid-cols-2">
          <TransactionSection number={1} title="Customer Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <CollectionReceiptDetailsForm
                section="customer"
                isReadonly={isReadonly}
                partyOptions={partyOptions}
                paymentTypeOptions={paymentTypeOptions}
                receiptCodeLabel={receiptCodeLabel}
                values={receiptForm.values}
                onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
                onOpenPaymentTypeDialog={() => setIsPaymentTypeDialogOpen(true)}
                onUpdateField={receiptForm.updateField}
              />
            </div>
          </TransactionSection>
          <TransactionSection number={2} title="Receipt Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <CollectionReceiptDetailsForm
                section="receipt"
                isReadonly={isReadonly}
                partyOptions={partyOptions}
                paymentTypeOptions={paymentTypeOptions}
                receiptCodeLabel={receiptCodeLabel}
                values={receiptForm.values}
                onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
                onOpenPaymentTypeDialog={() => setIsPaymentTypeDialogOpen(true)}
                onUpdateField={receiptForm.updateField}
              />
            </div>
          </TransactionSection>
        </div>
        <ModuleReferenceTable
          number={3}
          collapsible
          rows={
            isSalesInvoiceSource && linkedSourceRecord?.source === "Sales Invoice"
              ? [
                  ...salesInvoiceSourceReferences.map((reference) => ({
                    moduleRefNo: reference.moduleRefNo,
                    sourceModule: reference.sourceModule,
                    referenceDate: reference.referenceDate,
                    href: getSalesInvoiceSourceHref(reference),
                  })),
                  {
                    moduleRefNo: linkedSourceRecord.sourceNo,
                    sourceModule: "Sales Invoice",
                    referenceDate: linkedSourceRecord.documentDate,
                    href: linkedSourceRecord.sourceRecordId
                      ? `${SalesInvoiceHref}/view/${linkedSourceRecord.sourceRecordId}`
                      : undefined,
                  },
                ]
              : receiptForm.values.referenceNo
              ? [
                  {
                    moduleRefNo: receiptForm.values.referenceNo,
                    sourceModule: linkedSourceRecord?.source ?? (sourceKey === "sales invoice" ? "Sales Invoice" : "Billing"),
                    onView: linkedSourceRecord?.sourceRecordId
                      ? () => router.push(`${linkedSourceRecord.source === "Sales Invoice" ? SalesInvoiceHref : BillingHref}/view/${linkedSourceRecord.sourceRecordId}`)
                      : undefined,
                  },
                ]
              : []
          }
        />
        <TransactionSection number={4} title="Collection Details" collapsible flush>
          <div className="p-3 sm:p-4">
            <CollectionReceiptEntries
              entryView="collection"
              isReadonly={isReadonly}
              rows={receiptForm.values.lineEntries}
              onOpenCollectionTypeDialog={() => setIsCollectionTypeDialogOpen(true)}
              onRowsChange={receiptForm.updateLineEntries}
            />
          </div>
        </TransactionSection>
        <TransactionSection number={5} title="Accounting Entries" collapsible flush>
          <div className="p-3 sm:p-4">
            <CollectionReceiptEntries
              entryView="accounting"
              isReadonly={isReadonly}
              rows={receiptForm.values.lineEntries}
              onOpenCollectionTypeDialog={() => setIsCollectionTypeDialogOpen(true)}
              onRowsChange={receiptForm.updateLineEntries}
            />
          </div>
        </TransactionSection>
        <SalesDocumentSupportSections
          number={6}
          apiPath="/accounting/cash-receipt/collection-receipt"
          recordId={recordId}
          status={String(receiptForm.values.status)}
          attachments={
            <ReceiptFileAttachmentFields
              attachments={receiptForm.values.attachments}
              inputId={`${receiptCodeLabel.toLowerCase()}-file-attachments`}
              inputName={`${receiptCodeLabel.toLowerCase()}Attachments`}
              isReadonly={isReadonly}
              uploadTitle={`Upload ${receiptLabel} Documents`}
              onAttachmentsChange={(attachments) => receiptForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>

      <CollectionReceiptReportPreview
        isOpen={isReportPreviewOpen}
        values={receiptForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openCollectionReceiptPdf(receiptForm.values)}
      />

      {!isReadonly && isPaymentTypeDialogOpen ? (
        <AppPaymentTypeDialog
          isOpen
          isLoading={paymentTypeStore.isLoading}
          isMutating={paymentTypeStore.isMutating}
          records={paymentTypeStore.paymentTypes}
          onClose={() => setIsPaymentTypeDialogOpen(false)}
          onCreateRecord={paymentTypeStore.addPaymentType}
          onUpdateRecord={paymentTypeStore.updatePaymentType}
          onSelect={(paymentType: DisbursementPaymentMethod) => {
            const selectedRecord = paymentTypeStore.paymentTypes.find((record) => record.paymentType === paymentType);

            receiptForm.updateField("paymentId", selectedRecord?.id ?? "");
            receiptForm.updateField("paymentType", paymentType);
            setIsPaymentTypeDialogOpen(false);
          }}
        />
      ) : null}
      <PartyManagementDrawer
        isOpen={!isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={(record) => {
          receiptForm.updateField("customerName", getPartyDisplayName(record));
          receiptForm.updateField("partyCode", record.partyCodeNo);
          setIsPartyDrawerOpen(false);
        }}
      />
      <AppDisbursementTypeDialog
        isOpen={!isReadonly && isCollectionTypeDialogOpen}
        title="Collection Type Maintenance"
        description="Maintain collection type name, classification type, and status."
        searchPlaceholder="Search collection type or type..."
        saveErrorMessage="Could not save collection type. Please try again."
        loadingLabel="Loading collection types..."
        emptyLabel="No collection types matched the current filter."
        records={collectionTypeRecords}
        onClose={() => setIsCollectionTypeDialogOpen(false)}
        onCreateRecord={createCollectionType}
        onUpdateRecord={updateCollectionType}
        onSelect={(collectionType: DisbursementType) => {
          receiptForm.updateFirstLineEntry({ collectionType });
          setIsCollectionTypeDialogOpen(false);
        }}
      />
    </>
  );
}

function getSalesInvoiceSourceHref(reference: CollectionReceiptSourceReference) {
  if (!reference.sourceRecordId) return undefined;
  const route = {
    DR: DeliveryReceiptHref,
    SO: SalesOrderHref,
    SQ: SalesQuotationHref,
  }[reference.moduleCode];
  return `${route}/view/${reference.sourceRecordId}`;
}

function getModeFromPathname(pathname: string): CollectionReceiptActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}

function createPartyOptions(records: PartyInformationRecord[]): AppAdvancedDropdownOption[] {
  return records
    .filter((record) => record.status === "Active" && record.partyCodeNo.trim())
    .map((record) => ({
      description: record.partyTypes.join(", "),
      label: record.partyCodeNo,
      name: getPartyDisplayName(record),
      selectedDetails: record.partyCodeNo,
      value: record.partyCodeNo,
    }));
}

function createPaymentTypeOptions(records: PaymentTypeRecord[]): AppAdvancedDropdownOption[] {
  return records
    .filter((record) => record.status === "Active" && record.paymentType.trim())
    .sort((leftRecord, rightRecord) =>
      leftRecord.sortOrder === rightRecord.sortOrder
        ? leftRecord.paymentType.localeCompare(rightRecord.paymentType)
        : leftRecord.sortOrder - rightRecord.sortOrder,
    )
    .map((record) => ({
      description: record.description || record.type,
      label: record.type,
      name: record.paymentType,
      value: record.id,
    }));
}
