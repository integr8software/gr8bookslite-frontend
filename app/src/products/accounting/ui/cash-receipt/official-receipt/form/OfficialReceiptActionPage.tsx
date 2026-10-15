"use client";

import dynamic from "next/dynamic";
import { useParams, usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import {
  InitialAppDisbursementTypeRecords,
  type AppDisbursementTypeRecord,
} from "@/app/src/products/accounting/ui/transactions/dialogs/AppDisbursementTypeDialog";
import {
  useOfficialReceiptActionForm,
  useOfficialReceiptJournalVoucherCopyFrom,
} from "@/app/src/products/accounting/hooks/cash-receipt/official-receipt/useOfficialReceipt";
import type { OfficialReceiptModuleConfig } from "@/app/src/products/accounting/hooks/cash-receipt/official-receipt/useOfficialReceipt";
import {
  OfficialReceiptActionTabs,
  OfficialReceiptHref,
} from "@/app/src/products/accounting/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { getPartyDisplayName } from "@/app/src/products/accounting/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@/app/src/products/accounting/hooks/party-management/usePartyManagement";
import { usePaymentTypeStore } from "@/app/src/products/accounting/hooks/financial-maintenance/payment-type/usePaymentType";
import type {
  OfficialReceiptActionMode,
  OfficialReceiptActionTab,
  OfficialReceiptCopyFromRecord,
} from "@/app/src/products/accounting/types/cash-receipt/official-receipt/OfficialReceiptTypes";
import type {
  DisbursementPaymentMethod,
  DisbursementType,
} from "@/app/src/products/accounting/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { PaymentTypeRecord } from "@/app/src/products/accounting/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { PartyInformationRecord } from "@/app/src/products/accounting/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { OfficialReceiptActionHeader } from "@/app/src/products/accounting/ui/cash-receipt/official-receipt/form/OfficialReceiptActionHeader";
import { OfficialReceiptDetailsForm } from "@/app/src/products/accounting/ui/cash-receipt/official-receipt/form/OfficialReceiptDetailsForm";
import { OfficialReceiptEntries } from "@/app/src/products/accounting/ui/cash-receipt/official-receipt/entries/OfficialReceiptEntries";
import { OfficialReceiptNotFound } from "@/app/src/products/accounting/ui/cash-receipt/official-receipt/overview/OfficialReceiptNotFound";
import { openOfficialReceiptPdf } from "@/app/src/products/accounting/ui/cash-receipt/official-receipt/reports/OfficialReceiptPdf";
import { OfficialReceiptReportPreview } from "@/app/src/products/accounting/ui/cash-receipt/official-receipt/reports/OfficialReceiptReportPreview";
import { ReceiptFileAttachmentFields } from "@/app/src/products/accounting/ui/cash-receipt/shared/ReceiptFileAttachmentFields";
import { PartyManagementDrawer } from "@/app/src/products/accounting/ui/party-management/dialogs/PartyManagementDrawer";
import { ModuleTabs } from "@/app/src/shared/ui/modules/screen-elements/ModuleTabs";

const AppPaymentTypeDialog = dynamic(
  () => import("@/app/src/products/accounting/ui/transactions/dialogs/AppPaymentTypeDialog").then((module) => module.AppPaymentTypeDialog),
  { ssr: false },
);

const AppDisbursementTypeDialog = dynamic(
  () => import("@/app/src/products/accounting/ui/transactions/dialogs/AppDisbursementTypeDialog").then((module) => module.AppDisbursementTypeDialog),
  { ssr: false },
);

type OfficialReceiptActionPageProps<
  TReceipt = Parameters<typeof useOfficialReceiptActionForm>[3] extends OfficialReceiptModuleConfig<infer TConfigReceipt>
    ? TConfigReceipt
    : never,
> = OfficialReceiptModuleConfig<TReceipt> & {
  baseHref?: string;
  copyFromRecords?: OfficialReceiptCopyFromRecord[];
  copyFromSources?: string[];
  notFoundFallback?: ReactNode;
  receiptCodeLabel?: string;
  receiptLabel?: string;
};

export function OfficialReceiptActionPage<TReceipt>({
  api,
  baseHref = OfficialReceiptHref,
  copyFromRecords,
  copyFromSources,
  notFoundFallback,
  receiptCodeLabel = "OR",
  receiptLabel = "Official Receipt",
  storageKey,
}: OfficialReceiptActionPageProps<TReceipt> = {}) {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [activeTab, setActiveTab] = useState<OfficialReceiptActionTab>("details");
  const journalVoucherCopyFrom = useOfficialReceiptJournalVoucherCopyFrom(isReadonly);
  const journalVoucherCopyFromRecords = journalVoucherCopyFrom.records;
  const copyFromRecordsWithJournalVoucher = [...(copyFromRecords ?? []), ...journalVoucherCopyFromRecords];
  const copyFromSourcesWithJournalVoucher = copyFromSources?.includes(journalVoucherCopyFrom.source)
    ? copyFromSources
    : [...(copyFromSources ?? []), journalVoucherCopyFrom.source];
  const receiptForm = useOfficialReceiptActionForm(
    mode,
    recordId,
    () => {
      router.push(baseHref);
    },
    {
      api,
      copyFromRecords: copyFromRecordsWithJournalVoucher,
      receiptLabel: receiptLabel.toLowerCase(),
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

  if (receiptForm.isNotFound) {
    return notFoundFallback ?? <OfficialReceiptNotFound />;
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
        <OfficialReceiptActionHeader
          baseHref={baseHref}
          copyFromRecords={copyFromRecordsWithJournalVoucher} // Initial
          copyFromSources={copyFromSourcesWithJournalVoucher} // Initial
          mode={mode}
          receiptLabel={receiptLabel}
          values={receiptForm.values}
          onCopyFrom={receiptForm.applyCopyFrom}
          onPreview={() => setIsReportPreviewOpen(true)}
          onSubmit={receiptForm.submitReceipt}
        />
        <ModuleTabs
          activeTab={activeTab}
          ariaLabel={`${receiptLabel} sections`}
          tabs={OfficialReceiptActionTabs}
          onTabChange={setActiveTab}
        />
        {journalVoucherCopyFrom.isError ? (
          <div role="alert" className="rounded-md border border-coralpink/30 bg-coralpink/5 px-3 py-2 text-sm font-semibold text-coralpink">
            {journalVoucherCopyFrom.error instanceof Error
              ? journalVoucherCopyFrom.error.message
              : "Could not load Journal Voucher Copy From records."}
          </div>
        ) : null}
        {!journalVoucherCopyFrom.isLoading && journalVoucherCopyFrom.isEmpty && copyFromRecordsWithJournalVoucher.length === 0 ? (
          <p className="text-sm font-medium text-darknavy/60">No Journal Voucher Copy From records found.</p>
        ) : null}
        {activeTab === "details" ? (
          <>
            <OfficialReceiptDetailsForm
              isReadonly={isReadonly}
              partyOptions={partyOptions}
              paymentTypeOptions={paymentTypeOptions}
              receiptCodeLabel={receiptCodeLabel}
              values={receiptForm.values}
              onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
              onOpenPaymentTypeDialog={() => setIsPaymentTypeDialogOpen(true)}
              onUpdateField={receiptForm.updateField}
            />
            <OfficialReceiptEntries
              entryView={receiptForm.entryView}
              isReadonly={isReadonly}
              rows={receiptForm.values.lineEntries}
              onEntryViewChange={receiptForm.setEntryView}
              onOpenCollectionTypeDialog={() => setIsCollectionTypeDialogOpen(true)}
              onRowsChange={receiptForm.updateLineEntries}
            />
          </>
        ) : (
          <ReceiptFileAttachmentFields
            attachments={receiptForm.values.attachments}
            inputId={`${receiptCodeLabel.toLowerCase()}-file-attachments`}
            inputName={`${receiptCodeLabel.toLowerCase()}Attachments`}
            isReadonly={isReadonly}
            uploadTitle={`Upload ${receiptLabel} Documents`}
            onAttachmentsChange={(attachments) => receiptForm.updateField("attachments", attachments)}
          />
        )}
      </section>

      <OfficialReceiptReportPreview
        isOpen={isReportPreviewOpen}
        values={receiptForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openOfficialReceiptPdf(receiptForm.values)}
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

function getModeFromPathname(pathname: string): OfficialReceiptActionMode {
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
