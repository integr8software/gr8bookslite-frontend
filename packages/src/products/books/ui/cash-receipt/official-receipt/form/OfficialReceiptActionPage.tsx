"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  useOfficialReceiptCurrency,
  useOfficialReceiptActionForm,
  useOfficialReceiptJournalVoucherCopyFrom,
} from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useOfficialReceipt";
import type { OfficialReceiptModuleConfig } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useOfficialReceipt";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { useBankMasterfileStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import { useCashVoucherDefaultAccounts } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherDefaultAccounts";
import type {
  OfficialReceiptActionMode,
  OfficialReceiptCopyFromRecord,
} from "@gr8books/frontend/products/books/types/cash-receipt/official-receipt/OfficialReceiptTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { OfficialReceiptActionHeader } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/form/OfficialReceiptActionHeader";
import { OfficialReceiptDetailsForm } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/form/OfficialReceiptDetailsForm";
import { OfficialReceiptEntries } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/entries/OfficialReceiptEntries";
import { calculateOfficialReceiptTotals, formatOfficialReceiptAmount } from "@gr8books/frontend/products/books/data/cash-receipt/official-receipt/OfficialReceiptData";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { OfficialReceiptNotFound } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/overview/OfficialReceiptNotFound";
import { openOfficialReceiptPdf } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/reports/OfficialReceiptPdf";
import { OfficialReceiptReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/reports/OfficialReceiptReportPreview";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { BankMasterfileDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";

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
  const receiptCurrency = useOfficialReceiptCurrency(mode, receiptForm.values.currency, receiptForm.updateField);
  const receiptTotals = useMemo(() => calculateOfficialReceiptTotals(receiptForm.values.lineEntries), [receiptForm.values.lineEntries]);
  const paymentTypeStore = usePaymentTypeStore();
  const bankStore = useBankMasterfileStore();
  const cashAccountsQuery = useCashVoucherDefaultAccounts();
  const selectedSettlementBank = bankStore.banks.find((bank) => bank.id === receiptForm.values.fromBank);
  const isCashPayment = receiptForm.values.paymentType.trim().toLowerCase() === "cash";
  const resolvedSettlementAccount = isCashPayment ? cashAccountsQuery.data?.defaultCashAccount : selectedSettlementBank;
  const settlementAccount = useMemo(() => ({
    accountCode: resolvedSettlementAccount?.accountCode ?? receiptForm.values.settlementAccountCode ?? "",
    accountTitle: resolvedSettlementAccount?.accountTitle ?? receiptForm.values.settlementAccountTitle ?? (isCashPayment ? "Cash on Hand" : "Cash in Bank"),
  }), [isCashPayment, receiptForm.values.settlementAccountCode, receiptForm.values.settlementAccountTitle, resolvedSettlementAccount?.accountCode, resolvedSettlementAccount?.accountTitle]);

  useEffect(() => {
    if (!resolvedSettlementAccount) return;
    if (receiptForm.values.settlementAccountCode !== resolvedSettlementAccount.accountCode) {
      receiptForm.updateField("settlementAccountCode", resolvedSettlementAccount.accountCode);
    }
    if (receiptForm.values.settlementAccountTitle !== resolvedSettlementAccount.accountTitle) {
      receiptForm.updateField("settlementAccountTitle", resolvedSettlementAccount.accountTitle);
    }
  }, [receiptForm, resolvedSettlementAccount]);
  const partyStore = usePartyManagementStore();
  const [isPaymentTypeDrawerOpen, setIsPaymentTypeDrawerOpen] = useState(false);
  const [isBankDrawerOpen, setIsBankDrawerOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const partyOptions = useMemo(() => createPartyOptions(partyStore.records), [partyStore.records]);
  const paymentTypeOptions = useMemo(() => createPaymentTypeOptions(paymentTypeStore.paymentTypes), [paymentTypeStore.paymentTypes]);

  if (receiptForm.isNotFound) {
    return notFoundFallback ?? <OfficialReceiptNotFound />;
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
          isSubmitting={receiptForm.isSubmitting}
          onSaveDraft={() => receiptForm.submitReceipt(true)}
        />
        {journalVoucherCopyFrom.isError ? (
          <div role="alert" className="rounded-md border border-coralpink/30 bg-coralpink/5 px-3 py-2 text-sm font-semibold text-coralpink">
            {journalVoucherCopyFrom.error instanceof Error
              ? journalVoucherCopyFrom.error.message
              : "Could not load Journal Voucher Copy From records."}
          </div>
        ) : null}
        <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
          <TransactionSection number={1} title="Customer Information" collapsible>
            <OfficialReceiptDetailsForm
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
            <OfficialReceiptDetailsForm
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
                      copyFromRecordsWithJournalVoucher.find((record) => record.sourceNo === receiptForm.values.referenceNo)?.source ??
                      "Referenced Transaction",
                    referenceDate: copyFromRecordsWithJournalVoucher.find((record) => record.sourceNo === receiptForm.values.referenceNo)
                      ?.documentDate,
                  },
                ]
              : []
          }
        />
        <TransactionSection number={4} title="Collection Details" collapsible flush className="overflow-hidden">
          <OfficialReceiptEntries
            entryView="collection"
            isReadonly={isReadonly}
            isMultiCheckNumber={Boolean(receiptForm.values.isMultiCheckNumber) && (paymentTypeOptions.find((option) => option.value === receiptForm.values.paymentId)?.label === "Check" || /check/i.test(receiptForm.values.paymentType))}
            rows={receiptForm.values.lineEntries}
            onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
            onRowsChange={receiptForm.updateLineEntries}
          />
        </TransactionSection>
        <TransactionTotalsSummary
          className="[&_dt]:text-black [&_dd]:text-black"
          number={5}
          title="Official Receipt Totals"
          rows={[
            { label: "Subtotal (Gross)", value: `${receiptForm.values.currency} ${formatOfficialReceiptAmount(receiptTotals.grossReceipt)}` },
            { label: "Net of VAT", value: `${receiptForm.values.currency} ${formatOfficialReceiptAmount(receiptTotals.grossReceipt - receiptTotals.vat)}` },
            { label: "VAT", value: `${receiptForm.values.currency} ${formatOfficialReceiptAmount(receiptTotals.vat)}` },
            { label: "CWT", value: `- ${receiptForm.values.currency} ${formatOfficialReceiptAmount(receiptTotals.ewt)}` },
          ]}
          totalLabel="Total Amount Received"
          totalValue={`${receiptForm.values.currency} ${formatOfficialReceiptAmount(receiptTotals.grossReceipt - receiptTotals.ewt)}`}
        />
        <TransactionSection number={6} title="Accounting Entries" collapsible flush className="overflow-hidden">
          <OfficialReceiptEntries
            entryView="accounting"
            isReadonly={isReadonly}
            settlementAccount={settlementAccount}
            rows={receiptForm.values.lineEntries}
            onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
            onRowsChange={receiptForm.updateLineEntries}
          />
        </TransactionSection>
        <SalesDocumentSupportSections
          number={7}
          moduleName={receiptLabel}
          apiPath="/cash-receipt/official-receipt"
          recordId={recordId}
          status={String(receiptForm.values.status)}
          attachments={
            <TransactionFileAttachmentFields
              attachments={receiptForm.values.attachments}
              inputId={`${receiptCodeLabel.toLowerCase()}-file-attachments`}
              inputName={`${receiptCodeLabel.toLowerCase()}Attachments`}
              isReadonly={isReadonly}
              compact
              enableOcr
              moduleCode="OR"
              uploadTitle={`Upload ${receiptLabel} Documents`}
              onAttachmentsChange={(attachments) => receiptForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>

      <OfficialReceiptReportPreview
        isOpen={isReportPreviewOpen}
        values={receiptForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openOfficialReceiptPdf(receiptForm.values)}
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
          receiptForm.updateField("bankName", bank.bankName);
          receiptForm.updateField("settlementAccountCode", bank.accountCode);
          receiptForm.updateField("settlementAccountTitle", bank.accountTitle);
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
