"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { fetchCashVoucherById, fetchCashVoucherList } from "@/app/src/services/modules/cash-disbursement/cash-voucher/CashVoucherApi";
import { fetchDisbursementVoucherById, fetchDisbursementVoucherList } from "@/app/src/services/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherApi";
import { useCashAdvanceWorkflowSource } from "@/app/src/hooks/modules/cash-disbursement/shared/useCashAdvanceWorkflowSource";
import { CashAdvanceWorkflowTracker } from "@/app/src/ui/modules/cash-disbursement/shared/CashAdvanceWorkflowTracker";
import { MultiCurrencyCatalog } from "@/app/src/data/modules/system-administration/multi-currency-setup/MultiCurrencySetupData";
import { WorkspaceAuditLogsHref } from "@/app/src/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useJournalVoucherLookups } from "@/app/src/hooks/modules/general-journal/journal-voucher/useJournalVoucher";
import { useJournalVoucherFormPage } from "@/app/src/hooks/modules/general-journal/journal-voucher/useJournalVoucherFormPage";
import { useTransactionAuditTrail } from "@/app/src/hooks/shared/audit-logs/useTransactionAuditTrail";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import {
  applyJournalVoucherLinePartyTaxDefaults,
  JournalVoucherAccountingEntryTable,
} from "@/app/src/ui/modules/general-journal/journal-voucher/entries/JournalVoucherAccountingEntryTable";
import { JournalVoucherActionHeader } from "@/app/src/ui/modules/general-journal/journal-voucher/action/JournalVoucherActionHeader";
import { JournalVoucherNotFound } from "@/app/src/ui/modules/general-journal/journal-voucher/action/JournalVoucherNotFound";
import { openJournalVoucherPdf } from "@/app/src/ui/modules/general-journal/journal-voucher/reports/JournalVoucherPdf";
import { JournalVoucherReportPreview } from "@/app/src/ui/modules/general-journal/journal-voucher/reports/JournalVoucherReportPreview";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionTextField,
} from "@/app/src/ui/shared/transaction-setup/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@/app/src/utils/number.util";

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
  const paymentSource = useQuery({
    queryKey: ["cash-advance-workflow", "journal-source", activeCompanyId, activeBranchId, sourceKind, sourceId, sourceNo],
    enabled: activeCompanyId !== null && (sourceKind === "CV" || sourceKind === "DV") && Boolean(sourceId || sourceNo),
    queryFn: async () => {
      if (sourceKind === "CV") {
        const voucher = sourceId ? await fetchCashVoucherById(sourceId) :
          (await fetchCashVoucherList({ branchUnitId: activeBranchId ?? undefined, search: sourceNo, limit: 100 })).data
            .find((candidate) => candidate.voucherNo.toLowerCase() === sourceNo.toLowerCase());
        return voucher ? { id: voucher.id, no: voucher.voucherNo, kind: "CV" as const, referenceNo: voucher.voucherReferenceNo } : null;
      }
      const voucher = sourceId ? await fetchDisbursementVoucherById(sourceId) :
        (await fetchDisbursementVoucherList({ branchUnitId: activeBranchId ?? undefined, search: sourceNo, limit: 100 })).data
          .find((candidate) => candidate.voucherNo.toLowerCase() === sourceNo.toLowerCase());
      return voucher ? { id: voucher.id, no: voucher.voucherNo, kind: "DV" as const, referenceNo: voucher.voucherReferenceNo } : null;
    },
  });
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
        {cashAdvanceSource.data ? (
          <CashAdvanceWorkflowTracker
            currentStep="JV"
            cashAdvance={cashAdvanceSource.data}
            payment={paymentSource.data ?? undefined}
            journalVoucher={{ id: page.existingRecord?.id, no: page.values.transactionNo }}
          />
        ) : null}

        <div className="grid min-w-0 gap-5 xl:grid-cols-2">
          <ModuleSection number={1} title="General Information" flush collapsible>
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
          </ModuleSection>

          <ModuleSection number={2} title="Voucher Information" flush collapsible>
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
          </ModuleSection>
        </div>

        <JournalVoucherAccountingEntryTable canAddPartyName={partyStore.permissions.canCreate} onAddPartyName={setPartyAddLineId} page={page} />

        <ModuleSection number={4} title="Attachments, Approval & Audit" flush collapsible>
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
        </ModuleSection>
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
