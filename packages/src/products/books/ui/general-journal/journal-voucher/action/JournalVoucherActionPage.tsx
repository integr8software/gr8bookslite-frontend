"use client";
import { useJournalVoucherPaymentSource } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherPaymentSource";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

import { useCashAdvanceWorkflowSource } from "@gr8books/frontend/products/books/hooks/cash-disbursement/shared/useCashAdvanceWorkflowSource";
import { CashAdvanceWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashAdvanceWorkflowTracker";
import { CashDisbursementTotalsSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashDisbursementTotalsSection";
import { MultiCurrencyCatalog } from "@gr8books/frontend/products/books/data/system-administration/multi-currency-setup/MultiCurrencySetupData";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useJournalVoucherLookups } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucher";
import { useJournalVoucherFormPage } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import { useTransactionAuditTrail } from "@gr8books/frontend/shared/hooks/audit-logs/useTransactionAuditTrail";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import {
  applyJournalVoucherLinePartyTaxDefaults,
  JournalVoucherAccountingEntryTable,
} from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/entries/JournalVoucherAccountingEntryTable";
import { JournalVoucherDetailEntryTable } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/entries/JournalVoucherDetailEntryTable";
import { JournalVoucherActionHeader } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/action/JournalVoucherActionHeader";
import { JournalVoucherNotFound } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/action/JournalVoucherNotFound";
import { openJournalVoucherPdf } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/reports/JournalVoucherPdf";
import { JournalVoucherReportPreview } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/reports/JournalVoucherReportPreview";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";

export function JournalVoucherActionPage() {
  return <Suspense fallback={null}><JournalVoucherActionInner /></Suspense>;
}

function JournalVoucherActionInner() {
  const page = useJournalVoucherFormPage();
  const searchParams = useSearchParams();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const copiedSource = page.values.sourceDetails.find((detail) => detail.source === "CV" || detail.source === "DV");
  const sourceKind = searchParams.get("sourceVoucherKind") || copiedSource?.source;
  const sourceId = searchParams.get("sourceVoucherId") ?? "";
  const sourceNo = searchParams.get("sourceVoucherNo") || copiedSource?.voucherNo || "";
  const paymentSource = useJournalVoucherPaymentSource(activeCompanyId, activeBranchId, sourceKind, sourceId, sourceNo);
  const cashAdvanceSource = useCashAdvanceWorkflowSource(paymentSource.data?.referenceNo ?? "");
  const partyStore = usePartyManagementStore();
  const journalVoucherLookups = useJournalVoucherLookups();
  const [partyAddLineId, setPartyAddLineId] = useState<string | null>(null);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [currencyRateInput, setCurrencyRateInput] = useState(() => formatExchangeRateDisplay(page.values.currencyRate));
  const isCurrencyRateFocusedRef = useRef(false);
  const currencyOptions = useMemo(() => createJournalVoucherCurrencyDropdownOptions(), []);
  const taxCodes = useMemo(() => journalVoucherLookups.data?.taxCodes ?? [], [journalVoucherLookups.data?.taxCodes]);
  const audit = useTransactionAuditTrail("Journal Voucher", page.existingRecord?.id);
  const auditTrailHref = `${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Journal Voucher")}&dateRange=all`;
  const status = page.existingRecord ? page.values.status : "Open";
  const approvalHistory = [
    {
      label: "Voucher created",
      detail: "Journal voucher was created.",
      completed: Boolean(page.existingRecord),
      active: !page.existingRecord,
    },
    {
      label: status === "Draft" || status === "Open" ? "Submit for approval" : "Submitted for approval",
      detail: status === "Draft" || status === "Open" ? "Waiting for submission." : "Voucher entered the approval workflow.",
      completed: status !== "Draft" && status !== "Open",
      active: status === "Draft" && Boolean(page.existingRecord),
    },
    {
      label: status === "Posted" ? "Approved" : status === "Disapproved" ? "Disapproved" : status === "Cancelled" ? "Cancelled" : "Approval routing",
      detail: status === "For Approval" ? "Waiting for an approver to be assigned." : `Current transaction status: ${status}.`,
      completed: status === "Posted",
      rejected: status === "Disapproved",
      active: status === "For Approval",
    },
  ];
  const referenceRows = Array.from(
    new Map(
      page.values.sourceDetails.filter((detail) => detail.source === "CV" || detail.source === "DV").map((detail) => [
        `${detail.source}:${detail.voucherNo}`,
        { moduleRefNo: detail.voucherNo, sourceModule: detail.source === "CV" ? "Cash Voucher" : "Disbursement Voucher" },
      ]),
    ).values(),
  );
  const detailTotals = page.values.sourceDetails.reduce((total, detail) => ({
    gross: total.gross + Number(detail.grossAmount ?? 0),
    netOfVat: total.netOfVat + Number(detail.netOfVat ?? 0),
    vat: total.vat + Number(detail.vatAmount ?? 0),
    atc: total.atc + Number(detail.atcAmount ?? 0),
    netDisbursement: total.netDisbursement + Number(detail.netPayableAmount ?? 0),
  }), { gross: 0, netOfVat: 0, vat: 0, atc: 0, netDisbursement: 0 });

  useEffect(() => {
    if (!isCurrencyRateFocusedRef.current) {
      setCurrencyRateInput(formatExchangeRateDisplay(page.values.currencyRate));
    }
  }, [page.values.currencyRate, page.values.currencyType, page.existingRecord?.id]);

  if (page.isRecordLoading) {
    return (
      <section className="rounded-lg border border-darknavy/10 bg-white p-6 text-sm font-medium text-darknavy/60 shadow-sm">
        Loading journal voucher...
      </section>
    );
  }

  if (page.needsRecord && !page.existingRecord) {
    return <JournalVoucherNotFound />;
  }

  function handleCreateParty(record: PartyInformationRecord) {
    if (partyAddLineId) {
      page.updateLine(partyAddLineId, "partyCode", record.partyCodeNo);
      page.updateLine(partyAddLineId, "partyName", getPartyDisplayName(record));
      applyJournalVoucherLinePartyTaxDefaults(page, partyAddLineId, record, taxCodes);
    }

    setPartyAddLineId(null);
  }

  return (
    <>
      <form onSubmit={page.handleSubmit} className="grid gap-5">
        <JournalVoucherActionHeader page={page} onPreview={() => setIsReportPreviewOpen(true)} />
          {Boolean(sourceId || sourceNo) && (paymentSource.isLoading ? <p role="status" className="text-sm text-darknavy/60">Loading source voucher…</p> : paymentSource.isError ? <p role="alert" className="text-sm text-darknavy">Could not load the source voucher. <button type="button" className="underline" onClick={() => void paymentSource.refetch()}>Retry</button></p> : !paymentSource.data ? <p className="text-sm text-darknavy/60">No matching source voucher was found.</p> : null)}
        {cashAdvanceSource.data ? (
          <CashAdvanceWorkflowTracker
            currentStep="JV"
            cashAdvance={cashAdvanceSource.data}
            payment={paymentSource.data ?? undefined}
            journalVoucher={{ id: page.existingRecord?.id, no: page.values.transactionNo }}
          />
        ) : null}

        <div className="grid min-w-0 gap-3 xl:grid-cols-2">
          <TransactionSection number={1} title="General Information" className="transaction-compact-fields @container min-w-0" collapsible>
            <div className="grid min-w-0 content-start gap-2.5 [&>div]:grid-cols-1 @min-[700px]:grid-cols-2 @min-[700px]:[&>div]:grid-cols-[7.5rem_minmax(0,1fr)]">
              <TransactionField compact controlId="journal-voucher-currencyType" label="Currency" error={page.errors.currencyType} isRequired>
                <AppAdvancedDropdown
                  id="journal-voucher-currencyType"
                  className="w-full min-w-0"
                  value={page.values.currencyType}
                  readOnly={page.isReadonly}
                  isClearable={false}
                  menuMinWidth={320}
                  options={currencyOptions}
                  placeholder="Currency"
                  searchPlaceholder="Search Currency"
                  onChange={(value) => page.updateCurrencyType(String(value))}
                />
              </TransactionField>
              <TransactionField compact controlId="journal-voucher-currencyRate" label="Exchange Rate" error={page.errors.currencyRate}>
                <input
                  id="journal-voucher-currencyRate"
                  className={`${TransactionFieldClassName} transaction-exchange-rate text-right tabular-nums${page.isReadonly || page.isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
                  disabled={page.isExchangeRateLoading && !page.isReadonly}
                  inputMode="decimal"
                  onBlur={() => {
                    isCurrencyRateFocusedRef.current = false;
                    page.updateCurrencyRate(currencyRateInput);
                    setCurrencyRateInput(
                      currencyRateInput.trim() === "" ? "" : formatExchangeRateDisplay(currencyRateInput),
                    );
                  }}
                  onChange={(event) => setCurrencyRateInput(formatExchangeRateInput(event.target.value))}
                  onFocus={() => {
                    isCurrencyRateFocusedRef.current = true;
                  }}
                  placeholder="0.00"
                  readOnly={page.isReadonly}
                  type="text"
                  value={currencyRateInput}
                />
              </TransactionField>
              <TransactionField compact controlId="journal-voucher-remarks" label="Remarks" error={page.errors.remarks} className="@min-[700px]:col-span-2">
                <AppLimitedTextarea
                  id="journal-voucher-remarks"
                  className="min-h-20 w-full resize-y"
                  readOnly={page.isReadonly}
                  name="remarks"
                  value={page.values.remarks}
                  onChange={page.handleInputChange}
                  placeholder="Optional Remarks"
                />
              </TransactionField>
            </div>
          </TransactionSection>

          <TransactionSection number={2} title="Voucher Information" className="transaction-compact-fields @container min-w-0" collapsible>
            <div className="grid min-w-0 content-start gap-2.5 [&>div]:grid-cols-1 @min-[700px]:grid-cols-2 @min-[700px]:[&>div]:grid-cols-[7.5rem_minmax(0,1fr)]">
              <TransactionTextField compact
                label="JV No."
                name="transactionNo"
                value={page.values.transactionNo}
                error={page.errors.transactionNo}
                isReadonly={page.isReadonly || page.isTransactionNumberReadonly}
                isRequired
                onValueChange={(value) => page.updateHeaderField("transactionNo", value)}
              />
              <TransactionDateField compact
                label="JV Date"
                value={page.values.documentDate}
                error={page.errors.documentDate}
                isReadonly={page.isReadonly}
                isRequired
                onValueChange={(value) => page.updateHeaderField("documentDate", value)}
              />
              <TransactionField compact controlId="journal-voucher-status" label="Status" error={page.errors.status}>
                <input id="journal-voucher-status" value={status} readOnly className={TransactionFieldClassName} />
              </TransactionField>
            </div>
          </TransactionSection>
        </div>

        <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={referenceRows} number={3} matchDataEntrySizing />
        <JournalVoucherDetailEntryTable details={page.values.sourceDetails} maintenanceTypes={page.maintenanceTypes} taxCodes={taxCodes} page={page} />
        <CashDisbursementTotalsSection
          number={5}
          title="Journal Voucher Totals"
          currency={page.values.currencyType}
          rows={[
            { label: "Gross Amount", amount: detailTotals.gross },
            { label: "Net of VAT", amount: detailTotals.netOfVat },
            { label: "VAT", amount: detailTotals.vat },
            { label: "Withholding Tax (ATC)", amount: detailTotals.atc, deduction: true },
          ]}
          totalLabel="Total Amount"
          totalAmount={detailTotals.netDisbursement}
        />
        <JournalVoucherAccountingEntryTable canAddPartyName={partyStore.permissions.canCreate} onAddPartyName={setPartyAddLineId} page={page} />

        <TransactionSection number={7} title="Attachments, Approval & Audit" flush collapsible>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            isUnsaved={!page.existingRecord}
            currentApprover={status === "For Approval" ? "Pending approver" : "-"}
            approvalLevel="Level 1"
            remarks={page.values.remarks}
            approvalHistory={approvalHistory}
            auditTrail={page.existingRecord ? audit.timeline : [{ label: "Not saved", detail: "Audit events will appear after this voucher is saved.", active: true }]}
            auditTrailTotalCount={audit.total}
            auditTrailHref={auditTrailHref}
            attachments={<p className="text-sm text-darknavy/60">Attachments are not available for Journal Vouchers.</p>}
          />
        </TransactionSection>
      </form>

      <JournalVoucherReportPreview
        isOpen={isReportPreviewOpen}
        values={page.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openJournalVoucherPdf(page.values)}
      />

      <AppDialog
        isOpen={page.isCancelDialogOpen}
        isPending={page.isMutating}
        title="Cancel journal voucher?"
        description={`This will change ${page.existingRecord?.transactionNo ?? "the selected journal voucher"} status to Cancelled.`}
        confirmLabel="Cancel Journal Voucher"
        tone="danger"
        onCancel={() => page.setIsCancelDialogOpen(false)}
        onConfirm={page.handleConfirmCancelVoucher}
      />

      <PartyManagementDrawer
        isOpen={!page.isReadonly && partyAddLineId !== null}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        title="Add Party Name"
        onAddRecord={partyStore.addRecord}
        onClose={() => setPartyAddLineId(null)}
        onCreateParty={handleCreateParty}
      />
    </>
  );
}

function createJournalVoucherCurrencyOptions() {
  return MultiCurrencyCatalog.filter((currency) => currency.isEnabled);
}

function createJournalVoucherCurrencyDropdownOptions(): AppAdvancedDropdownOption[] {
  return createJournalVoucherCurrencyOptions().map((currency) => ({
    label: currency.isDefault ? `${currency.name} | Default` : currency.name,
    name: currency.code,
    value: currency.code,
  }));
}
