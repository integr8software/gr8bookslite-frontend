"use client";
import { useJournalVoucherPaymentSource } from "@/app/src/products/accounting/hooks/general-journal/journal-voucher/useJournalVoucherPaymentSource";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";

import { useCashAdvanceWorkflowSource } from "@/app/src/products/accounting/hooks/cash-disbursement/shared/useCashAdvanceWorkflowSource";
import { CashAdvanceWorkflowTracker } from "@/app/src/products/accounting/ui/cash-disbursement/shared/CashAdvanceWorkflowTracker";
import { MultiCurrencyCatalog } from "@/app/src/products/accounting/data/system-administration/multi-currency-setup/MultiCurrencySetupData";
import { WorkspaceAuditLogsHref } from "@/app/src/platform/workspace/constants/audit-logs/WorkspaceAuditLogConstants";
import { useJournalVoucherLookups } from "@/app/src/products/accounting/hooks/general-journal/journal-voucher/useJournalVoucher";
import { useJournalVoucherFormPage } from "@/app/src/products/accounting/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import { useTransactionAuditTrail } from "@/app/src/shared/hooks/audit-logs/useTransactionAuditTrail";
import { usePartyManagementStore } from "@/app/src/products/accounting/hooks/party-management/usePartyManagement";
import type { PartyInformationRecord } from "@/app/src/products/accounting/types/party-management/PartyManagementTypes";
import {
  applyJournalVoucherLinePartyTaxDefaults,
  JournalVoucherAccountingEntryTable,
} from "@/app/src/products/accounting/ui/general-journal/journal-voucher/entries/JournalVoucherAccountingEntryTable";
import { JournalVoucherActionHeader } from "@/app/src/products/accounting/ui/general-journal/journal-voucher/action/JournalVoucherActionHeader";
import { JournalVoucherNotFound } from "@/app/src/products/accounting/ui/general-journal/journal-voucher/action/JournalVoucherNotFound";
import { openJournalVoucherPdf } from "@/app/src/products/accounting/ui/general-journal/journal-voucher/reports/JournalVoucherPdf";
import { JournalVoucherReportPreview } from "@/app/src/products/accounting/ui/general-journal/journal-voucher/reports/JournalVoucherReportPreview";
import { getPartyDisplayName } from "@/app/src/products/accounting/data/party-management/PartyManagementData";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppDialog } from "@/app/src/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@/app/src/shared/ui/form-controls/AppLimitedTextarea";
import { PartyManagementDrawer } from "@/app/src/products/accounting/ui/party-management/dialogs/PartyManagementDrawer";
import { ModuleApprovalAuditPanel } from "@/app/src/products/accounting/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionTextField,
} from "@/app/src/products/accounting/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@/app/src/shared/utils/number.util";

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
  const status = page.values.status;
  const approvalHistory = [
    {
      label: "Voucher created",
      detail: "Journal voucher was created.",
      completed: Boolean(page.existingRecord),
      active: !page.existingRecord,
    },
    {
      label: status === "Draft" ? "Submit for approval" : "Submitted for approval",
      detail: status === "Draft" ? "Waiting for submission." : "Voucher entered the approval workflow.",
      completed: status !== "Draft",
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

        <div className="grid min-w-0 gap-5 xl:grid-cols-2">
          <TransactionSection number={1} title="General Information" flush collapsible>
            <div className="transaction-compact-fields grid min-w-0 gap-2.5 p-4 sm:grid-cols-2 sm:p-5">
              <TransactionField controlId="journal-voucher-currencyType" label="Currency" error={page.errors.currencyType}>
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
              <TransactionField controlId="journal-voucher-currencyRate" label="Exchange Rate" error={page.errors.currencyRate}>
                <input
                  id="journal-voucher-currencyRate"
                  className={`${TransactionFieldClassName} text-right tabular-nums${page.isReadonly || page.isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
                  disabled={page.isReadonly || page.isExchangeRateLoading}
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
              <div className="sm:col-span-2">
                <TransactionField label="Remarks" error={page.errors.remarks}>
                  <AppLimitedTextarea
                    className={`${TransactionFieldClassName} min-h-24 max-w-full resize py-3`}
                    disabled={page.isReadonly}
                    name="remarks"
                    value={page.values.remarks}
                    onChange={page.handleInputChange}
                    placeholder="Optional Remarks"
                  />
                </TransactionField>
              </div>
            </div>
          </TransactionSection>

          <TransactionSection number={2} title="Voucher Information" flush collapsible>
            <div className="transaction-compact-fields grid min-w-0 gap-2.5 p-4 md:grid-cols-2 sm:p-5">
              <TransactionTextField
                label="JV No"
                name="transactionNo"
                value={page.values.transactionNo}
                error={page.errors.transactionNo}
                isReadonly={page.isReadonly || page.isTransactionNumberReadonly}
                isRequired
                onValueChange={(value) => page.updateHeaderField("transactionNo", value)}
              />
              <TransactionTextField
                label="JV Date"
                name="documentDate"
                type="date"
                value={page.values.documentDate}
                error={page.errors.documentDate}
                isReadonly={page.isReadonly}
                isRequired
                onValueChange={(value) => page.updateHeaderField("documentDate", value)}
              />
              <TransactionTextField
                label="Status"
                value={page.values.status}
                error={page.errors.status}
                isReadonly
                onValueChange={() => undefined}
              />
            </div>
          </TransactionSection>
        </div>

        <JournalVoucherAccountingEntryTable canAddPartyName={partyStore.permissions.canCreate} onAddPartyName={setPartyAddLineId} page={page} />

        <TransactionSection number={4} title="Attachments, Approval & Audit" flush collapsible>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            currentApprover={status === "For Approval" ? "Pending approver" : "-"}
            approvalLevel="Level 1"
            remarks={page.values.remarks}
            approvalHistory={approvalHistory}
            auditTrail={audit.timeline}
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
