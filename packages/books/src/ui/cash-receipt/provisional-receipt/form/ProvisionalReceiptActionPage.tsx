"use client";

import dynamic from "next/dynamic";
import { useParams, usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import {
  InitialAppDisbursementTypeRecords,
  type AppDisbursementTypeRecord,
} from "@gr8books/books/ui/transactions/dialogs/AppDisbursementTypeDialog";
import { useProvisionalReceiptActionForm, useProvisionalReceiptCurrency } from "@gr8books/books/hooks/cash-receipt/provisional-receipt/useProvisionalReceipt";
import type { ProvisionalReceiptModuleConfig } from "@gr8books/books/hooks/cash-receipt/provisional-receipt/useProvisionalReceipt";
import { ProvisionalReceiptHref } from "@gr8books/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import { getPartyDisplayName } from "@gr8books/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/books/hooks/party-management/usePartyManagement";
import { usePaymentTypeStore } from "@gr8books/books/hooks/financial-maintenance/payment-type/usePaymentType";
import type {
  ProvisionalReceiptActionMode,
  ProvisionalReceiptCopyFromRecord,
} from "@gr8books/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import type { DisbursementType } from "@gr8books/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { PaymentTypeRecord } from "@gr8books/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { PartyInformationRecord } from "@gr8books/books/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { ProvisionalReceiptActionHeader } from "@gr8books/books/ui/cash-receipt/provisional-receipt/form/ProvisionalReceiptActionHeader";
import { ProvisionalReceiptDetailsForm } from "@gr8books/books/ui/cash-receipt/provisional-receipt/form/ProvisionalReceiptDetailsForm";
import { ProvisionalReceiptEntries } from "@gr8books/books/ui/cash-receipt/provisional-receipt/entries/ProvisionalReceiptEntries";
import { calculateProvisionalReceiptTotals, formatProvisionalReceiptAmount } from "@gr8books/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptData";
import { TransactionTotalsSummary } from "@gr8books/books/ui/transactions/layout/TransactionTotalsSummary";
import { ProvisionalReceiptNotFound } from "@gr8books/books/ui/cash-receipt/provisional-receipt/overview/ProvisionalReceiptNotFound";
import { openProvisionalReceiptPdf } from "@gr8books/books/ui/cash-receipt/provisional-receipt/reports/ProvisionalReceiptPdf";
import { ProvisionalReceiptReportPreview } from "@gr8books/books/ui/cash-receipt/provisional-receipt/reports/ProvisionalReceiptReportPreview";
import { ReceiptFileAttachmentFields } from "@gr8books/books/ui/cash-receipt/shared/ReceiptFileAttachmentFields";

import { PartyManagementDrawer } from "@gr8books/books/ui/party-management/dialogs/PartyManagementDrawer";
import { PaymentTypeDrawer } from "@gr8books/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { BankMasterfileDrawer } from "@gr8books/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { TransactionSection } from "@gr8books/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/books/ui/transaction-screen/ModuleReferenceTable";
import { SalesDocumentSupportSections } from "@gr8books/books/ui/transactions/sales/SalesDocumentSupportSections";

const AppDisbursementTypeDialog = dynamic(
  () => import("@gr8books/books/ui/transactions/dialogs/AppDisbursementTypeDialog").then((module) => module.AppDisbursementTypeDialog),
  { ssr: false },
);

type ProvisionalReceiptActionPageProps<
  TReceipt = Parameters<typeof useProvisionalReceiptActionForm>[3] extends ProvisionalReceiptModuleConfig<infer TConfigReceipt>
    ? TConfigReceipt
    : never,
> = ProvisionalReceiptModuleConfig<TReceipt> & {
  baseHref?: string;
  copyFromRecords?: ProvisionalReceiptCopyFromRecord[];
  copyFromSources?: string[];
  notFoundFallback?: ReactNode;
  receiptCodeLabel?: string;
  receiptLabel?: string;
};

export function ProvisionalReceiptActionPage<TReceipt>({
  api,
  baseHref = ProvisionalReceiptHref,
  copyFromRecords,
  copyFromSources,
  notFoundFallback,
  receiptCodeLabel = "PVR",
  receiptLabel = "Provisional Receipt",
  storageKey,
}: ProvisionalReceiptActionPageProps<TReceipt> = {}) {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const receiptForm = useProvisionalReceiptActionForm(
    mode,
    recordId,
    () => {
      router.push(baseHref);
    },
    {
      api,
      copyFromRecords,
      receiptLabel: receiptLabel.toLowerCase(),
      storageKey,
    },
  );
  const receiptCurrency = useProvisionalReceiptCurrency(mode, receiptForm.values.currency, receiptForm.updateField);
  const receiptTotals = useMemo(() => calculateProvisionalReceiptTotals(receiptForm.values.lineEntries), [receiptForm.values.lineEntries]);
  const paymentTypeStore = usePaymentTypeStore();
  const partyStore = usePartyManagementStore();
  const [isPaymentTypeDrawerOpen, setIsPaymentTypeDrawerOpen] = useState(false);
  const [isBankDrawerOpen, setIsBankDrawerOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isCollectionTypeDialogOpen, setIsCollectionTypeDialogOpen] = useState(false);
  const [collectionTypeRecords, setCollectionTypeRecords] = useState(InitialAppDisbursementTypeRecords);
  const partyOptions = useMemo(() => createPartyOptions(partyStore.records), [partyStore.records]);
  const paymentTypeOptions = useMemo(() => createPaymentTypeOptions(paymentTypeStore.paymentTypes), [paymentTypeStore.paymentTypes]);

  if (receiptForm.isNotFound) {
    return notFoundFallback ?? <ProvisionalReceiptNotFound />;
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
        <ProvisionalReceiptActionHeader
          baseHref={baseHref}
          copyFromRecords={copyFromRecords}
          copyFromSources={copyFromSources}
          mode={mode}
          recordId={recordId}
          receiptLabel={receiptLabel}
          values={receiptForm.values}
          onCopyFrom={receiptForm.applyCopyFrom}
          onPreview={() => setIsReportPreviewOpen(true)}
          onSubmit={receiptForm.submitReceipt}
        />
        <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
          <TransactionSection number={1} title="Customer Information" collapsible>
            <ProvisionalReceiptDetailsForm
              section="customer"
              currencyOptions={receiptCurrency.currencyOptions}
              isReadonly={isReadonly}
              partyOptions={partyOptions}
              paymentTypeOptions={paymentTypeOptions}
              receiptCodeLabel={receiptCodeLabel}
              values={receiptForm.values}
              onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
              onOpenBankDrawer={() => setIsBankDrawerOpen(true)}
              onOpenPaymentTypeDrawer={() => setIsPaymentTypeDrawerOpen(true)}
              onUpdateField={receiptForm.updateField}
              onCurrencyChange={receiptCurrency.updateCurrency}
            />
          </TransactionSection>
          <TransactionSection number={2} title="Receipt Information" collapsible>
            <ProvisionalReceiptDetailsForm
              section="receipt"
              currencyOptions={receiptCurrency.currencyOptions}
              isReadonly={isReadonly}
              partyOptions={partyOptions}
              paymentTypeOptions={paymentTypeOptions}
              receiptCodeLabel={receiptCodeLabel}
              values={receiptForm.values}
              onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
              onOpenBankDrawer={() => setIsBankDrawerOpen(true)}
              onOpenPaymentTypeDrawer={() => setIsPaymentTypeDrawerOpen(true)}
              onUpdateField={receiptForm.updateField}
              onCurrencyChange={receiptCurrency.updateCurrency}
            />
          </TransactionSection>
        </div>
        <ModuleReferenceTable
          number={3}
          collapsible
          rows={
            receiptForm.values.referenceNo.trim()
              ? [
                  {
                    moduleRefNo: receiptForm.values.referenceNo,
                    sourceModule:
                      (copyFromRecords ?? []).find((record) => record.sourceNo === receiptForm.values.referenceNo)?.source ??
                      "Referenced Transaction",
                    referenceDate: (copyFromRecords ?? []).find((record) => record.sourceNo === receiptForm.values.referenceNo)
                      ?.documentDate,
                  },
                ]
              : []
          }
        />
        <TransactionSection number={4} title="Collection Details" collapsible flush>
          <div className="p-3 sm:p-4">
            <ProvisionalReceiptEntries
              entryView="collection"
              isReadonly={isReadonly}
              rows={receiptForm.values.lineEntries}
              onOpenCollectionTypeDialog={() => setIsCollectionTypeDialogOpen(true)}
              onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
              onRowsChange={receiptForm.updateLineEntries}
            />
          </div>
        </TransactionSection>
        <TransactionSection number={5} title="Accounting Entries" collapsible flush>
          <div className="p-3 sm:p-4">
            <ProvisionalReceiptEntries
              entryView="accounting"
              isReadonly={isReadonly}
              rows={receiptForm.values.lineEntries}
              onOpenCollectionTypeDialog={() => setIsCollectionTypeDialogOpen(true)}
              onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
              onRowsChange={receiptForm.updateLineEntries}
            />
          </div>
        </TransactionSection>
        <TransactionTotalsSummary
          number={6}
          title="Provisional Receipt Totals"
          rows={[
            { label: "Subtotal (Gross)", value: `${receiptForm.values.currency} ${formatProvisionalReceiptAmount(receiptTotals.grossReceipt)}` },
            { label: "Net of VAT", value: `${receiptForm.values.currency} ${formatProvisionalReceiptAmount(receiptTotals.grossReceipt - receiptTotals.vat)}` },
            { label: "VAT", value: `${receiptForm.values.currency} ${formatProvisionalReceiptAmount(receiptTotals.vat)}` },
            { label: "CWT", value: `- ${receiptForm.values.currency} ${formatProvisionalReceiptAmount(receiptTotals.ewt)}` },
          ]}
          totalLabel="Total Amount Received"
          totalValue={`${receiptForm.values.currency} ${formatProvisionalReceiptAmount(receiptTotals.grossReceipt - receiptTotals.ewt)}`}
        />
        <SalesDocumentSupportSections
          number={7}
          moduleName={receiptLabel}
          apiPath="/cash-receipt/provisional-receipt"
          recordId={recordId}
          status={String(receiptForm.values.status)}
          attachments={
            <ReceiptFileAttachmentFields
              attachments={receiptForm.values.attachments}
              inputId={`${receiptCodeLabel.toLowerCase()}-file-attachments`}
              inputName={`${receiptCodeLabel.toLowerCase()}Attachments`}
              isReadonly={isReadonly}
              compact
              enableOcr
              moduleCode="PVR"
              uploadTitle={`Upload ${receiptLabel} Documents`}
              onAttachmentsChange={(attachments) => receiptForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>

      <ProvisionalReceiptReportPreview
        isOpen={isReportPreviewOpen}
        values={receiptForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openProvisionalReceiptPdf(receiptForm.values)}
      />

      <PaymentTypeDrawer
        isOpen={!isReadonly && isPaymentTypeDrawerOpen}
        mode="add"
        onClose={() => setIsPaymentTypeDrawerOpen(false)}
      />
      <BankMasterfileDrawer
        isOpen={!isReadonly && isBankDrawerOpen}
        mode="add"
        onClose={() => setIsBankDrawerOpen(false)}
        onSaved={(bank) => {
          receiptForm.updateField("fromBank", bank.id);
          receiptForm.updateField("fromAccountNo", bank.accountNumber);
        }}
      />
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

function getModeFromPathname(pathname: string): ProvisionalReceiptActionMode {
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
  return [
    { label: "Cash", name: "Cash", value: "cash" },
    ...records
      .filter((record) => record.status === "Active" && record.paymentType.trim() && record.paymentType.trim().toLowerCase() !== "cash")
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
      })),
  ];
}
