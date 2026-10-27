"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  useAcknowledgementReceiptCurrency,
  useAcknowledgementReceiptActionForm,
  useAcknowledgementReceiptJournalVoucherCopyFrom,
} from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceipt";
import type { AcknowledgementReceiptModuleConfig } from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceipt";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { useBankMasterfileStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import { useCashVoucherDefaultAccounts } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherDefaultAccounts";
import type {
  AcknowledgementReceiptActionMode,
  AcknowledgementReceiptCopyFromRecord,
} from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AcknowledgementReceiptActionHeader } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/form/AcknowledgementReceiptActionHeader";
import { AcknowledgementReceiptDetailsForm } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/form/AcknowledgementReceiptDetailsForm";
import { AcknowledgementReceiptEntries } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/entries/AcknowledgementReceiptEntries";
import { calculateAcknowledgementReceiptTotals, formatAcknowledgementReceiptAmount } from "@gr8books/frontend/products/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { AcknowledgementReceiptNotFound } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/overview/AcknowledgementReceiptNotFound";
import { openAcknowledgementReceiptPdf } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/reports/AcknowledgementReceiptPdf";
import { AcknowledgementReceiptReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/reports/AcknowledgementReceiptReportPreview";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { BankMasterfileDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";

type AcknowledgementReceiptActionPageProps<
  TReceipt = Parameters<typeof useAcknowledgementReceiptActionForm>[3] extends AcknowledgementReceiptModuleConfig<infer TConfigReceipt>
    ? TConfigReceipt
    : never,
> = AcknowledgementReceiptModuleConfig<TReceipt> & {
  baseHref?: string;
  copyFromRecords?: AcknowledgementReceiptCopyFromRecord[];
  copyFromSources?: string[];
  notFoundFallback?: ReactNode;
  receiptCodeLabel?: string;
  receiptLabel?: string;
};

export function AcknowledgementReceiptActionPage<TReceipt>({
  api,
  baseHref = AcknowledgementReceiptHref,
  copyFromRecords,
  copyFromSources,
  notFoundFallback,
  receiptCodeLabel = "AR",
  receiptLabel = "Acknowledgement Receipt",
  storageKey,
}: AcknowledgementReceiptActionPageProps<TReceipt> = {}) {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const journalVoucherCopyFrom = useAcknowledgementReceiptJournalVoucherCopyFrom(isReadonly);
  const journalVoucherCopyFromRecords = journalVoucherCopyFrom.records;
  const copyFromRecordsWithJournalVoucher = [...(copyFromRecords ?? []), ...journalVoucherCopyFromRecords];
  const copyFromSourcesWithJournalVoucher = copyFromSources?.includes(journalVoucherCopyFrom.source)
    ? copyFromSources
    : [...(copyFromSources ?? []), journalVoucherCopyFrom.source];
  const receiptForm = useAcknowledgementReceiptActionForm(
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
  const receiptCurrency = useAcknowledgementReceiptCurrency(mode, receiptForm.values.currency, receiptForm.updateField);
  const receiptTotals = useMemo(() => calculateAcknowledgementReceiptTotals(receiptForm.values.lineEntries), [receiptForm.values.lineEntries]);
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
    return notFoundFallback ?? <AcknowledgementReceiptNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <AcknowledgementReceiptActionHeader
          baseHref={baseHref}
          copyFromRecords={copyFromRecordsWithJournalVoucher}
          copyFromSources={copyFromSourcesWithJournalVoucher}
          mode={mode}
          recordId={recordId}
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
            <AcknowledgementReceiptDetailsForm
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
            <AcknowledgementReceiptDetailsForm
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
          <AcknowledgementReceiptEntries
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
          title="Acknowledgement Receipt Totals"
          rows={[
            { label: "Subtotal (Gross)", value: `${receiptForm.values.currency} ${formatAcknowledgementReceiptAmount(receiptTotals.grossReceipt)}` },
            { label: "Net of VAT", value: `${receiptForm.values.currency} ${formatAcknowledgementReceiptAmount(receiptTotals.grossReceipt - receiptTotals.vat)}` },
            { label: "VAT", value: `${receiptForm.values.currency} ${formatAcknowledgementReceiptAmount(receiptTotals.vat)}` },
            { label: "CWT", value: `- ${receiptForm.values.currency} ${formatAcknowledgementReceiptAmount(receiptTotals.ewt)}` },
          ]}
          totalLabel="Total Amount Received"
          totalValue={`${receiptForm.values.currency} ${formatAcknowledgementReceiptAmount(receiptTotals.grossReceipt - receiptTotals.ewt)}`}
        />
        <TransactionSection number={6} title="Accounting Entries" collapsible flush className="overflow-hidden">
          <AcknowledgementReceiptEntries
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
          apiPath="/cash-receipt/acknowledgement-receipt"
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
              moduleCode="AR"
              uploadTitle={`Upload ${receiptLabel} Documents`}
              onAttachmentsChange={(attachments) => receiptForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>

      <AcknowledgementReceiptReportPreview
        isOpen={isReportPreviewOpen}
        values={receiptForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openAcknowledgementReceiptPdf(receiptForm.values)}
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

function getModeFromPathname(pathname: string): AcknowledgementReceiptActionMode {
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
