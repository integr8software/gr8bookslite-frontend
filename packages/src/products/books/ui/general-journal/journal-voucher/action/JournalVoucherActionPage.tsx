"use client";
import { useJournalVoucherPaymentSource } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherPaymentSource";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

import { useCashAdvanceWorkflowSource } from "@gr8books/frontend/products/books/hooks/cash-disbursement/shared/useCashAdvanceWorkflowSource";
import { CashAdvanceWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashAdvanceWorkflowTracker";
import { CashDisbursementTotalsSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashDisbursementTotalsSection";
import { CashAdvanceSettlementActions } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceReleaseSection";
import { fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { getJournalVoucherDetailTotals } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { MultiCurrencyCatalog } from "@gr8books/frontend/products/books/data/system-administration/multi-currency-setup/MultiCurrencySetupData";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useJournalVoucherLookups } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucher";
import { useJournalVoucherFormPage } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import { useTransactionAuditTrail } from "@gr8books/frontend/shared/hooks/audit-logs/useTransactionAuditTrail";
import { GetApprovalTransactionHistory, GetApprovalTransactions } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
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
import { useModuleFieldVisibility } from "@gr8books/frontend/shared/hooks/field-management/useCurrentModuleFieldManagement";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";
import { CashAdvanceLinkedReferenceTable as ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashAdvanceLinkedReferenceTable";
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
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const copiedSource = page.values.sourceDetails.find((detail) => detail.source === "CV" || detail.source === "DV");
  const sourceKind = page.existingRecord?.cvId ? "CV" : page.existingRecord?.dvId ? "DV" : searchParams.get("sourceVoucherKind") || copiedSource?.source;
  const sourceId = page.existingRecord ? page.existingRecord.cvId || page.existingRecord.dvId || "" : searchParams.get("sourceVoucherId") ?? "";
  const sourceNo = page.existingRecord ? "" : searchParams.get("sourceVoucherNo") || copiedSource?.voucherNo || "";
  const paymentSource = useJournalVoucherPaymentSource(activeCompanyId, activeBranchId, sourceKind, sourceId, sourceNo);
  const cashAdvanceSource = useCashAdvanceWorkflowSource(paymentSource.data?.referenceNo ?? "", "", page.existingRecord ? { type: "JV", id: page.existingRecord.id } : paymentSource.data ? { type: paymentSource.data.kind, id: paymentSource.data.id } : undefined);
  const cashAdvanceId = cashAdvanceSource.data?.id;
  const cashAdvanceSettlement = useQuery({
    queryKey: CashAdvanceQueryKeys.settlement(cashAdvanceId ?? ""),
    queryFn: cashAdvanceId ? () => fetchCashAdvanceSettlement(cashAdvanceId) : skipToken,
    enabled: Boolean(cashAdvanceSource.data?.id && page.isReadonly && page.values.status === "Posted"),
    refetchOnMount: "always",
  });
  const partyStore = usePartyManagementStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const disbursementTypeStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const journalVoucherLookups = useJournalVoucherLookups();
  const showRemarks = useModuleFieldVisibility(["Remarks"]);
  const [partyAddTarget, setPartyAddTarget] = useState<{ kind: "detail" | "line"; id: string } | null>(null);
  const [responsibilityCenterAddTarget, setResponsibilityCenterAddTarget] = useState<{ kind: "detail" | "line"; id: string } | null>(null);
  const [disbursementTypeAddTarget, setDisbursementTypeAddTarget] = useState<string | null>(null);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [currencyRateInput, setCurrencyRateInput] = useState(() => formatExchangeRateDisplay(page.values.currencyRate));
  const isCurrencyRateFocusedRef = useRef(false);
  const currencyOptions = useMemo(() => createJournalVoucherCurrencyDropdownOptions(), []);
  const taxCodes = useMemo(() => journalVoucherLookups.data?.taxCodes ?? [], [journalVoucherLookups.data?.taxCodes]);
  const detailTotals = useMemo(() => getJournalVoucherDetailTotals(page.values.sourceDetails, taxCodes), [page.values.sourceDetails, taxCodes]);
  const detailPartyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const names = new Map<string, AppAdvancedDropdownOption>();
    for (const party of journalVoucherLookups.data?.parties ?? []) {
      if (party.name) names.set(party.name.toLowerCase(), { name: party.name, label: party.partyCodeNo, value: party.name });
    }
    for (const party of partyStore.records) {
      const name = getPartyDisplayName(party);
      if (name) names.set(name.toLowerCase(), { name, label: party.partyCodeNo, value: name });
    }
    for (const detail of page.values.sourceDetails) {
      if (detail.partyName && !names.has(detail.partyName.toLowerCase())) names.set(detail.partyName.toLowerCase(), { name: detail.partyName, value: detail.partyName });
    }
    return Array.from(names.values());
  }, [journalVoucherLookups.data?.parties, partyStore.records, page.values.sourceDetails]);
  const detailResponsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const names = new Map<string, AppAdvancedDropdownOption>();
    for (const center of responsibilityCenterStore.centers) {
      if (center.status === "Active") names.set(center.name.toLowerCase(), { name: center.name, label: center.code, value: center.name });
    }
    for (const detail of page.values.sourceDetails) {
      if (detail.responsibilityCenter && !names.has(detail.responsibilityCenter.toLowerCase())) names.set(detail.responsibilityCenter.toLowerCase(), { name: detail.responsibilityCenter, value: detail.responsibilityCenter });
    }
    return Array.from(names.values());
  }, [responsibilityCenterStore.centers, page.values.sourceDetails]);
  const audit = useTransactionAuditTrail("Journal Voucher", page.existingRecord?.id);
  const approvalTransactions = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId),
    queryFn: GetApprovalTransactions,
    enabled: activeCompanyId !== null && Boolean(page.existingRecord?.id),
  });
  const approvalHistoryQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionHistory("JV", page.existingRecord?.id),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: "JV", referenceId: String(page.existingRecord?.id) }),
    enabled: Boolean(page.existingRecord?.id),
  });
  const approvalTransaction = approvalTransactions.data?.find((item) =>
    item.moduleScope === "JV" && (item.referenceId === page.existingRecord?.id || item.referenceNo === page.values.transactionNo),
  );
  const currentApprover = approvalTransaction?.approvers.find((approver) => approver.userId === approvalTransaction.currentApproverId);
  const auditTrailHref = `${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Journal Voucher")}&dateRange=all`;
  const status = page.existingRecord ? page.values.status : "Open";
  const approvalEvents = approvalHistoryQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
  const approvalHistoryEmptyDetail = approvalHistoryQuery.isSuccess && approvalHistoryQuery.data.length === 0
    ? "No approval events have been recorded for this voucher."
    : "This voucher has not been submitted for approval.";
  const approvalHistory = approvalHistoryQuery.isError
    ? [{ label: "Approval history unavailable", detail: "Could not load approval activity. Try refreshing.", rejected: true }]
    : approvalHistoryQuery.isLoading
      ? [{ label: "Loading approval history", detail: "Fetching approval activity." }]
    : approvalEvents.length
      ? approvalEvents.map((event) => ({
          label: event.label,
          detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
        }))
      : approvalTransaction
        ? [
            { label: "Submitted for approval", detail: new Date(approvalTransaction.requestedAt).toLocaleString(), completed: true },
            ...approvalTransaction.approvers.slice().sort((first, second) => first.sequence - second.sequence).map((approver) => ({
              label: approver.status,
              detail: `Level ${approver.sequence} · ${approver.name}${approver.approvedAt ? ` · ${new Date(approver.approvedAt).toLocaleString()}` : ""}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
              active: approver.userId === approvalTransaction.currentApproverId,
              completed: approver.status.toLowerCase() === "approved",
            })),
          ]
        : [{ label: "No approval history", detail: approvalHistoryEmptyDetail }];
  const referenceRows = Array.from(
    new Map(
      page.values.sourceDetails.filter((detail) => detail.source === "CV" || detail.source === "DV").map((detail) => [
        `${detail.source}:${detail.voucherNo}`,
        { moduleRefNo: detail.voucherNo, sourceModule: detail.source === "CV" ? "Cash Voucher" : "Disbursement Voucher" },
      ]),
    ).values(),
  );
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
    if (partyAddTarget?.kind === "line") {
      page.updateLine(partyAddTarget.id, "partyCode", record.partyCodeNo);
      page.updateLine(partyAddTarget.id, "partyName", getPartyDisplayName(record));
      applyJournalVoucherLinePartyTaxDefaults(page, partyAddTarget.id, record, taxCodes);
    } else if (partyAddTarget?.kind === "detail") {
      page.updateDetail(partyAddTarget.id, { partyName: getPartyDisplayName(record) });
    }

    setPartyAddTarget(null);
  }

  function handleCreateDisbursementType(record?: DisbursementType) {
    void queryClient.invalidateQueries({ queryKey: JournalVoucherQueryKeys.maintenanceTypes(activeCompanyId) });
    if (record && disbursementTypeAddTarget) {
      const account = record.generatedAccounts.find((item) => item.role === "EXPENSE") ?? record.generatedAccounts[0];
      page.updateDetail(disbursementTypeAddTarget, {
        maintenanceTypeId: record.id,
        maintenanceTypeSource: "DISBURSEMENT",
        maintenanceTypeName: record.disbursementTypeName,
        accountCode: account?.accountCode ?? "",
        accountTitle: account?.accountTitle ?? "",
      });
    }
    setDisbursementTypeAddTarget(null);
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
                  placeholder={page.isReadonly ? "" : "0.00"}
                  readOnly={page.isReadonly}
                  type="text"
                  value={currencyRateInput}
                />
              </TransactionField>
              {showRemarks ? <TransactionField compact controlId="journal-voucher-remarks" label="Remarks" error={page.errors.remarks} className="@min-[700px]:col-span-2">
                <AppLimitedTextarea
                  id="journal-voucher-remarks"
                  className="min-h-24 w-full resize-y"
                  readOnly={page.isReadonly}
                  name="remarks"
                  value={page.values.remarks}
                  onChange={page.handleInputChange}
                  showCounter
                  counterMode="remaining"
                  counterPosition="below"
                />
              </TransactionField> : null}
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

        <ModuleReferenceTable sourceDocument={page.existingRecord ? { type: "JV", id: page.existingRecord.id } : paymentSource.data ? { type: paymentSource.data.kind, id: paymentSource.data.id } : undefined} referenceText={paymentSource.data?.referenceNo ?? ""} currentDocumentNo={page.values.transactionNo} rowNumberColumnWidth={48} collapsible rows={referenceRows} number={3} matchDataEntrySizing />
        <JournalVoucherDetailEntryTable details={page.values.sourceDetails} maintenanceTypes={page.maintenanceTypes} taxCodes={taxCodes} partyOptions={detailPartyOptions} responsibilityCenterOptions={detailResponsibilityCenterOptions} onAddPartyName={partyStore.permissions.canCreate ? (id) => setPartyAddTarget({ kind: "detail", id }) : undefined} onAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate ? (id) => setResponsibilityCenterAddTarget({ kind: "detail", id }) : undefined} onAddDisbursementType={disbursementTypeStore.permissions.canCreate ? setDisbursementTypeAddTarget : undefined} page={page} />
        <CashDisbursementTotalsSection
          number={5}
          title="Journal Voucher Totals"
          currency={page.values.currencyType}
          rows={[
            { label: "Subtotal (Gross Amount)", amount: detailTotals.grossAmount },
            { label: "Net of VAT", amount: detailTotals.netOfVat },
            ...detailTotals.taxRows,
          ]}
          totalLabel="Net Disbursement"
          totalAmount={detailTotals.netDisbursement}
        />
        {page.isCashAdvanceExpenseFlow && !page.isReadonly ? <p className="px-4 py-2 text-sm">Record the actual expenses and credit the employee advance used. For expenses above the released amount, credit the remaining amount to the employee payable account. Keep the employee on these lines. Posting the JV makes the unused advance available for an OR, AR or CR return, or the excess expenses available for a CV/DV reimbursement.</p> : null}
        <JournalVoucherAccountingEntryTable canAddPartyName={partyStore.permissions.canCreate} onAddPartyName={(id) => setPartyAddTarget({ kind: "line", id })} onAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate ? (id) => setResponsibilityCenterAddTarget({ kind: "line", id }) : undefined} page={page} />
        {page.isReadonly && page.values.status === "Posted" && cashAdvanceSource.data?.id ? <div className="px-4 pb-3">
          {cashAdvanceSettlement.isLoading ? <p role="status" className="text-sm">Loading Cash Advance settlement…</p>
            : cashAdvanceSettlement.isError ? <p role="alert" className="text-sm">Could not load Cash Advance settlement. <button type="button" className="underline" onClick={() => void cashAdvanceSettlement.refetch()}>Retry</button></p>
            : <CashAdvanceSettlementActions currency={page.values.currencyType} summary={cashAdvanceSettlement.data} transactionNo={cashAdvanceSource.data.no} />}
        </div> : null}

        <TransactionSection number={7} title="Attachments, Approval & Audit" flush collapsible>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            isUnsaved={!page.existingRecord}
            currentApprover={currentApprover?.name ?? "-"}
            approvalLevel={currentApprover ? `Level ${currentApprover.sequence}` : "-"}
            remarks={page.values.remarks}
            approvalHistory={approvalHistory}
            auditTrail={page.existingRecord ? audit.timeline : [{ label: "Not saved", detail: "Audit events will appear after this voucher is saved.", active: true }]}
            auditTrailTotalCount={audit.total}
            auditTrailHref={auditTrailHref}
            attachments={
              <TransactionFileAttachmentFields
                attachments={page.values.attachments}
                compact
                enableOcr
                preserveDataUrl
                inputId="journal-voucher-file-attachments"
                inputName="journalVoucherAttachments"
                isReadonly={page.isReadonly}
                moduleCode="JV"
                uploadTitle="Attach Journal Voucher Files"
                onAttachmentsChange={page.updateAttachments}
              />
            }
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
        iconTone="cancel"
        tone="danger"
        onCancel={() => page.setIsCancelDialogOpen(false)}
        onConfirm={page.handleConfirmCancelVoucher}
      />

      <PartyManagementDrawer
        isOpen={!page.isReadonly && partyAddTarget !== null}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        title="Add Party"
        onAddRecord={partyStore.addRecord}
        onClose={() => setPartyAddTarget(null)}
        onCreateParty={handleCreateParty}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && responsibilityCenterAddTarget !== null}
        mode="add"
        onClose={() => setResponsibilityCenterAddTarget(null)}
        onSaved={(center) => {
          if (responsibilityCenterAddTarget?.kind === "detail") page.updateDetail(responsibilityCenterAddTarget.id, { responsibilityCenter: center.name });
          if (responsibilityCenterAddTarget?.kind === "line") page.updateLine(responsibilityCenterAddTarget.id, "responsibilityCenter", center.name);
          setResponsibilityCenterAddTarget(null);
        }}
      />
      <DisbursementTypeDrawer
        isOpen={!page.isReadonly && disbursementTypeAddTarget !== null}
        kind="disbursement"
        mode="add"
        permissions={disbursementTypeStore.permissions}
        onClose={() => setDisbursementTypeAddTarget(null)}
        onSaved={handleCreateDisbursementType}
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
