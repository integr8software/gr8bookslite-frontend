"use client";

import type { AcknowledgementReceiptModuleConfig } from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";

import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";

import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useServiceInvoiceReceiptCopy } from "@gr8books/frontend/products/books/hooks/cash-receipt/shared/useServiceInvoiceReceiptCopy";
import { ReceiptWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-receipt/shared/ReceiptWorkflowTracker";
import { fetchCashAdvanceSettlementCandidates, mapCashAdvanceRefundCopyRecord } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { JournalVoucherCopyFromSource } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherCopyFromData";
import {
  useAcknowledgementReceiptCurrency,
  useAcknowledgementReceiptActionForm,
} from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceipt";

import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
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
  AcknowledgementReceiptActionMode,
  AcknowledgementReceiptCopyFromRecord,
  AcknowledgementReceiptLinkedReferenceOptions,
  AcknowledgementReceiptSourceReference,
} from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AcknowledgementReceiptActionHeader } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/form/AcknowledgementReceiptActionHeader";
import { AcknowledgementReceiptDetailsForm } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/form/AcknowledgementReceiptDetailsForm";
import { AcknowledgementReceiptEntries } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/entries/AcknowledgementReceiptEntries";
import { calculateAcknowledgementReceiptTotals, formatAcknowledgementReceiptAmount, AcknowledgementReceiptCopySources } from "@gr8books/frontend/products/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { AcknowledgementReceiptNotFound } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/overview/AcknowledgementReceiptNotFound";
import { openAcknowledgementReceiptPdf } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/reports/AcknowledgementReceiptPdf";
import { AcknowledgementReceiptReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/reports/AcknowledgementReceiptReportPreview";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { BankMasterfileDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { useCashAdvanceReturnSummary } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceReturnSummary";
import { CashAdvanceReturnSummarySection } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/settlement/CashAdvanceReturnSummarySection";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";

import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { AcknowledgementReceiptProcessTracker } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/form/AcknowledgementReceiptProcessTracker";
import { useAcknowledgementReceiptLinkedReferences } from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceiptWorkflowSources";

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

export function AcknowledgementReceiptActionPage<TReceipt>(props: AcknowledgementReceiptActionPageProps<TReceipt> = {}) {
  return <Suspense fallback={null}><AcknowledgementReceiptActionInner {...props} /></Suspense>;
}

function AcknowledgementReceiptActionInner<TReceipt>({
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
  const searchParams = useSearchParams();
  const sourceKey = searchParams.get("source")?.replaceAll("-", " ").toLowerCase() ?? null;
  const sourceId = searchParams.get("sourceId");
  const sourceNo = searchParams.get("sourceNo");
  const sourceCaNo = searchParams.get("sourceCaNo") ?? (searchParams.get("assistantSourceCode") === "CA" ? searchParams.get("assistantSourceNo") ?? "" : "");
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const autoCopiedRefundRef = useRef("");
  const appliedServiceInvoiceRef = useRef<string | null>(null);
  const appliedSourceId = useRef<string | null>(null);
  const billingCopyFrom = useCollectionReceiptCopyFrom(activeBranchId);
  const [activeCopyFromSource, setActiveCopyFromSource] = useState<string | null>(null);
  const [selectedCopyFromIds, setSelectedCopyFromIds] = useState<string[]>([]);
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const sourceServiceInvoiceId = mode === "add" && searchParams.get("source") === "service-invoice" ? searchParams.get("sourceId") : null;
  const serviceInvoiceSource = useServiceInvoiceReceiptCopy(sourceServiceInvoiceId, mode === "add");
  const refundCandidatesQuery = useQuery({
    queryKey: CashAdvanceQueryKeys.settlementCandidates("REFUND", activeCompanyId, activeBranchId, "AR"),
    queryFn: () => fetchCashAdvanceSettlementCandidates("REFUND", activeBranchId, "AR"),
    enabled: activeCompanyId !== null && activeBranchId !== null && mode === "add" && Boolean(sourceCaNo),
  });
  const refundCopyRecords = useMemo(() => (refundCandidatesQuery.data ?? []).map(mapCashAdvanceRefundCopyRecord), [refundCandidatesQuery.data]);
  const availableCopyFromRecords: AcknowledgementReceiptCopyFromRecord[] = [
    ...(copyFromRecords ?? billingCopyFrom.records).filter((record) => record.source !== JournalVoucherCopyFromSource),
    ...refundCopyRecords,
    ...(serviceInvoiceSource.copyRecord ? [serviceInvoiceSource.copyRecord] : []),
  ];
  const copyFromSourcesWithSettlement = [
    ...(copyFromSources ?? AcknowledgementReceiptCopySources).filter((source) => source !== JournalVoucherCopyFromSource),
    "Cash Advance Refund",
    ...(serviceInvoiceSource.copyRecord ? ["Service Invoice"] : []),
  ];
  // Add mode has no recordId until navigation; without the saved id the refetched CA settlement counts this receipt twice (flashes Over-Returned).
  const [savedReceiptId, setSavedReceiptId] = useState<string>();
  const receiptForm = useAcknowledgementReceiptActionForm(
    mode,
    recordId,
    (savedReceipt) => {
      setSavedReceiptId(savedReceipt.id);
      if (savedReceipt.status === "For Approval") {
        showApprovalRequiredToast({
          moduleCode: "AR", moduleLabel: receiptLabel, documentNo: savedReceipt.transactionNo || savedReceipt.receiptNo, referenceId: savedReceipt.id,
          returnTo: `${baseHref}/view/${savedReceipt.id}`, navigate: router.push,
        });
      }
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
      router.replace(`${baseHref}/view/${savedReceipt.id}`);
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
    const source = copyFromSourcesWithSettlement.find((candidate) => candidate.toLowerCase() === sourceKey);
    if (source && source !== "Cash Advance Refund") {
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
    if (receiptForm.restoredLocalDraftRef.current) {
      appliedSourceId.current = sourceId;
      return;
    }
    const sourceRecord = availableCopyFromRecords.find(
      (record) => record.source.toLowerCase() === sourceKey && record.sourceRecordId === sourceId,
    );
    if (!sourceRecord) return;
    receiptForm.applyCopyFrom([sourceRecord.id]);
    appliedSourceId.current = sourceId;
  }, [availableCopyFromRecords, mode, receiptForm.applyCopyFrom, sourceId, sourceKey]);
  useEffect(() => {
    if (mode !== "add" || !sourceCaNo || !refundCandidatesQuery.isSuccess || !refundCandidatesQuery.isFetchedAfterMount || refundCandidatesQuery.isFetching || autoCopiedRefundRef.current === sourceCaNo) return;
    if (receiptForm.restoredLocalDraftRef.current || receiptForm.values.cashAdvanceRefundNo?.toLowerCase() === sourceCaNo.toLowerCase()) {
      autoCopiedRefundRef.current = sourceCaNo;
      return;
    }
    autoCopiedRefundRef.current = sourceCaNo;
    const source = refundCopyRecords.find((record) => record.sourceNo.toLowerCase() === sourceCaNo.toLowerCase());
    if (!source) {
      if (refundCandidatesQuery.data?.length) toast.error("This Cash Advance has no refund available.");
      return;
    }
    receiptForm.applyCopyFrom([source.id]);
  }, [mode, sourceCaNo, refundCandidatesQuery.isSuccess, refundCandidatesQuery.isFetchedAfterMount, refundCandidatesQuery.isFetching, refundCandidatesQuery.data, refundCopyRecords, receiptForm]);
  const receiptCurrency = useAcknowledgementReceiptCurrency(mode, receiptForm.values.currency, receiptForm.updateField);
  const receiptTotals = useMemo(() => calculateAcknowledgementReceiptTotals(receiptForm.values.lineEntries), [receiptForm.values.lineEntries]);
  const cashAdvanceReturn = useCashAdvanceReturnSummary({
    sourceCashAdvanceNo: receiptForm.values.cashAdvanceRefundNo || (mode === "add" ? sourceCaNo : ""),
    receiptType: "AR",
    receiptId: recordId ?? savedReceiptId,
    currentReturn: receiptTotals.grossReceipt - receiptTotals.ewt,
  });
  const caSectionOffset = cashAdvanceReturn.hasSource ? 1 : 0;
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
          hasDiscardableChanges={receiptForm.hasDiscardableChanges}
          copyFromRecords={availableCopyFromRecords}
          copyFromSources={copyFromSourcesWithSettlement}
          isCopyFromLoading={activeCopyFromSource === "Cash Advance Refund" ? refundCandidatesQuery.isFetching : billingCopyFrom.loadingSource !== null}
          onCopyFromSourceOpen={async (source) => {
            setActiveCopyFromSource(source);
            try {
              if (source === "Cash Advance Refund") {
                const result = await refundCandidatesQuery.refetch();
                if (result.isError) toast.error("Could not load refund records.");
              } else if (!copyFromRecords) {
                await billingCopyFrom.loadSource(source);
              }
            } catch {
              toast.error("Could not load Copy From records.");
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
          onSubmit={() => receiptForm.requestSubmit(false)}
          isSubmitting={receiptForm.isSubmitting}
          onBack={receiptForm.saveLocalDraft}
          onDiscard={receiptForm.discardDraft}
          onSaveDraft={() => receiptForm.requestSubmit(true)}
        />
        {/* Cash Advance refunds use the CA process; Sales Invoice copy uses the SQ -> SO -> DR -> SI -> AR tracker; other receipts use the shared receipt workflow. */}
        {showSalesInvoiceFlow ? (
          <ModuleTransactionTracker
            currentStep="AR"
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
                code: "AR",
                label: receiptLabel,
                documentNo: receiptForm.values.receiptNo,
                href: recordId ? `${baseHref}/view/${recordId}` : undefined,
              },
            ]}
          />
        ) : recordId || receiptForm.values.cashAdvanceRefundId ? (
          <AcknowledgementReceiptProcessTracker
            documentId={recordId}
            receiptNo={receiptForm.values.receiptNo}
            copiedSources={isReadonly || !receiptForm.values.cashAdvanceRefundId ? undefined : [{ id: receiptForm.values.cashAdvanceRefundId, no: receiptForm.values.cashAdvanceRefundNo, role: "REFUND" }]}
            fallback={<ReceiptWorkflowTracker code="AR" label={receiptLabel} receiptNo={receiptForm.values.receiptNo} recordId={recordId} baseHref={baseHref} referenceNo={receiptForm.values.referenceNo} />}
          />
        ) : (
          <ReceiptWorkflowTracker code="AR" label={receiptLabel} receiptNo={receiptForm.values.receiptNo} recordId={recordId} baseHref={baseHref} referenceNo={receiptForm.values.referenceNo} />
        )}
        <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
          <TransactionSection number={1} title="Customer Information" collapsible>
            <AcknowledgementReceiptDetailsForm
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
            <AcknowledgementReceiptDetailsForm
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
        {cashAdvanceReturn.hasSource ? (
          <CashAdvanceReturnSummarySection
            number={3}
            summary={cashAdvanceReturn.summary}
            isLoading={cashAdvanceReturn.isLoading}
            isError={cashAdvanceReturn.isError}
            onRetry={cashAdvanceReturn.retry}
          />
        ) : null}
        <AcknowledgementReceiptLinkedReferenceTable referenceText="" sourceCashAdvanceNo={receiptForm.values.cashAdvanceRefundNo || (mode === "add" ? sourceCaNo : "")} receiptType="AR" receiptId={recordId} currentDocumentNo={receiptForm.values.receiptNo}
          number={3 + caSectionOffset}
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
        <TransactionSection number={4 + caSectionOffset} title="Collection Details" collapsible flush className="overflow-hidden">
          <AcknowledgementReceiptEntries
            entryView="collection"
            isReadonly={isReadonly}
            isMultiCheckNumber={Boolean(receiptForm.values.isMultiCheckNumber) && (paymentTypeOptions.find((option) => option.value === receiptForm.values.paymentId)?.label === "Check" || paymentTypeOptions.find((option) => option.value === receiptForm.values.paymentId)?.label === "Debit Memo" || /check|debit memo/i.test(receiptForm.values.paymentType))}
            rows={receiptForm.values.lineEntries}
            onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
            onRowsChange={receiptForm.updateLineEntries}
          />
        </TransactionSection>
        <TransactionTotalsSummary
          customizationKey="acknowledgement-receipt:visible-totals"
          className="[&_dt]:text-black [&_dd]:text-black"
          number={5 + caSectionOffset}
          title="Acknowledgement Receipt Totals"
          rows={[
            { label: "Subtotal (Gross Amount)", value: formatAcknowledgementReceiptAmount(receiptTotals.grossReceipt) },
            { label: "Net of VAT", value: formatAcknowledgementReceiptAmount(receiptTotals.grossReceipt - receiptTotals.vat) },
            { label: "Output VAT", value: formatAcknowledgementReceiptAmount(receiptTotals.vat) },
            { label: "Less: Withholding Tax", value: `− ${formatAcknowledgementReceiptAmount(receiptTotals.ewt)}` },
          ]}
          totalLabel="Total Amount Received"
          totalValue={formatAcknowledgementReceiptAmount(receiptTotals.grossReceipt - receiptTotals.ewt)}
        />
        <TransactionSection number={6 + caSectionOffset} title="Accounting Entries" collapsible flush className="overflow-hidden">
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
          moduleCode="AR"
          number={7 + caSectionOffset}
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

      <AppDialog
        isOpen={receiptForm.pendingSaveAsDraft !== null}
        isPending={receiptForm.isSubmitting}
        title={receiptForm.pendingSaveAsDraft ? "Save receipt as draft?" : mode === "edit" ? "Save changes?" : "Save receipt?"}
        description={receiptForm.pendingSaveAsDraft ? "Save this receipt in Draft status?" : "Save this receipt and submit it through the configured approval workflow? If no approval is required, it will be posted."}
        confirmLabel={receiptForm.pendingSaveAsDraft ? "Save as Draft" : mode === "edit" ? "Update" : "Save"}
        pendingLabel="Saving..."
        iconTone="question"
        tone="success"
        onCancel={receiptForm.closeSaveDialog}
        onConfirm={receiptForm.confirmSubmit}
      />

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

function getSalesInvoiceSourceHref(reference: AcknowledgementReceiptSourceReference) {
  if (!reference.sourceRecordId) return undefined;
  const route = {
    DR: DeliveryReceiptHref,
    SO: SalesOrderHref,
    SQ: SalesQuotationHref,
  }[reference.moduleCode];
  return `${route}/view/${reference.sourceRecordId}`;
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

function AcknowledgementReceiptLinkedReferenceTable({
  referenceText,
  sourceCashAdvanceNo,
  sourceDocument,
  receiptType,
  receiptId,
  currentDocumentNo,
  rows,
  emptyMessage,
  emptyState,
  ...props
}: ComponentProps<typeof ModuleReferenceTable> & Omit<AcknowledgementReceiptLinkedReferenceOptions, "rows">) {
  const { mergedRows, isLoading, isError, hasLinkedRows, hasCashAdvanceSource, retry } = useAcknowledgementReceiptLinkedReferences({
    referenceText,
    sourceCashAdvanceNo,
    sourceDocument,
    receiptType,
    receiptId,
    currentDocumentNo,
    rows,
  });
  return (
    <>
      {isLoading ? (
        <p role="status" className="text-sm">
          Loading linked references...
        </p>
      ) : null}
      {isError ? (
        <p role="alert" className="text-sm">
          {hasCashAdvanceSource ? "Could not load Cash Advance references." : "Could not load linked references."}{" "}
          <button type="button" className="underline" onClick={retry}>
            Retry
          </button>
        </p>
      ) : null}
      {(!isLoading && !isError) || mergedRows.length > 0 ? (
        <ModuleReferenceTable
          {...props}
          emptyState={mergedRows.length === 0 ? (emptyState ?? <p role="status">{emptyMessage ?? (hasCashAdvanceSource ? "No linked Cash Advance references." : "No linked references.")}</p>) : undefined}
          rows={mergedRows}
          showAmount={hasLinkedRows || props.showAmount}
        />
      ) : null}
    </>
  );
}
