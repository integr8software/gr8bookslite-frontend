"use client";
import { useFundDocumentCopyFrom } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundDocumentCopyFrom";
import { useFundReturnDeepLink } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundReturnDeepLink";
import { useFundDebitSettlement } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundDebitSettlement";
import { FundReturnCopySource, FundSettlementCopySource } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundDocumentCopyFromData";


import type { OfficialReceiptModuleConfig } from "@gr8books/frontend/products/books/types/cash-receipts/official-receipt/OfficialReceiptTypes";

import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useApprovalSubmissionPreview } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";

import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { fetchCashAdvanceSettlementCandidates, mapCashAdvanceRefundCopyRecord } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { JournalVoucherCopyFromSource } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherCopyFromData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useServiceInvoiceReceiptCopy } from "@gr8books/frontend/products/books/hooks/cash-receipts/official-receipt/useServiceInvoiceReceiptCopy";
import { ReceiptWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/ReceiptWorkflowTracker";
import { useReceiptSalesInvoiceReferenceRows } from "@gr8books/frontend/products/books/hooks/cash-receipts/official-receipt/useReceiptSalesInvoiceReferenceRows";
import { getSalesInvoiceReceiptCopyError, SalesInvoiceReceiptCopyLabel, SalesInvoiceReceiptSource, useSalesInvoiceReceiptCopy } from "@gr8books/frontend/products/books/hooks/cash-receipts/official-receipt/useSalesInvoiceReceiptCopy";
import {
  useOfficialReceiptCurrency,
  useOfficialReceiptActionForm,
} from "@gr8books/frontend/products/books/hooks/cash-receipts/official-receipt/useOfficialReceipt";

import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/official-receipt/OfficialReceiptConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentType";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { useCashVoucherDefaultAccounts } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherDefaultAccounts";
import type {
  OfficialReceiptActionMode,
  OfficialReceiptCopyFromRecord,
  OfficialReceiptLinkedReferenceOptions,
} from "@gr8books/frontend/products/books/types/cash-receipts/official-receipt/OfficialReceiptTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-setup/payment-methods/PaymentTypeTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { OfficialReceiptActionHeader } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/form/OfficialReceiptActionHeader";
import { OfficialReceiptDetailsForm } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/form/OfficialReceiptDetailsForm";
import { OfficialReceiptEntries } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/entries/OfficialReceiptEntries";
import { calculateOfficialReceiptTotals, formatOfficialReceiptAmount } from "@gr8books/frontend/products/books/data/cash-receipts/official-receipt/OfficialReceiptData";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { OfficialReceiptNotFound } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/overview/OfficialReceiptNotFound";
import { OfficialReceiptReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/reports/OfficialReceiptReportPreview";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/payment-methods/PaymentTypeDrawer";
import { BankAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { useCashAdvanceReturnSummary } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceReturnSummary";
import { CashAdvanceReturnSummarySection } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/settlement/CashAdvanceReturnSummarySection";

import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";

import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { OfficialReceiptProcessTracker } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/form/OfficialReceiptProcessTracker";
import { useOfficialReceiptLinkedReferences } from "@gr8books/frontend/products/books/hooks/cash-receipts/official-receipt/useOfficialReceiptWorkflowSources";
import { getCashPaymentType, isCashPaymentClassification } from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";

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

export function OfficialReceiptActionPage<TReceipt>(props: OfficialReceiptActionPageProps<TReceipt> = {}) {
  return <Suspense fallback={null}><OfficialReceiptActionInner {...props} /></Suspense>;
}

function OfficialReceiptActionInner<TReceipt>({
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
  const searchParams = useSearchParams();
  const sourceCaNo = searchParams.get("sourceCaNo") ?? (searchParams.get("assistantSourceCode") === "CA" ? searchParams.get("assistantSourceNo") ?? "" : "");
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const autoCopiedRefundRef = useRef("");
  const appliedServiceInvoiceRef = useRef<string | null>(null);
  const [activeCopyFromSource, setActiveCopyFromSource] = useState<string | null>(null);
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
  const refundCandidatesQuery = useQuery({
    queryKey: CashAdvanceQueryKeys.settlementCandidates("REFUND", activeCompanyId, activeBranchId, "OR"),
    queryFn: () => fetchCashAdvanceSettlementCandidates("REFUND", activeBranchId, "OR"),
    enabled: activeCompanyId !== null && activeBranchId !== null && mode === "add" && Boolean(sourceCaNo),
  });
  const fundCopyFrom = useFundDocumentCopyFrom();
  const paymentTypeRecords = usePaymentTypeStore((state) => state.paymentTypes);
  const refundCopyRecords = useMemo(() => {
    const cashPaymentType = getCashPaymentType(paymentTypeRecords);
    return (refundCandidatesQuery.data ?? []).map((candidate) => mapCashAdvanceRefundCopyRecord(candidate, cashPaymentType));
  }, [paymentTypeRecords, refundCandidatesQuery.data]);
  const availableCopyFromRecords = [...(copyFromRecords ?? []).filter((record) => record.source !== JournalVoucherCopyFromSource), ...fundCopyFrom.records, ...refundCopyRecords, ...(serviceInvoiceSource.copyRecord ? [serviceInvoiceSource.copyRecord] : []), ...(salesInvoiceSource.copyRecord ? [salesInvoiceSource.copyRecord] : [])];
  const copyFromSourcesWithSettlement = [...(copyFromSources ?? []).filter((source) => source !== JournalVoucherCopyFromSource), FundReturnCopySource, FundSettlementCopySource, "Cash Advance Refund", ...(serviceInvoiceSource.copyRecord ? ["Service Invoice"] : []), ...(salesInvoiceSource.copyRecord ? [SalesInvoiceReceiptCopyLabel] : [])];
  // Add mode has no recordId until navigation; without the saved id the refetched CA settlement counts this receipt twice (flashes Over-Returned).
  const [savedReceiptId, setSavedReceiptId] = useState<string>();
  const receiptForm = useOfficialReceiptActionForm(
    mode,
    recordId,
    (savedReceipt) => {
      setSavedReceiptId(savedReceipt.id);
      if (savedReceipt.status === "For Approval") {
        showApprovalRequiredToast({
          moduleCode: "OR", moduleLabel: receiptLabel, documentNo: savedReceipt.transactionNo || savedReceipt.receiptNo, referenceId: savedReceipt.id,
          returnTo: `${baseHref}/view/${savedReceipt.id}`, navigate: router.push,
        });
      }
      router.replace(`${baseHref}/view/${savedReceipt.id}`);
    },
    {
      api,
      copyFromRecords: availableCopyFromRecords,
      receiptLabel,
      storageKey,
    },
  );
  useFundReturnDeepLink(mode === "add", fundCopyFrom, receiptForm.applyCopyFrom);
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
  const receiptCurrency = useOfficialReceiptCurrency(mode, receiptForm.values.currency, receiptForm.updateField);
  const receiptTotals = useMemo(() => calculateOfficialReceiptTotals(receiptForm.values.lineEntries), [receiptForm.values.lineEntries]);
  const { message: approvalMessage, completesOnSave } = useApprovalSubmissionPreview({
    moduleCode: "OR", amount: receiptTotals.grossReceipt, enabled: receiptForm.pendingSaveAsDraft === false, documentLabel: receiptLabel.toLowerCase(), completedVerb: "post",
  });
  const cashAdvanceReturn = useCashAdvanceReturnSummary({
    sourceCashAdvanceNo: receiptForm.values.cashAdvanceRefundNo || (mode === "add" ? sourceCaNo : ""),
    receiptType: "OR",
    receiptId: recordId ?? savedReceiptId,
    currentReturn: receiptTotals.grossReceipt - receiptTotals.ewt,
  });
  const caSectionOffset = cashAdvanceReturn.hasSource ? 1 : 0;
  const paymentTypeStore = usePaymentTypeStore();
  const bankStore = useBankAccountsStore();
  const cashAccountsQuery = useCashVoucherDefaultAccounts();
  const selectedSettlementBank = bankStore.banks.find((bank) => bank.id === receiptForm.values.fromBank);
  const isCashPayment = isCashPaymentClassification(
    paymentTypeStore.paymentTypes.find((record) => record.id === receiptForm.values.paymentId)?.type ?? receiptForm.values.paymentClassification,
  );
  const isFundDebitSettlement = useFundDebitSettlement(receiptForm.values.pcfRfCountSheetId, receiptForm.values.settlementAccountCode);
  const resolvedSettlementAccount = isFundDebitSettlement ? { accountCode: receiptForm.values.settlementAccountCode ?? "", accountTitle: receiptForm.values.settlementAccountTitle ?? "" } : isCashPayment ? cashAccountsQuery.data?.defaultCashAccount : selectedSettlementBank;
  const settlementAccount = useMemo(() => ({
    accountCode: resolvedSettlementAccount?.accountCode ?? receiptForm.values.settlementAccountCode ?? "",
    accountTitle: resolvedSettlementAccount?.accountTitle ?? receiptForm.values.settlementAccountTitle ?? "",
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
  const partyStore = usePartiesStore();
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
          hasDiscardableChanges={receiptForm.hasDiscardableChanges}
          copyFromRecords={availableCopyFromRecords}
          copyFromSources={copyFromSourcesWithSettlement}
          isCopyFromLoading={fundCopyFrom.isLoading || activeCopyFromSource === "Cash Advance Refund" && refundCandidatesQuery.isFetching}
          onCopyFromSourceOpen={async (source) => {
            setActiveCopyFromSource(source);
            await fundCopyFrom.open(source);
            if (source !== "Cash Advance Refund") return;
            const result = await refundCandidatesQuery.refetch();
            if (result.isError) toast.error("Could not load refund records.");
          }}
          mode={mode}
          receiptLabel={receiptLabel}
          values={receiptForm.values}
          onCopyFrom={receiptForm.applyCopyFrom}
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
        {/* Cash Advance refunds use the CA process; other receipts use the shared receipt workflow. */}
        {recordId || receiptForm.values.cashAdvanceRefundId ? <OfficialReceiptProcessTracker
          documentId={recordId}
          receiptNo={receiptForm.values.receiptNo}
          copiedSources={isReadonly || !receiptForm.values.cashAdvanceRefundId ? undefined : [{ id: receiptForm.values.cashAdvanceRefundId, no: receiptForm.values.cashAdvanceRefundNo, role: "REFUND" }]}
          fallback={<ReceiptWorkflowTracker code="OR" label={receiptLabel} receiptNo={receiptForm.values.receiptNo} recordId={recordId} baseHref={baseHref} referenceNo={receiptForm.values.referenceNo} sourceSalesInvoiceId={sourceSalesInvoiceId} />}
        /> : <ReceiptWorkflowTracker code="OR" label={receiptLabel} receiptNo={receiptForm.values.receiptNo} recordId={recordId} baseHref={baseHref} referenceNo={receiptForm.values.referenceNo} sourceSalesInvoiceId={sourceSalesInvoiceId} />}
        <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
          <TransactionSection number={1} title={receiptForm.values.fundId || receiptForm.values.pcfRfCountSheetId ? "Payer Information" : "Customer Information"} collapsible>
            <OfficialReceiptDetailsForm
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
            <OfficialReceiptDetailsForm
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
        <OfficialReceiptLinkedReferenceTable referenceText="" sourceCashAdvanceNo={receiptForm.values.cashAdvanceRefundNo || (mode === "add" ? sourceCaNo : "")} receiptType="OR" receiptId={recordId} currentDocumentNo={receiptForm.values.receiptNo}
          number={3 + caSectionOffset}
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
        <TransactionSection number={4 + caSectionOffset} title="Collection Details" collapsible flush className="overflow-hidden">
          <OfficialReceiptEntries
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
          customizationKey="official-receipt:visible-totals:v2"
          className="[&_dt]:text-black [&_dd]:text-black"
          number={5 + caSectionOffset}
          title="Official Receipt Totals"
          rows={[
            { label: "Subtotal (Gross Amount)", value: formatOfficialReceiptAmount(receiptTotals.grossReceipt) },
            { label: "Net of Value Added Tax", value: formatOfficialReceiptAmount(receiptTotals.grossReceipt - receiptTotals.vat) },
            { label: "Output Value Added Tax", value: formatOfficialReceiptAmount(receiptTotals.vat) },
            { label: "Less: Creditable Withholding Tax", value: `− ${formatOfficialReceiptAmount(receiptTotals.ewt)}` },
          ]}
          totalLabel="Total Amount Received"
          totalValue={formatOfficialReceiptAmount(receiptTotals.grossReceipt - receiptTotals.ewt)}
        />
        <TransactionSection number={6 + caSectionOffset} title="Accounting Entries" collapsible flush className="overflow-hidden">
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
          moduleCode="OR"
          number={7 + caSectionOffset}
          moduleName={receiptLabel}
          apiPath="/cash-receipts/official-receipt"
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

      <OfficialReceiptReportPreview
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

function OfficialReceiptLinkedReferenceTable({
  referenceText,
  sourceCashAdvanceNo,
  sourceDocument,
  receiptType,
  receiptId,
  currentDocumentNo,
  rows,
  emptyState,
  ...props
}: ComponentProps<typeof ModuleReferenceTable> & Omit<OfficialReceiptLinkedReferenceOptions, "rows">) {
  const { mergedRows, isLoading, isError, hasLinkedRows, hasCashAdvanceSource, retry } = useOfficialReceiptLinkedReferences({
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
