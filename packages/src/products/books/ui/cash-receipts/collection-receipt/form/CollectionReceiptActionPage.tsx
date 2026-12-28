"use client";
import { useFundDocumentCopyFrom } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundDocumentCopyFrom";
import { useFundReturnDeepLink } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundReturnDeepLink";
import { useFundDebitSettlement } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundDebitSettlement";
import { FundReturnCopySource, FundSettlementCopySource } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundDocumentCopyFromData";


import type { CollectionReceiptModuleConfig } from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";

import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useApprovalSubmissionPreview } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";

import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { fetchCashAdvanceSettlementCandidates, mapCashAdvanceRefundCopyRecord } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import {
  useCollectionReceiptActionForm,
  useCollectionReceiptCurrency,
} from "@gr8books/frontend/products/books/hooks/cash-receipts/collection-receipt/useCollectionReceipt";
import { useCollectionReceiptCopyFrom } from "@gr8books/frontend/products/books/hooks/cash-receipts/collection-receipt/useCollectionReceiptCopyFrom";
import { useSalesInvoiceStore } from "@gr8books/frontend/products/books/hooks/sales/sales-invoice/useSalesInvoice";
import { ServiceInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/service-invoice/ServiceInvoiceConstants";
import { SalesQuotationServicesHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation-services/SalesQuotationServicesConstants";
import { calculateSalesInvoiceTotals } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";

import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import { BillingHref } from "@gr8books/frontend/products/books/constants/sales/billing/BillingConstants";
import { BillingInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/billing-invoice/BillingInvoiceConstants";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentType";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { useCashVoucherDefaultAccounts } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherDefaultAccounts";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import type {
  CollectionReceiptActionMode,
  CollectionReceiptCopyFromRecord,
  CollectionReceiptSourceReference,
  CollectionReceiptLinkedReferenceOptions,
} from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-setup/payment-methods/PaymentTypeTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { CollectionReceiptActionHeader } from "@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/form/CollectionReceiptActionHeader";
import { CollectionReceiptDetailsForm } from "@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/form/CollectionReceiptDetailsForm";
import { CollectionReceiptEntries } from "@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/entries/CollectionReceiptEntries";
import { calculateCollectionReceiptTotals, CollectionReceiptCopySources, formatCollectionReceiptAmount, resolveReceiptWorkflowReferenceNo } from "@gr8books/frontend/products/books/data/cash-receipts/collection-receipt/CollectionReceiptData";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { CollectionReceiptNotFound } from "@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/overview/CollectionReceiptNotFound";
import { CollectionReceiptReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/reports/CollectionReceiptReportPreview";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/payment-methods/PaymentTypeDrawer";
import { BankAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { useCashAdvanceReturnSummary } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceReturnSummary";
import { CashAdvanceReturnSummarySection } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/settlement/CashAdvanceReturnSummarySection";

import { ReceiptWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/ReceiptWorkflowTracker";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";

import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { CollectionReceiptProcessTracker } from "@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/form/CollectionReceiptProcessTracker";
import { useCollectionReceiptLinkedReferences } from "@gr8books/frontend/products/books/hooks/cash-receipts/collection-receipt/useCollectionReceiptWorkflowSources";
import { getCashPaymentType, isCashPaymentClassification } from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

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

export function CollectionReceiptActionPage<TReceipt>(props: CollectionReceiptActionPageProps<TReceipt> = {}) {
  return <Suspense fallback={null}><CollectionReceiptActionInner {...props} /></Suspense>;
}

function CollectionReceiptActionInner<TReceipt>({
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
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const sourceKey = searchParams.get("source")?.replaceAll("-", " ").toLowerCase() ?? null;
  const sourceId = searchParams.get("sourceId");
  const sourceNo = searchParams.get("sourceNo");
  const sourceCaNo = searchParams.get("sourceCaNo") ?? (searchParams.get("assistantSourceCode") === "CA" ? searchParams.get("assistantSourceNo") ?? "" : "");
  const autoCopiedRefundRef = useRef("");
  const billingCopyFrom = useCollectionReceiptCopyFrom(activeBranchId);
  const [activeCopyFromSource, setActiveCopyFromSource] = useState<string | null>(null);
  const refundCandidatesQuery = useQuery({
    queryKey: CashAdvanceQueryKeys.settlementCandidates("REFUND", activeCompanyId, activeBranchId, "CR"),
    queryFn: () => fetchCashAdvanceSettlementCandidates("REFUND", activeBranchId, "CR"),
    enabled: activeCompanyId !== null && activeBranchId !== null && mode === "add" && Boolean(sourceCaNo),
  });
  const fundCopyFrom = useFundDocumentCopyFrom();
  const paymentTypeRecords = usePaymentTypeStore((state) => state.paymentTypes);
  const refundCopyRecords = useMemo(() => {
    const cashPaymentType = getCashPaymentType(paymentTypeRecords);
    return (refundCandidatesQuery.data ?? []).map((candidate) => mapCashAdvanceRefundCopyRecord(candidate, cashPaymentType));
  }, [paymentTypeRecords, refundCandidatesQuery.data]);
  const availableCopyFromRecords: CollectionReceiptCopyFromRecord[] = [...(copyFromRecords ?? billingCopyFrom.records), ...refundCopyRecords, ...fundCopyFrom.records];
  const availableCopyFromSources = [...(copyFromSources ?? CollectionReceiptCopySources), "Cash Advance Refund", FundReturnCopySource, FundSettlementCopySource];
  const appliedSourceId = useRef<string | null>(null);
  const [selectedCopyFromIds, setSelectedCopyFromIds] = useState<string[]>([]);
  // Add mode has no recordId until navigation; without the saved id the refetched CA settlement counts this receipt twice (flashes Over-Returned).
  const [savedReceiptId, setSavedReceiptId] = useState<string>();
  const receiptForm = useCollectionReceiptActionForm(
    mode,
    recordId,
    (savedReceipt) => {
      setSavedReceiptId(savedReceipt.id);
      if (savedReceipt.status === "For Approval") {
        showApprovalRequiredToast({
          moduleCode: "CR", moduleLabel: receiptLabel, documentNo: savedReceipt.transactionNo || savedReceipt.receiptNo, referenceId: savedReceipt.id,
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

      router.push(baseHref);
    },
    {
      api,
      copyFromRecords: availableCopyFromRecords,
      receiptLabel,
      transactionNumberCode: receiptCodeLabel,
      storageKey,
    },
  );
  useFundReturnDeepLink(mode === "add", fundCopyFrom, receiptForm.applyCopyFrom);
  useEffect(() => {
    if (mode !== "add" || !sourceCaNo || !refundCandidatesQuery.isSuccess || !refundCandidatesQuery.isFetchedAfterMount || refundCandidatesQuery.isFetching || autoCopiedRefundRef.current === sourceCaNo) return;
    if (receiptForm.restoredLocalDraftRef.current || receiptForm.values.cashAdvanceRefundNo?.toLowerCase() === sourceCaNo.toLowerCase()) {
      autoCopiedRefundRef.current = sourceCaNo;
      return;
    }
    autoCopiedRefundRef.current = sourceCaNo;
    const source = refundCopyRecords.find((record) => record.sourceNo.toLowerCase() === sourceCaNo.toLowerCase());
    if (source) receiptForm.applyCopyFrom([source.id]);
    else toast.error("This Cash Advance has no refund available.");
  }, [mode, sourceCaNo, refundCandidatesQuery.isSuccess, refundCandidatesQuery.isFetchedAfterMount, refundCandidatesQuery.isFetching, refundCopyRecords, receiptForm.applyCopyFrom, receiptForm.values.cashAdvanceRefundNo]);
  const receiptCurrency = useCollectionReceiptCurrency(mode, receiptForm.values.currency, receiptForm.updateField);
  const receiptTotals = useMemo(() => calculateCollectionReceiptTotals(receiptForm.values.lineEntries), [receiptForm.values.lineEntries]);
  const { message: approvalMessage, completesOnSave } = useApprovalSubmissionPreview({
    moduleCode: "CR", amount: receiptTotals.grossReceipt, enabled: receiptForm.pendingSaveAsDraft === false, documentLabel: receiptLabel.toLowerCase(), completedVerb: "post",
  });
  const cashAdvanceReturn = useCashAdvanceReturnSummary({
    sourceCashAdvanceNo: receiptForm.values.cashAdvanceRefundNo || (mode === "add" ? sourceCaNo : ""),
    receiptType: "CR",
    receiptId: recordId ?? savedReceiptId,
    currentReturn: receiptTotals.grossReceipt - receiptTotals.ewt,
  });
  const caSectionOffset = cashAdvanceReturn.hasSource ? 1 : 0;
  const { invoices: salesInvoices } = useSalesInvoiceStore();
  const paymentTypeStore = usePaymentTypeStore();
  const bankStore = useBankAccountsStore();
  const paymentCategory = paymentTypeStore.paymentTypes.find((payment) => payment.id === receiptForm.values.paymentId)?.type ?? "";
  const isBankPayment = /check|transfer|instapay|pesonet|wire/i.test(`${receiptForm.values.paymentType} ${paymentCategory}`);
  const isCashPayment = isCashPaymentClassification(paymentCategory || receiptForm.values.paymentClassification);
  const cashAccountsQuery = useCashVoucherDefaultAccounts();
  const cashPostingAccountsQuery = usePostingAccountLookup({ search: "Cash" }, { enabled: isCashPayment });
  const selectedSettlementBank = bankStore.banks.find((bank) => bank.id === receiptForm.values.fromBank);
  const cashPostingAccount = cashPostingAccountsQuery.data?.find((account) =>
    /^cash (on|in) hand$/i.test(account.accountTitle.trim()),
  ) ?? cashPostingAccountsQuery.data?.find((account) => /cash (on|in) hand/i.test(account.accountTitle));
  const defaultCashAccount = cashAccountsQuery.data?.defaultCashAccount;
  const isFundDebitSettlement = useFundDebitSettlement(receiptForm.values.pcfRfCountSheetId, receiptForm.values.settlementAccountCode);
  const resolvedSettlementAccount = isFundDebitSettlement
    ? { accountCode: receiptForm.values.settlementAccountCode ?? "", accountTitle: receiptForm.values.settlementAccountTitle ?? "" }
    : isCashPayment
    ? defaultCashAccount?.accountCode ? defaultCashAccount : cashPostingAccount
    : isBankPayment ? selectedSettlementBank : undefined;
  const settlementAccount = useMemo(() => ({
    accountCode: resolvedSettlementAccount?.accountCode || receiptForm.values.settlementAccountCode || "",
    accountTitle: resolvedSettlementAccount?.accountTitle || receiptForm.values.settlementAccountTitle || "",
  }), [isBankPayment, isCashPayment, receiptForm.values.settlementAccountCode, receiptForm.values.settlementAccountTitle, resolvedSettlementAccount?.accountCode, resolvedSettlementAccount?.accountTitle]);

  useEffect(() => {
    if (!resolvedSettlementAccount?.accountCode) return;
    if (receiptForm.values.settlementAccountCode !== resolvedSettlementAccount.accountCode) {
      receiptForm.updateField("settlementAccountCode", resolvedSettlementAccount.accountCode);
    }
    if (receiptForm.values.settlementAccountTitle !== resolvedSettlementAccount.accountTitle) {
      receiptForm.updateField("settlementAccountTitle", resolvedSettlementAccount.accountTitle);
    }
  }, [receiptForm, resolvedSettlementAccount]);
  const partyStore = usePartiesStore();
  const [isPaymentTypeDrawerOpen, setIsPaymentTypeDrawerOpen] = useState(false);
  const [isBankDrawerOpen, setIsBankDrawerOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const partyOptions = useMemo(() => createPartyOptions(partyStore.records), [partyStore.records]);
  const paymentTypeOptions = useMemo(() => createPaymentTypeOptions(paymentTypeStore.paymentTypes), [paymentTypeStore.paymentTypes]);
  useEffect(() => {
    if (mode !== "add" || !sourceKey || (!sourceId && !sourceNo) || copyFromRecords) return;
    const source = availableCopyFromSources.find((candidate) => candidate.toLowerCase() === sourceKey);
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
    (record) => record.source === "Sales Invoice" && selectedCopyFromIds.includes(record.id),
  );
  const linkedSourceRecord =
    availableCopyFromRecords.find((record) => record.source.toLowerCase() === sourceKey && record.sourceRecordId === sourceId) ??
    selectedSalesInvoiceRecord ??
    selectedSourceRecords[0];
  const isSalesInvoiceSource = linkedSourceRecord?.source === "Sales Invoice" || sourceKey === "sales invoice";
  const workflowReferenceNo = resolveReceiptWorkflowReferenceNo(receiptForm.values.referenceNo, linkedSourceRecord?.sourceNo, sourceNo);
  const sourceInvoiceDiscountRows = salesInvoices.flatMap((invoice) => {
    const linkedById = isSalesInvoiceSource && linkedSourceRecord?.sourceRecordId === invoice.id;
    const linkedByNumber = referenceNumbers.includes(invoice.invoiceNo);
    const partyMatches = !receiptForm.values.partyCode || !invoice.formValues?.vceCode || receiptForm.values.partyCode === invoice.formValues.vceCode;
    if ((!linkedById && (!linkedByNumber || !partyMatches)) || !invoice.formValues) return [];
    const discount = calculateSalesInvoiceTotals(invoice.formValues.lineItems).discount;
    return discount > 0
      ? [{ label: `Source SI ${invoice.invoiceNo} discount (reference)`, value: formatCollectionReceiptAmount(discount) }]
      : [];
  });
  const recordedDiscount = receiptForm.values.discountAmount ?? 0;

  useEffect(() => {
    if (mode !== "add" || !sourceId || !sourceKey || appliedSourceId.current === sourceId) return;
    // A restored draft that is already linked keeps its data; an unlinked draft takes the URL source.
    if (receiptForm.restoredLocalDraftRef.current && receiptForm.values.referenceNo.trim()) {
      appliedSourceId.current = sourceId;
      return;
    }
    const sourceRecord = availableCopyFromRecords.find(
      (record) => record.source.toLowerCase() === sourceKey && record.sourceRecordId === sourceId,
    );
    if (!sourceRecord) return;
    receiptForm.applyCopyFrom([sourceRecord.id]);
    appliedSourceId.current = sourceId;
  }, [availableCopyFromRecords, mode, receiptForm.applyCopyFrom, receiptForm.restoredLocalDraftRef, receiptForm.values.referenceNo, sourceId, sourceKey]);

  if (receiptForm.isNotFound) {
    return notFoundFallback ?? <CollectionReceiptNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <CollectionReceiptActionHeader
          baseHref={baseHref}
          hasDiscardableChanges={receiptForm.hasDiscardableChanges}
          copyFromRecords={availableCopyFromRecords}
          copyFromSources={availableCopyFromSources}
          isCopyFromLoading={fundCopyFrom.isLoading || (activeCopyFromSource === "Cash Advance Refund" ? refundCandidatesQuery.isFetching : billingCopyFrom.loadingSource !== null)}
          onCopyFromSourceOpen={async (source) => {
            setActiveCopyFromSource(source);
            await fundCopyFrom.open(source);
            try {
              if (source === "Cash Advance Refund") {
                const result = await refundCandidatesQuery.refetch();
                if (result.isError) toast.error("Could not load refund records.");
              }
              else if (!copyFromRecords) await billingCopyFrom.loadSource(source);
            } catch (caughtError) {
              toast.error(getApiErrorMessage(caughtError, "Could not load Copy From records."));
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
        {(receiptForm.values.fundId || receiptForm.values.pcfRfCountSheetId) && (
          <p className="rounded-lg border border-darknavy/10 p-3 text-sm text-darknavy">
            {receiptForm.values.fundId ? `${receiptForm.values.fundReturnPurpose === "CLOSURE" ? "Closure" : "Decrease"} fund return` : "Count Sheet settlement"}: {receiptForm.values.referenceNo}. Review the fund account and balancing entries before submitting.
          </p>
        )}
        {/* Cash Advance refunds use the CA process; sales and billing receipts use the shared receipt workflow. */}
        {recordId || receiptForm.values.cashAdvanceRefundId ? <CollectionReceiptProcessTracker
          documentId={recordId}
          copiedSources={isReadonly || !receiptForm.values.cashAdvanceRefundId ? undefined : [{ id: receiptForm.values.cashAdvanceRefundId, no: receiptForm.values.cashAdvanceRefundNo, role: "REFUND" }]}
          receiptNo={receiptForm.values.receiptNo}
          fallback={<ReceiptWorkflowTracker code="CR" label={receiptLabel} receiptNo={receiptForm.values.receiptNo} recordId={recordId} baseHref={baseHref} referenceNo={workflowReferenceNo} />}
        /> : <ReceiptWorkflowTracker code="CR" label={receiptLabel} receiptNo={receiptForm.values.receiptNo} recordId={recordId} baseHref={baseHref} referenceNo={workflowReferenceNo} />}
        <div className="grid min-w-0 gap-4 xl:grid-cols-2">
          <TransactionSection number={1} title={receiptForm.values.fundId || receiptForm.values.pcfRfCountSheetId ? "Payer Information" : "Customer Information"} collapsible>
            <CollectionReceiptDetailsForm
              isSettlementAccountLocked={isFundDebitSettlement}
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
            <CollectionReceiptDetailsForm
              isSettlementAccountLocked={isFundDebitSettlement}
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
        <CollectionReceiptLinkedReferenceTable referenceText="" sourceCashAdvanceNo={receiptForm.values.cashAdvanceRefundNo || (mode === "add" ? sourceCaNo : "")} receiptType="CR" receiptId={recordId} currentDocumentNo={receiptForm.values.receiptNo}
          maxVisibleRows={5}
          number={3 + caSectionOffset}
          collapsible
          rows={referenceNumbers.flatMap((referenceNo) => {
            const record = selectedSourceRecords.find((candidate) => candidate.sourceNo === referenceNo);
            if (!record) return [{ moduleRefNo: referenceNo, sourceModule: sourceKey === "sales invoice" ? "Sales Invoice" : sourceKey === "service invoice" ? "Service Invoice" : sourceKey === "billing invoice" ? "Billing Invoice" : "Billing" }];
            return [
              ...(["Sales Invoice", "Service Invoice"].includes(record.source) ? (record.sourceReferences ?? []).map((reference) => ({
                moduleRefNo: reference.moduleRefNo, sourceModule: reference.sourceModule,
                referenceDate: reference.referenceDate, href: getSalesInvoiceSourceHref(reference),
              })) : []),
              {
                moduleRefNo: record.sourceNo, sourceModule: record.source, referenceDate: record.documentDate,
                href: record.sourceRecordId ? `${record.source === "Sales Invoice" ? SalesInvoiceHref : record.source === "Service Invoice" ? ServiceInvoiceHref : record.source === "Billing Invoice" ? BillingInvoiceHref : BillingHref}/view/${record.sourceRecordId}` : undefined,
              },
            ];
          })}
        />
        <TransactionSection number={4 + caSectionOffset} title="Collection Details" collapsible flush className="overflow-hidden">
          <CollectionReceiptEntries
            entryView="collection"
            formPartyCode={receiptForm.values.partyCode}
            formPartyName={receiptForm.values.customerName}
            isCopyLocked={isReceiptCopyLocked(receiptForm.values)}
            isReadonly={isReadonly}
            isMultiCheckNumber={Boolean(receiptForm.values.isMultiCheckNumber) && (paymentTypeOptions.find((option) => option.value === receiptForm.values.paymentId)?.label === "Check" || paymentTypeOptions.find((option) => option.value === receiptForm.values.paymentId)?.label === "Debit Memo" || /check|debit memo/i.test(receiptForm.values.paymentType))}
            rows={receiptForm.values.lineEntries}
            onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
            onRowsChange={receiptForm.updateLineEntries}
          />
        </TransactionSection>
        <TransactionTotalsSummary
          customizationKey="collection-receipt:visible-totals:v2"
          className="[&_dt]:text-black [&_dd]:text-black"
          number={5 + caSectionOffset}
          title="Collection Receipt Totals"
          rows={[
            { label: "Subtotal (Gross Amount)", value: formatCollectionReceiptAmount(receiptTotals.grossReceipt) },
            ...(recordedDiscount > 0
              ? [{ label: "Receipt discount (recorded)", value: formatCollectionReceiptAmount(recordedDiscount) }]
              : sourceInvoiceDiscountRows),
            { label: "Net of Value Added Tax", value: formatCollectionReceiptAmount(receiptTotals.grossReceipt - receiptTotals.vat) },
            { label: "Output Value Added Tax", value: formatCollectionReceiptAmount(receiptTotals.vat) },
            { label: "Less: Creditable Withholding Tax", value: formatCollectionReceiptAmount(-receiptTotals.ewt) },
          ]}
          totalLabel="Total Amount Received"
          totalValue={formatCollectionReceiptAmount(receiptTotals.grossReceipt - receiptTotals.ewt)}
        />
        {receiptTotals.grossReceipt > 0 && receiptForm.values.paymentType && !settlementAccount.accountCode &&
          !(isCashPayment && (cashAccountsQuery.isLoading || cashPostingAccountsQuery.isLoading)) ? (
            <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {isBankPayment
                ? "Select a bank with an account code in Receipt Information."
                : "Set up an active Cash on Hand posting account for this company."}
            </p>
          ) : null}
        <SalesDocumentSupportSections
          moduleCode="CR"
          number={6 + caSectionOffset}
          moduleName={receiptLabel}
          apiPath="/cash-receipts/collection-receipt"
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
              moduleCode="CR"
              uploadTitle={`Upload ${receiptLabel} Documents`}
              onAttachmentsChange={(attachments) => receiptForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>

      <AppDialog
        isOpen={receiptForm.pendingSaveAsDraft !== null}
        isPending={receiptForm.isSubmitting}
        title={receiptForm.pendingSaveAsDraft ? `Save ${receiptLabel} as Draft?` : mode === "edit" ? "Save changes?" : `Save ${receiptLabel}?`}
        description={receiptForm.pendingSaveAsDraft ? "Save this receipt in Draft status?" : approvalMessage ?? "It is submitted for approval, or posted when no approval is required."}
        confirmLabel={receiptForm.pendingSaveAsDraft ? "Save as Draft" : mode === "edit" ? "Update" : "Save"}
        pendingLabel="Saving..."
        iconTone="question"
        tone="success"
        onCancel={receiptForm.closeSaveDialog}
        onConfirm={() => receiptForm.confirmSubmit()}
        secondaryAction={completesOnSave ? { label: "Save and Approve", onClick: () => receiptForm.confirmSubmit(true) } : undefined}
      />

      <CollectionReceiptReportPreview
        isOpen={isReportPreviewOpen}
        values={receiptForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
      />

      <PaymentTypeDrawer
        isOpen={!isReadonly && isPaymentTypeDrawerOpen}
        mode="add"
        onClose={() => setIsPaymentTypeDrawerOpen(false)}
      />
      <BankAccountsDrawer
        isOpen={!isReadonly && isBankDrawerOpen}
        mode="add"
        onClose={() => setIsBankDrawerOpen(false)}
        onSaved={(bank) => {
          receiptForm.updateField("fromBank", bank.id);
          receiptForm.updateField("fromAccountNo", bank.accountNumber);
          receiptForm.updateField("bankName", bank.bankName);
          if (!isFundDebitSettlement) {
            receiptForm.updateField("settlementAccountCode", bank.accountCode);
            receiptForm.updateField("settlementAccountTitle", bank.accountTitle);
          }
        }}
      />
      <PartiesDrawer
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

function getSalesInvoiceSourceHref(reference: CollectionReceiptSourceReference) {
  if (!reference.sourceRecordId) return undefined;
  const route = {
    DR: DeliveryReceiptHref,
    SO: SalesOrderHref,
    SQ: SalesQuotationHref,
    SQS: SalesQuotationServicesHref,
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

function CollectionReceiptLinkedReferenceTable({
  referenceText,
  sourceCashAdvanceNo,
  sourceDocument,
  receiptType,
  receiptId,
  currentDocumentNo,
  rows,
  emptyState,
  ...props
}: ComponentProps<typeof ModuleReferenceTable> & Omit<CollectionReceiptLinkedReferenceOptions, "rows">) {
  const { mergedRows, isLoading, isError, hasLinkedRows, hasCashAdvanceSource, retry } = useCollectionReceiptLinkedReferences({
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
          emptyState={mergedRows.length === 0 ? emptyState : undefined}
          rows={mergedRows}
          showAmount={hasLinkedRows || props.showAmount}
        />
      ) : null}
    </>
  );
}

/** A receipt filled by Copy From: its lines carry the source reference (saved with the receipt). */
function isReceiptCopyLocked(values: { cashAdvanceRefundNo?: string; lineEntries: Array<{ referenceNo?: string; accountId?: string; collectionType?: string }> }) {
  return Boolean(values.cashAdvanceRefundNo?.trim()) ||
    values.lineEntries.some((line) => Boolean(line.referenceNo?.trim()) && Boolean(line.accountId?.trim() || line.collectionType?.trim()));
}
