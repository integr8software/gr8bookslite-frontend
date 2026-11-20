"use client";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useServiceInvoiceReceiptCopy } from "@gr8books/frontend/products/books/hooks/cash-receipt/shared/useServiceInvoiceReceiptCopy";
import { ReceiptWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-receipt/shared/ReceiptWorkflowTracker";
import { useProvisionalReceiptActionForm, useProvisionalReceiptCurrency } from "@gr8books/frontend/products/books/hooks/cash-receipt/provisional-receipt/useProvisionalReceipt";
import type { ProvisionalReceiptModuleConfig } from "@gr8books/frontend/products/books/hooks/cash-receipt/provisional-receipt/useProvisionalReceipt";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { useCollectionReceiptCopyFrom } from "@gr8books/frontend/products/books/hooks/cash-receipt/collection-receipt/useCollectionReceiptCopyFrom";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { useBankMasterfileStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import { useCashVoucherDefaultAccounts } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherDefaultAccounts";
import type {
  ProvisionalReceiptActionMode,
  ProvisionalReceiptCopyFromRecord,
  ProvisionalReceiptSourceReference,
} from "@gr8books/frontend/products/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { ProvisionalReceiptActionHeader } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/form/ProvisionalReceiptActionHeader";
import { ProvisionalReceiptDetailsForm } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/form/ProvisionalReceiptDetailsForm";
import { ProvisionalReceiptEntries } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/entries/ProvisionalReceiptEntries";
import {
  calculateProvisionalReceiptTotals,
  formatProvisionalReceiptAmount,
  ProvisionalReceiptCopySources,
} from "@gr8books/frontend/products/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptData";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { ProvisionalReceiptNotFound } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/overview/ProvisionalReceiptNotFound";
import { openProvisionalReceiptPdf } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/reports/ProvisionalReceiptPdf";
import { ProvisionalReceiptReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/reports/ProvisionalReceiptReportPreview";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { BankMasterfileDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";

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
  receiptCodeLabel = "PVR",
  receiptLabel = "Provisional Receipt",
  storageKey,
}: ProvisionalReceiptActionPageProps<TReceipt> = {}) {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sourceKey = searchParams.get("source")?.replaceAll("-", " ").toLowerCase() ?? null;
  const sourceId = searchParams.get("sourceId");
  const sourceNo = searchParams.get("sourceNo");
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const appliedSourceId = useRef<string | null>(null);
  const appliedServiceInvoiceRef = useRef<string | null>(null);
  const billingCopyFrom = useCollectionReceiptCopyFrom(activeBranchId);
  const [selectedCopyFromIds, setSelectedCopyFromIds] = useState<string[]>([]);
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const sourceServiceInvoiceId = mode === "add" && searchParams.get("source") === "service-invoice" ? searchParams.get("sourceId") : null;
  const serviceInvoiceSource = useServiceInvoiceReceiptCopy(sourceServiceInvoiceId, mode === "add");
  const availableCopyFromRecords: ProvisionalReceiptCopyFromRecord[] = [
    ...(copyFromRecords ?? billingCopyFrom.records),
    ...(serviceInvoiceSource.copyRecord ? [serviceInvoiceSource.copyRecord] : []),
  ];
  const resolvedCopyFromSources = [
    ...(copyFromSources ?? ProvisionalReceiptCopySources),
    ...(serviceInvoiceSource.copyRecord ? ["Service Invoice"] : []),
  ];
  const receiptForm = useProvisionalReceiptActionForm(
    mode,
    recordId,
    (savedReceipt) => {
      if (mode === "add") {
        const workflowQuery = new URLSearchParams();
        for (const key of ["source", "sourceId", "sourceNo"] as const) {
          const value = searchParams.get(key);
          if (value) workflowQuery.set(key, value);
        }
        const queryString = workflowQuery.toString();
        router.replace(`${baseHref}/view/${savedReceipt.id}${queryString ? `?${queryString}` : ""}`);
        return;
      }
      router.push(baseHref);
    },
    {
      api,
      copyFromRecords: availableCopyFromRecords,
      receiptLabel: receiptLabel.toLowerCase(),
      storageKey,
    },
  );
  useEffect(() => {
    if (!sourceServiceInvoiceId || !serviceInvoiceSource.isFetched || appliedServiceInvoiceRef.current === sourceServiceInvoiceId) return;
    appliedServiceInvoiceRef.current = sourceServiceInvoiceId;
    if (serviceInvoiceSource.copyRecord) receiptForm.applyCopyFrom([serviceInvoiceSource.copyRecord.id]);
    else toast.error(serviceInvoiceSource.isUnposted ? "Post the Service Invoice before preparing a receipt." : "Could not load the Service Invoice.");
  }, [sourceServiceInvoiceId, serviceInvoiceSource.copyRecord, serviceInvoiceSource.isFetched, serviceInvoiceSource.isUnposted, receiptForm.applyCopyFrom]);

  useEffect(() => {
    if (mode !== "add" || !sourceKey || sourceKey === "service invoice" || (!sourceId && !sourceNo) || copyFromRecords) return;
    const source = resolvedCopyFromSources.find((candidate) => candidate.toLowerCase() === sourceKey);
    if (source) {
      void billingCopyFrom.loadSource(source, sourceId ? { sourceId } : { search: sourceNo ?? "" })
        .catch(() => toast.error("Could not load the linked source record."));
    }
  }, [mode, sourceKey, sourceId, sourceNo, copyFromRecords, activeBranchId]);

  const referenceNumbers = receiptForm.values.referenceNo.split(",").map((value) => value.trim()).filter(Boolean);
  const selectedSourceRecords = referenceNumbers.flatMap((referenceNo) => {
    const record = availableCopyFromRecords.find((candidate) => candidate.sourceNo === referenceNo);
    return record ? [record] : [];
  });
  const selectedSalesInvoiceRecord = availableCopyFromRecords.find(
    (record) => record.source.toLowerCase() === "sales invoice" && selectedCopyFromIds.includes(record.id),
  );
  const linkedSourceRecord =
    availableCopyFromRecords.find((record) => record.source.toLowerCase() === sourceKey && record.sourceRecordId === sourceId) ??
    selectedSalesInvoiceRecord ??
    selectedSourceRecords[0];
  const isSalesInvoiceSource = linkedSourceRecord?.source.toLowerCase() === "sales invoice" || sourceKey === "sales invoice";
  const showSalesInvoiceFlow = Boolean(selectedSalesInvoiceRecord || (sourceKey === "sales invoice" && (sourceId || sourceNo)));
  const salesInvoiceSourceReferences = isSalesInvoiceSource ? (linkedSourceRecord?.sourceReferences ?? []) : [];

  useEffect(() => {
    if (mode !== "add" || !sourceId || !sourceKey || sourceKey === "service invoice" || appliedSourceId.current === sourceId) return;
    const sourceRecord = availableCopyFromRecords.find(
      (record) => record.source.toLowerCase() === sourceKey && record.sourceRecordId === sourceId,
    );
    if (!sourceRecord) return;
    receiptForm.applyCopyFrom([sourceRecord.id]);
    appliedSourceId.current = sourceId;
  }, [availableCopyFromRecords, mode, receiptForm.applyCopyFrom, sourceId, sourceKey]);
  const receiptCurrency = useProvisionalReceiptCurrency(mode, receiptForm.values.currency, receiptForm.updateField);
  const receiptTotals = useMemo(() => calculateProvisionalReceiptTotals(receiptForm.values.lineEntries), [receiptForm.values.lineEntries]);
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
    return notFoundFallback ?? <ProvisionalReceiptNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <ProvisionalReceiptActionHeader
          baseHref={baseHref}
          copyFromRecords={availableCopyFromRecords}
          copyFromSources={resolvedCopyFromSources}
          isCopyFromLoading={billingCopyFrom.loadingSource !== null}
          onCopyFromSourceOpen={async (source) => {
            if (!copyFromRecords) {
              try {
                await billingCopyFrom.loadSource(source);
              } catch {
                toast.error("Could not load Copy From records.");
              }
            }
          }}
          mode={mode}
          recordId={recordId}
          receiptLabel={receiptLabel}
          values={receiptForm.values}
          onCopyFrom={(recordIds) => {
            receiptForm.applyCopyFrom(recordIds);
            setSelectedCopyFromIds(recordIds);
          }}
          onPreview={() => setIsReportPreviewOpen(true)}
          onSubmit={receiptForm.submitReceipt}
          isSubmitting={receiptForm.isSubmitting}
          onSaveDraft={() => receiptForm.submitReceipt(true)}
        />
        {showSalesInvoiceFlow ? (
          <ModuleTransactionTracker
            currentStep="PR"
            steps={[
              ...(["SQ", "SO", "DR"] as const).map((code) => {
                const reference = salesInvoiceSourceReferences.find((item) => item.moduleCode === code);
                const label = code === "SQ" ? "Sales Quotation" : code === "SO" ? "Sales Order" : "Delivery Receipt";
                return {
                  code,
                  label,
                  documentNo: reference?.moduleRefNo,
                  href: (reference && getSalesInvoiceSourceHref(reference)) || {
                    SQ: SalesQuotationHref,
                    SO: SalesOrderHref,
                    DR: DeliveryReceiptHref,
                  }[code],
                };
              }),
              {
                code: "SI",
                label: "Sales Invoice",
                documentNo:
                  linkedSourceRecord?.source.toLowerCase() === "sales invoice"
                    ? linkedSourceRecord.sourceNo
                    : isSalesInvoiceSource
                      ? receiptForm.values.referenceNo || sourceNo || undefined
                      : undefined,
                href:
                  linkedSourceRecord?.source.toLowerCase() === "sales invoice" && linkedSourceRecord.sourceRecordId
                    ? `${SalesInvoiceHref}/view/${linkedSourceRecord.sourceRecordId}`
                    : SalesInvoiceHref,
              },
              {
                code: "PR",
                label: receiptLabel,
                documentNo: receiptForm.values.receiptNo,
                href: recordId ? `${baseHref}/view/${recordId}` : undefined,
              },
            ]}
          />
        ) : (
          <ReceiptWorkflowTracker code="PVR" label={receiptLabel} receiptNo={receiptForm.values.receiptNo} recordId={recordId} baseHref={baseHref} referenceNo={receiptForm.values.referenceNo} />
        )}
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
            receiptForm.values.referenceNo.trim()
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
          customizationKey="provisional-receipt:visible-totals"
          className="[&_dt]:text-black [&_dd]:text-black"
          number={5}
          title="Provisional Receipt Totals"
          rows={[
            { label: "Subtotal (Gross Amount)", value: formatProvisionalReceiptAmount(receiptTotals.grossReceipt) },
            { label: "Net of VAT", value: formatProvisionalReceiptAmount(receiptTotals.grossReceipt - receiptTotals.vat) },
            { label: "Output VAT", value: formatProvisionalReceiptAmount(receiptTotals.vat) },
            { label: "Less: Withholding Tax", value: `− ${formatProvisionalReceiptAmount(receiptTotals.ewt)}` },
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

function getSalesInvoiceSourceHref(reference: ProvisionalReceiptSourceReference) {
  if (!reference.sourceRecordId) return undefined;
  const route = {
    DR: DeliveryReceiptHref,
    SO: SalesOrderHref,
    SQ: SalesQuotationHref,
  }[reference.moduleCode];
  return `${route}/view/${reference.sourceRecordId}`;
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
