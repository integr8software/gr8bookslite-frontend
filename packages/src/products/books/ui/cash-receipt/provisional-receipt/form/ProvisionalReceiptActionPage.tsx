"use client";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useServiceInvoiceReceiptCopy } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useServiceInvoiceReceiptCopy";
import { useReceiptSalesInvoiceReferenceRows } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useReceiptSalesInvoiceReferenceRows";
import { getSalesInvoiceReceiptCopyError, SalesInvoiceReceiptCopyLabel, SalesInvoiceReceiptSource, useSalesInvoiceReceiptCopy } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useSalesInvoiceReceiptCopy";
import { ReceiptWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/ReceiptWorkflowTracker";
import { useProvisionalReceiptActionForm, useProvisionalReceiptCurrency } from "@gr8books/frontend/products/books/hooks/cash-receipt/provisional-receipt/useProvisionalReceipt";
import type { ProvisionalReceiptModuleConfig } from "@gr8books/frontend/products/books/hooks/cash-receipt/provisional-receipt/useProvisionalReceipt";
import { ProvisionalReceiptHref, ProvisionalReceiptModuleCode } from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { useBankMasterfileStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import { useCashVoucherDefaultAccounts } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherDefaultAccounts";
import type {
  ProvisionalReceiptActionMode,
  ProvisionalReceiptCopyFromRecord,
} from "@gr8books/frontend/products/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { ProvisionalReceiptActionHeader } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/form/ProvisionalReceiptActionHeader";
import { ProvisionalReceiptDetailsForm } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/form/ProvisionalReceiptDetailsForm";
import { ProvisionalReceiptEntries } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/entries/ProvisionalReceiptEntries";
import { calculateProvisionalReceiptTotals, formatProvisionalReceiptAmount } from "@gr8books/frontend/products/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptData";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { ProvisionalReceiptNotFound } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/overview/ProvisionalReceiptNotFound";
import { openProvisionalReceiptPdf } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/reports/ProvisionalReceiptPdf";
import { ProvisionalReceiptReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/reports/ProvisionalReceiptReportPreview";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { BankMasterfileDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";
import { isCashPaymentClassification } from "@gr8books/frontend/products/books/data/financial-maintenance/payment-type/PaymentTypeData";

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

export function ProvisionalReceiptActionPage<TReceipt>(props: ProvisionalReceiptActionPageProps<TReceipt> = {}) {
  return <Suspense fallback={null}><ProvisionalReceiptActionInner {...props} /></Suspense>;
}

function ProvisionalReceiptActionInner<TReceipt>({
  api,
  baseHref = ProvisionalReceiptHref,
  copyFromRecords,
  copyFromSources,
  notFoundFallback,
  receiptCodeLabel = ProvisionalReceiptModuleCode,
  receiptLabel = "Provisional Receipt",
  storageKey,
}: ProvisionalReceiptActionPageProps<TReceipt> = {}) {
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const sourceServiceInvoiceId = mode === "add" && searchParams.get("source") === "service-invoice" ? searchParams.get("sourceId") : null;
  const serviceInvoiceSource = useServiceInvoiceReceiptCopy(sourceServiceInvoiceId, mode === "add");
  // SQ > SO > DR > SI > OR/AR/PR: the Sales Invoice page opens this receipt for one invoice.
  const sourceSalesInvoiceId = mode === "add" && searchParams.get("source") === SalesInvoiceReceiptSource ? searchParams.get("sourceId") : null;
  const salesInvoiceSource = useSalesInvoiceReceiptCopy(sourceSalesInvoiceId, mode === "add");
  const appliedSalesInvoiceRef = useRef<string | null>(null);
  const appliedServiceInvoiceRef = useRef<string | null>(null);
  const availableCopyFromRecords = [...(copyFromRecords ?? []), ...(serviceInvoiceSource.copyRecord ? [serviceInvoiceSource.copyRecord] : []), ...(salesInvoiceSource.copyRecord ? [salesInvoiceSource.copyRecord] : [])];
  const availableCopyFromSources = [...(copyFromSources ?? []), ...(serviceInvoiceSource.copyRecord ? ["Service Invoice"] : []), ...(salesInvoiceSource.copyRecord ? [SalesInvoiceReceiptCopyLabel] : [])];
  const receiptForm = useProvisionalReceiptActionForm(
    mode,
    recordId,
    () => {
      router.push(baseHref);
    },
    {
      api,
      copyFromRecords: availableCopyFromRecords,
      receiptLabel,
      storageKey,
    },
  );
  useEffect(() => {
    if (!sourceServiceInvoiceId || !serviceInvoiceSource.isFetched || appliedServiceInvoiceRef.current === sourceServiceInvoiceId) return;
    appliedServiceInvoiceRef.current = sourceServiceInvoiceId;
    if (serviceInvoiceSource.copyRecord) {
      receiptForm.applyCopyFrom([serviceInvoiceSource.copyRecord.id]);
      receiptForm.updateField("serviceInvoiceId", sourceServiceInvoiceId);
    }
    else toast.error(serviceInvoiceSource.isUnposted ? "Post the Service Invoice before preparing a receipt." : "Could not load the Service Invoice.");
  }, [sourceServiceInvoiceId, serviceInvoiceSource.copyRecord, serviceInvoiceSource.isFetched, serviceInvoiceSource.isUnposted, receiptForm.applyCopyFrom, receiptForm.updateField]);
  // SQ > SO > DR > SI rows when this receipt collects a Sales Invoice (the same Reference Information as a Collection Receipt).
  const salesInvoiceReferenceRows = useReceiptSalesInvoiceReferenceRows(receiptForm.values.referenceNo, sourceSalesInvoiceId);
  useEffect(() => {
    if (!sourceSalesInvoiceId || !salesInvoiceSource.isFetched || appliedSalesInvoiceRef.current === sourceSalesInvoiceId) return;
    appliedSalesInvoiceRef.current = sourceSalesInvoiceId;
    // The copied line keeps the SI number as its reference: the backend balance guard and the workflow tracker read it.
    if (salesInvoiceSource.copyRecord) receiptForm.applyCopyFrom([salesInvoiceSource.copyRecord.id]);
    else toast.error(getSalesInvoiceReceiptCopyError(salesInvoiceSource));
  }, [sourceSalesInvoiceId, salesInvoiceSource, receiptForm.applyCopyFrom]);
  const receiptCurrency = useProvisionalReceiptCurrency(mode, receiptForm.values.currency, receiptForm.updateField);
  const receiptTotals = useMemo(() => calculateProvisionalReceiptTotals(receiptForm.values.lineEntries), [receiptForm.values.lineEntries]);
  const paymentTypeStore = usePaymentTypeStore();
  const bankStore = useBankMasterfileStore();
  const cashAccountsQuery = useCashVoucherDefaultAccounts();
  const selectedSettlementBank = bankStore.banks.find((bank) => bank.id === receiptForm.values.fromBank);
  const isCashPayment = isCashPaymentClassification(
    paymentTypeStore.paymentTypes.find((record) => record.id === receiptForm.values.paymentId)?.type ?? receiptForm.values.paymentClassification,
  );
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
    return notFoundFallback ?? <ProvisionalReceiptNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <ProvisionalReceiptActionHeader
          baseHref={baseHref}
          copyFromRecords={availableCopyFromRecords}
          copyFromSources={availableCopyFromSources}
          mode={mode}
          recordId={recordId}
          receiptLabel={receiptLabel}
          values={receiptForm.values}
          onCopyFrom={receiptForm.applyCopyFrom}
          onPreview={() => setIsReportPreviewOpen(true)}
          onSubmit={() => receiptForm.submitReceipt(false)}
          isSubmitting={receiptForm.isSubmitting}
          onSaveDraft={() => receiptForm.submitReceipt(true)}
        />
        <ReceiptWorkflowTracker code={ProvisionalReceiptModuleCode} label={receiptLabel} receiptNo={receiptForm.values.receiptNo} recordId={recordId} baseHref={baseHref} referenceNo={receiptForm.values.referenceNo} sourceSalesInvoiceId={sourceSalesInvoiceId} />
        <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
          <TransactionSection number={1} title="Customer Information" collapsible>
            <ProvisionalReceiptDetailsForm
              section="customer"
              currencyOptions={receiptCurrency.currencyOptions}
              isReadonly={isReadonly}
              isAddMode={mode === "add"}
              isTransactionNumberReadonly={receiptForm.isTransactionNumberReadonly}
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
              isAddMode={mode === "add"}
              isTransactionNumberReadonly={receiptForm.isTransactionNumberReadonly}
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
            salesInvoiceReferenceRows.length > 0
              ? salesInvoiceReferenceRows
              : receiptForm.values.referenceNo.trim()
              ? [
                  {
                    moduleRefNo: receiptForm.values.referenceNo,
                    sourceModule:
                      availableCopyFromRecords.find((record) => record.sourceNo === receiptForm.values.referenceNo)?.source ??
                      "Referenced Transaction",
                    referenceDate: availableCopyFromRecords.find((record) => record.sourceNo === receiptForm.values.referenceNo)
                      ?.documentDate,
                  },
                ]
              : []
          }
        />
        <TransactionSection number={4} title="Collection Details" collapsible flush className="overflow-hidden">
          <ProvisionalReceiptEntries
            entryView="collection"
            isReadonly={isReadonly}
            isMultiCheckNumber={Boolean(receiptForm.values.isMultiCheckNumber) && (paymentTypeOptions.find((option) => option.value === receiptForm.values.paymentId)?.label === "Check" || paymentTypeOptions.find((option) => option.value === receiptForm.values.paymentId)?.label === "Debit Memo" || /check|debit memo/i.test(receiptForm.values.paymentType))}
            rows={receiptForm.values.lineEntries}
            onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
            onRowsChange={receiptForm.updateLineEntries}
          />
        </TransactionSection>
        <TransactionTotalsSummary
          customizationKey="provisional-receipt:visible-totals:v2"
          className="[&_dt]:text-black [&_dd]:text-black"
          number={5}
          title="Provisional Receipt Totals"
          rows={[
            { label: "Subtotal (Gross Amount)", value: formatProvisionalReceiptAmount(receiptTotals.grossReceipt) },
            { label: "Net of Value Added Tax", value: formatProvisionalReceiptAmount(receiptTotals.grossReceipt - receiptTotals.vat) },
            { label: "Output Value Added Tax", value: formatProvisionalReceiptAmount(receiptTotals.vat) },
            { label: "Less: Creditable Withholding Tax", value: `− ${formatProvisionalReceiptAmount(receiptTotals.ewt)}` },
          ]}
          totalLabel="Total Amount Received"
          totalValue={formatProvisionalReceiptAmount(receiptTotals.grossReceipt - receiptTotals.ewt)}
        />
        <TransactionSection number={6} title="Accounting Entries" collapsible flush className="overflow-hidden">
          <ProvisionalReceiptEntries
            entryView="accounting"
            isReadonly={isReadonly}
            settlementAccount={settlementAccount}
            rows={receiptForm.values.lineEntries}
            onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
            onRowsChange={receiptForm.updateLineEntries}
          />
        </TransactionSection>
        <SalesDocumentSupportSections
          moduleCode={ProvisionalReceiptModuleCode}
          number={7}
          moduleName={receiptLabel}
          apiPath="/cash-receipt/provisional-receipt"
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
              moduleCode={ProvisionalReceiptModuleCode}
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
    ...records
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
      })),
  ];
}
