"use client";

import { useTransactionApprovalHistory } from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";
import toast from "react-hot-toast";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useCashAdvanceOverviewApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceOverviewApproval";

import { Suspense, useMemo, useState } from "react";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import { updateCashAdvanceActualEventDate } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { createCashAdvanceReferenceRows, createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";

import { useParams, useRouter } from "next/navigation";
import {
  CashAdvanceLink,
  CashAdvanceStatuses,
  getCashAdvanceViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { ModuleStickyActionHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStickyActionHeader";

import {
  calculateCashAdvanceTotal,
  formatCashAdvanceAmount,
  createCashAdvanceResponsibilityCenterDropdownOptions,
  createCashAdvanceResponsibilityCenterInitialValues,
  replaceCashAdvanceRow,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/project-maintenance/useProjectMaintenance";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { useCashAdvanceActionForm, useCashAdvanceClosure } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvance";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import type {
  CashAdvanceActionMode,
  CashAdvanceWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { CashAdvanceNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceNotFound";
import { CashAdvanceDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceDetailsFields";
import { CashAdvanceActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceActionHeader";
import { CashAdvanceReleaseSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceReleaseSection";

import { CashAdvanceReferenceSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceReferenceSection";
import { CashAdvanceEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceEntrySection";
import { CashAdvanceReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/reports/CashAdvanceReportPreview";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useFormSignatories } from "@gr8books/frontend/shared/hooks/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { CashAdvanceFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceFileAttachmentFields";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/project-maintenance/ProjectMaintenanceDrawer";
import { BankMasterfileDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import {
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";

import {
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";

import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function CashAdvanceActionPage({ mode }: { mode: CashAdvanceActionMode }) {
  return (
    <Suspense fallback={null}>
      <CashAdvanceActionInner mode={mode} />
    </Suspense>
  );
}
function CashAdvanceActionInner({ mode }: { mode: CashAdvanceActionMode }) {
  const queryClient = useQueryClient();
  const params = useParams<{ recordId?: string }>();
  const router = useRouter();
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingAccountingPartyRowId, setPendingAccountingPartyRowId] = useState<string | null>(null);
  const [pendingAccountingResponsibilityCenterRowId, setPendingAccountingResponsibilityCenterRowId] = useState<string | null>(null);
  const [pendingItemResponsibilityCenterRowId, setPendingItemResponsibilityCenterRowId] = useState<string | null>(null);
  const [pendingItemPartyRowId, setPendingItemPartyRowId] = useState<string | null>(null);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isBankDrawerOpen, setIsBankDrawerOpen] = useState(false);
  const [isPaymentTypeDrawerOpen, setIsPaymentTypeDrawerOpen] = useState(false);
  const [disbursementTypeRowId, setDisbursementTypeRowId] = useState<string | null>(null);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const form = useCashAdvanceActionForm(mode, recordId, () => router.push(CashAdvanceLink));
  const closure = useCashAdvanceClosure(form.record?.id, form.reloadRecord);
  const approval = useCashAdvanceOverviewApproval({ enabled: mode === "view" && form.hasApprovalSetup, referenceId: form.record?.id, referenceNo: form.record?.transNo }, form.values.items, true, form.record?.approvalAmountEnabled ?? false);
  const approvalHistoryQuery = useTransactionApprovalHistory("CA", form.record?.id);
  const approvalHistory = approvalHistoryQuery.isFetching && !approvalHistoryQuery.data
    ? [{ label: "Loading approval history", detail: "Please wait while approval activity loads." }]
    : approvalHistoryQuery.isError
    ? [{ label: "Approval history unavailable", detail: "Could not load approval activity. Try refreshing.", rejected: true }]
    : (() => {
        const events = (approvalHistoryQuery.data ?? [])
          .filter((event) => /Approved|Disapproved|Approval/i.test(event.label))
          .map((event) => ({
            label: event.label,
            detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
          }));
        return events.length
          ? events
          : [{ label: "No approval history", detail: "This transaction has not been submitted for approval." }];
      })();
  const releaseSummary = useQuery({
    queryKey: CashAdvanceQueryKeys.settlement(recordId ?? ""),
    queryFn: recordId ? () => fetchCashAdvanceSettlement(recordId) : skipToken,
    enabled: Boolean(recordId && form.record),
    refetchOnMount: "always",
  });
  const referenceRows = releaseSummary.data ? createCashAdvanceReferenceRows(releaseSummary.data) : [];
  const releaseDocuments = releaseSummary.data?.documents.filter((document): document is typeof document & { type: "CV" | "DV" } =>
    document.purpose === "ADVANCE_RELEASE" && (document.type === "CV" || document.type === "DV") &&
    !["CANCELLED", "DISAPPROVED"].includes(document.status)) ?? [];
  const latestRelease = releaseDocuments.at(-1);
  const linkedJournal = latestRelease && releaseSummary.data?.journalVouchers.find((journal) =>
    journal.sources?.some((source) => source.type === latestRelease.type && source.documentId === latestRelease.documentId) ||
    journal.sourceType === latestRelease.type && journal.sourceDocumentId === latestRelease.documentId);
  const pendingReleaseAmount = releaseSummary.data?.pendingReleaseDocuments.reduce((sum, document) => sum + Number(document.amount), 0) ?? 0;
  const remainingReleaseAmount = releaseSummary.data
    ? Math.max(0, Number(releaseSummary.data.amounts.approved) - Number(releaseSummary.data.amounts.released) -
      Number(releaseSummary.data.amounts.releaseCancelled) - pendingReleaseAmount)
    : 0;
  const canCreateRelease = Boolean(form.record && releaseSummary.data &&
    form.record.status === CashAdvanceStatuses.Saved &&
    remainingReleaseAmount > 0);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const company = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined).data;
  const { signatories } = useFormSignatories("CA");
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const disbursementTypeStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const partyStore = usePartyManagementStore();
  const projectQuery = useProjectMaintenanceLookup();
  const projectOptions = useMemo(
    () =>
      createProjectNameLookupOptions({
        currentProjectCode: form.values.projectCode,
        currentProjectName: form.values.projectName,
        options: projectQuery.data ?? [],
      }),
    [form.values.projectCode, form.values.projectName, projectQuery.data],
  );
  const responsibilityCenterOptions = useMemo(
    () =>
      createCashAdvanceResponsibilityCenterDropdownOptions({
        centers: responsibilityCenterStore.centers,
      }),
    [responsibilityCenterStore.centers],
  );
  const responsibilityCenterInitialValues = useMemo(
    () => createCashAdvanceResponsibilityCenterInitialValues(responsibilityCenterStore.classifications, responsibilityCenterStore.types),
    [responsibilityCenterStore.classifications, responsibilityCenterStore.types],
  );
  const canStartPayment = mode !== "view" || canCreateRelease || (!latestRelease && form.record?.status === CashAdvanceStatuses.ForApproval);
  const paymentMethod = form.values.paymentMethod.trim().toLowerCase();
  const allowsCvRelease = !paymentMethod || paymentMethod === "cash";
  const allowsDvRelease = paymentMethod !== "cash";
  const canCreateCvRelease = Boolean(canCreateRelease && allowsCvRelease && releaseSummary.data?.permissions.canCreateCv);
  const canCreateDvRelease = Boolean(canCreateRelease && allowsDvRelease && releaseSummary.data?.permissions.canCreateDv);
  async function handleCreatePayment(kind: "CV" | "DV") {
    if (form.isSubmitting) return;
    if ((kind === "CV" && !allowsCvRelease) || (kind === "DV" && !allowsDvRelease)) return;
    const saved = mode === "view" ? form.record : await form.saveForWorkflow(
      form.hasApprovalSetup ? CashAdvanceStatuses.ForApproval : CashAdvanceStatuses.Saved,
    );
    if (!saved) return;
    const savedMethod = (saved.paymentMethod ?? "").trim().toLowerCase();
    if ((kind === "CV" && savedMethod && savedMethod !== "cash") || (kind === "DV" && savedMethod === "cash")) {
      toast.error("Payment Method changed. Choose the matching release voucher.");
      return;
    }
    const query = new URLSearchParams({ sourceCaNo: saved.transNo });
    const nextHref = `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${query}`;
    if (saved.status === CashAdvanceStatuses.ForApproval) {
      if (mode !== "view") router.replace(getCashAdvanceViewLink(saved.id));
      showApprovalRequiredToast({ moduleCode: "CA", moduleLabel: "Cash Advance", documentNo: saved.transNo,
        referenceId: saved.id, returnTo: nextHref, navigate: router.push });
      return;
    }
    if (saved.status !== CashAdvanceStatuses.Saved) {
      toast.error("Approve this Cash Advance before creating a release voucher.");
      return;
    }
    router.push(nextHref);
  }
  if (form.isRecordMissing) {
    return <CashAdvanceNotFound />;
  }
  const isReadonly = mode === "view";
  return (
    <>
      <section className="grid gap-5">
        <ModuleStickyActionHeader>
          <CashAdvanceActionHeader
            approval={approval}
            availabilityWarning={form.availabilityWarning}
            mode={mode}
            hasApprovalSetup={form.hasApprovalSetup}
            hasDiscardableChanges={form.hasDiscardableChanges}
            isSubmitting={form.isSubmitting}
            onBack={form.saveDraft}
            onDiscard={form.discardDraft}
            record={form.record}
            onPreview={() => setIsReportPreviewOpen(true)}
            onSaveDraft={() => {
              void form.submitEntry(CashAdvanceStatuses.Draft);
            }}
            onSubmit={() => {
              void form.submitEntry(
                form.hasApprovalSetup ? CashAdvanceStatuses.ForApproval : CashAdvanceStatuses.Saved,
              );
            }}
            onUpdateStatus={form.updateEntryStatus}
            onApprovalDecided={form.reloadRecord}
            onValidate={form.validateEntry}
          />
          <CashAdvanceWorkflowTracker
            currentStep="CA"
            cashAdvance={{ id: form.record?.id, no: form.record?.transNo ?? form.values.transNo }}
            payment={latestRelease ? { kind: latestRelease.type, id: latestRelease.documentId, no: latestRelease.number ?? undefined } : undefined}
            journalVoucher={linkedJournal ? { id: linkedJournal.id, no: linkedJournal.number } : undefined}
            summary={mode === "view" ? releaseSummary.data : undefined}
            nextReleaseAmount={mode === "view" && canCreateRelease ? remainingReleaseAmount : 0}
            releaseCurrency={form.values.currency}
            canCreatePayment={canStartPayment}
            canCreateCv={canStartPayment && allowsCvRelease && (mode !== "view" || form.record?.status === CashAdvanceStatuses.ForApproval || Boolean(releaseSummary.data?.permissions.canCreateCv))}
            canCreateDv={canStartPayment && allowsDvRelease && (mode !== "view" || form.record?.status === CashAdvanceStatuses.ForApproval || Boolean(releaseSummary.data?.permissions.canCreateDv))}
            showCvOption={allowsCvRelease}
            showDvOption={allowsDvRelease}
            onCreatePayment={(kind) => void handleCreatePayment(kind)}
          />
        </ModuleStickyActionHeader>
        <CashAdvanceDetailsFields
          currencyOptions={form.currencyOptions}
          errors={form.errors}
          isExchangeRateLoading={form.isExchangeRateLoading}
          isReadonly={isReadonly}
          statusLabel={releaseSummary.data?.displayStatus ?? form.record?.displayStatus}
          projectOptions={projectOptions}
          values={form.values}
          onOpenPartyDrawer={() => {
            setPendingItemPartyRowId(null);
            setPendingAccountingPartyRowId(null);
            setIsPartyDrawerOpen(true);
          }}
          onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
          onOpenBankDrawer={() => setIsBankDrawerOpen(true)}
          onOpenPaymentTypeDrawer={() => setIsPaymentTypeDrawerOpen(true)}
          onUpdateCurrency={form.updateCurrency}
          onSyncAccountFromDisbursementType={form.syncAccountFromDisbursementType}
          onUpdateField={form.updateField}
          onSelectRequestor={form.selectRequestor}
          onUpdateAutomaticDueDate={form.updateAutomaticDueDate}
          onUpdateActualEventDate={form.record?.status === CashAdvanceStatuses.Saved ? async (eventDate) => {
            if (!form.record) return;
            try {
              await updateCashAdvanceActualEventDate(form.record.id, eventDate);
              await form.reloadRecord();
              await queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
              toast.success("Actual event date saved.");
            } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Could not save event date."); }
          } : undefined}
        />
        <CashAdvanceReferenceSection
          emptyState={
            !releaseSummary.isLoading && !releaseSummary.isError && referenceRows.length === 0
              ? <p role="status">No linked releases or settlements for this Cash Advance.</p>
              : undefined
          }
          transactionNo={form.record?.transNo}
          summary={releaseSummary.data}
          isLoading={releaseSummary.isLoading}
          isError={releaseSummary.isError}
          onRetry={() => void releaseSummary.refetch()}
        />
        <CashAdvanceEntrySection
          rowApproval={mode === "view" && form.record?.approvalAmountEnabled ? approval.canSetApprovedAmount ? approval.rowApproval : {
            amounts: Object.fromEntries(form.values.items.map((row) => [row.id, row.approvedAmount ?? ""])),
            errors: {},
            disabled: false,
            readOnly: true,
            onChange: () => undefined,
          } : undefined}
          originalItems={form.record && ["Saved", "For Approval"].includes(form.record.status) ? form.record.formValues?.items : undefined}
          releaseSection={
            <>
              <CashAdvanceReleaseSection
                currency={form.values.currency}
                transactionNo={form.record?.transNo}
                requestedAmount={calculateCashAdvanceTotal(form.values.items).toFixed(2)}
                summary={releaseSummary.data}
                isLoading={releaseSummary.isLoading}
                isError={releaseSummary.isError}
                onRetry={() => void releaseSummary.refetch()}
                canCreateCv={mode === "view" && canCreateCvRelease}
                canCreateDv={mode === "view" && canCreateDvRelease}
                onCreateRelease={mode === "view" ? (kind) => void handleCreatePayment(kind) : undefined}
                onClose={mode === "view" ? closure.requestClose : undefined}
                isClosing={closure.isPending}
              />
              {closure.isConfirmOpen ? <AppDialog
                isOpen
                title="Close Cash Advance?"
                description={`Close ${form.record?.transNo ?? "this Cash Advance"} after its liquidation and settlement are complete. This removes the request from the employee's active Cash Advances and releases the amount against their limit.`}
                confirmLabel="Close Cash Advance"
                pendingLabel="Closing..."
                iconTone="success"
                isPending={closure.isPending}
                onConfirm={closure.confirmClose}
                onCancel={closure.cancelClose}
              /> : null}
            </>
          }
          canAddDisbursementType={disbursementTypeStore.permissions.canCreate}
          accountCode={form.values.accountCode}
          accountTitle={form.values.accountTitle}
          remarks={form.values.remarks}
          error={form.errors.accountTitle ?? form.errors.items ?? form.errors.partyName ?? form.errors.partyCode}
          itemError={form.errors.items}
          disbursementTypeError={form.errors.accountTitle}
          accountingRows={form.values.accountingEntries}
          isReadonly={isReadonly}
          rows={form.values.items}
          onAddAccountingRows={form.addAccountingEntries}
          onAddRows={form.addItems}
          onAddDisbursementType={setDisbursementTypeRowId}
          onAccountingRowsChange={form.updateAccountingEntries}
          onOpenAccountingPartyDrawer={(rowId) => {
            setPendingAccountingPartyRowId(rowId);
            setIsPartyDrawerOpen(true);
          }}
          onOpenAccountingResponsibilityCenterDrawer={(rowId) => {
            setPendingAccountingResponsibilityCenterRowId(rowId);
            setPendingItemResponsibilityCenterRowId(null);
            setIsResponsibilityCenterDrawerOpen(true);
          }}
          onOpenItemResponsibilityCenterDrawer={(rowId) => {
            setPendingAccountingResponsibilityCenterRowId(null);
            setPendingItemResponsibilityCenterRowId(rowId);
            setIsResponsibilityCenterDrawerOpen(true);
          }}
          onOpenItemPartyDrawer={(rowId) => {
            setPendingItemPartyRowId(rowId);
            setIsPartyDrawerOpen(true);
          }}
          responsibilityCenterOptions={responsibilityCenterOptions}
          onRowsChange={form.updateItems}
        />
        <TransactionSection collapsible number={7} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            moduleName="Cash Advance"
            recordId={form.record?.id} isUnsaved={!form.record?.id}
            approvalHistory={approvalHistory}
            auditTrail={!form.record?.id ? [{ label: "Not saved", detail: "Audit events will appear after this advance is saved." }] : undefined}
            attachments={
              <CashAdvanceFileAttachmentFields
                attachments={form.values.attachments}
                isReadonly={isReadonly}
                onAttachmentsChange={(attachments) => form.updateField("attachments", attachments)}
              />
            }
          />
        </TransactionSection>
      </section>
      {!isReadonly && isPartyDrawerOpen ? (
        <PartyManagementDrawer
          isOpen
          isPending={partyStore.isMutating}
          records={partyStore.records}
          suggestedPartyType="Employee"
          title={pendingItemPartyRowId || pendingAccountingPartyRowId ? "Add Employee" : "Add Requestor Name"}
          onAddRecord={partyStore.addRecord}
          onClose={() => {
            setPendingAccountingPartyRowId(null);
            setPendingItemPartyRowId(null);
            setIsPartyDrawerOpen(false);
          }}
          onCreateParty={(record: PartyInformationRecord) => {
            const partyName = getPartyDisplayName(record);
            if (pendingAccountingPartyRowId) {
              form.updateAccountingEntries(
                replaceCashAdvanceRow(form.values.accountingEntries, pendingAccountingPartyRowId, {
                  partyCode: record.partyCodeNo,
                  partyName,
                }),
              );
            } else if (pendingItemPartyRowId) {
              form.updateItems(
                replaceCashAdvanceRow(form.values.items, pendingItemPartyRowId, {
                  partyCode: record.partyCodeNo,
                  partyName,
                  cashAdvanceBalance: record.cashAdvanceLimit ?? "",
                  cashAdvanceLimit: record.cashAdvanceLimit ?? "",
                  responsibilityCenter: record.defaultResponsibilityCenterName ?? "",
                }),
              );
            } else {
              form.selectRequestor({
                partyName,
                partyCode: record.partyCodeNo,
                partyTypes: record.partyTypes,
                availableCashAdvance: record.cashAdvanceLimit ?? "",
                cashAdvanceLimit: record.cashAdvanceLimit ?? "",
                defaultResponsibilityCenterName: record.defaultResponsibilityCenterName,
                employeeAdvanceDisbursementTypeId: record.employeeAdvanceAccount,
                defaultPaymentTypeId: record.defaultPaymentTypeId,
                defaultPaymentTypeName: record.defaultPaymentTypeName,
                defaultBankAccountId: record.defaultBankAccountId,
                defaultBank: record.defaultBank,
                defaultBankAccountNo: record.defaultBankAccountNo,
              });
            }
            setPendingAccountingPartyRowId(null);
            setPendingItemPartyRowId(null);
            setIsPartyDrawerOpen(false);
          }}
        />
      ) : null}
      <ProjectMaintenanceDrawer
        isOpen={!isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={(project) => {
          form.updateField("projectCode", project.projectCode);
          form.updateField("projectName", project.projectName);
          setIsProjectDrawerOpen(false);
        }}
      />
      <BankMasterfileDrawer
        isOpen={!isReadonly && isBankDrawerOpen}
        mode="add"
        onClose={() => setIsBankDrawerOpen(false)}
        onSaved={(bank) => {
          form.updateField("fromBankId", bank.id);
          form.updateField("fromAccountNo", bank.accountNumber);
        }}
      />
      <PaymentTypeDrawer
        isOpen={!isReadonly && isPaymentTypeDrawerOpen}
        mode="add"
        onClose={() => setIsPaymentTypeDrawerOpen(false)}
      />
      <DisbursementTypeDrawer
        isOpen={!isReadonly && disbursementTypeRowId !== null}
        kind="disbursement"
        mode="add"
        permissions={disbursementTypeStore.permissions}
        onClose={() => setDisbursementTypeRowId(null)}
        onSaved={(record) => {
          if (record && disbursementTypeRowId) {
            form.updateItems(replaceCashAdvanceRow(form.values.items, disbursementTypeRowId, {
              disbursementTypeId: record.id,
              disbursementType: record.disbursementTypeName,
            }));
            void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.disbursementTypeOptions() });
          }
          setDisbursementTypeRowId(null);
        }}
      />
      <ResponsibilityCenterDrawer
        initialValues={responsibilityCenterInitialValues}
        isOpen={!isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => {
          setPendingAccountingResponsibilityCenterRowId(null);
          setPendingItemResponsibilityCenterRowId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
        onSaved={(center) => {
          if (pendingAccountingResponsibilityCenterRowId) {
            form.updateAccountingEntries(
              replaceCashAdvanceRow(form.values.accountingEntries, pendingAccountingResponsibilityCenterRowId, {
                responsibilityCenter: center.name,
              }),
            );
          } else if (pendingItemResponsibilityCenterRowId) {
            form.updateItems(
              replaceCashAdvanceRow(form.values.items, pendingItemResponsibilityCenterRowId, {
                responsibilityCenter: center.name,
              }),
            );
          }
          setPendingAccountingResponsibilityCenterRowId(null);
          setPendingItemResponsibilityCenterRowId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
      />
      <CashAdvanceReportPreview
        isOpen={isReportPreviewOpen}
        responsibilityCenterOptions={responsibilityCenterOptions}
        values={form.values}
        company={company}
        signatories={signatories}
        onClose={() => setIsReportPreviewOpen(false)}
      />
    </>
  );
}

function CashAdvanceWorkflowTracker({
  currentStep,
  cashAdvance,
  payment,
  journalVoucher,
  summary,
  nextReleaseAmount = 0,
  releaseCurrency = "PHP",
  canCreatePayment = false,
  canCreateCv = canCreatePayment,
  canCreateDv = canCreatePayment,
  showCvOption = true,
  showDvOption = true,
  canCreateJournal = false,
  onCreatePayment,
  onCreateJournal,
}: {
  currentStep: "CA" | "CV" | "DV" | "JV";
  cashAdvance?: CashAdvanceWorkflowDocument;
  payment?: CashAdvanceWorkflowDocument & { kind: "CV" | "DV" };
  journalVoucher?: CashAdvanceWorkflowDocument;
  summary?: SettlementSummary;
  nextReleaseAmount?: number;
  releaseCurrency?: string;
  canCreatePayment?: boolean;
  canCreateCv?: boolean;
  canCreateDv?: boolean;
  showCvOption?: boolean;
  showDvOption?: boolean;
  canCreateJournal?: boolean;
  onCreatePayment?: (kind: "CV" | "DV") => void;
  onCreateJournal?: () => void;
}) {
  const router = useRouter();
  const paymentKind = currentStep === "CV" || currentStep === "DV" ? currentStep : (payment?.kind ?? "DV/CV");
  const sourceCaQuery = cashAdvance?.no ? new URLSearchParams({ sourceCaNo: cashAdvance.no }) : null;
  const paymentHref = payment?.id
    ? payment.kind === "CV"
      ? getCashVoucherViewLink(payment.id)
      : getDisbursementVoucherViewLink(payment.id)
    : undefined;
  const sourceVoucherQuery =
    payment?.id && payment.no
      ? new URLSearchParams({ sourceVoucherKind: payment.kind, sourceVoucherId: payment.id, sourceVoucherNo: payment.no })
      : null;

  if (currentStep === "CA" && summary) {
    const releaseHref = (kind: "CV" | "DV") => `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}`;
    const [releaseStage, ...laterStages] = createCashAdvanceWorkflowStages(summary);
    const firstReleaseOptions = nextReleaseAmount > 0 && !releaseStage.references.length ? [
      ...(canCreateDv ? [{ code: "DV", documentNo: "DV", label: "Disburse Cash (Disbursement Voucher)", href: releaseHref("DV") }] : []),
      ...(canCreateCv ? [{ code: "CV", documentNo: "CV", label: "Disburse Cash (Cash Voucher)", href: releaseHref("CV"), alternativeToPrevious: canCreateDv }] : []),
    ] : [];
    return <ModuleTransactionTracker
      label="Cash advance workflow"
      currentStep={currentStep}
      steps={[
        { code: "CA", label: "Cash Advance", documentNo: cashAdvance?.no },
        ...(firstReleaseOptions.length ? [...firstReleaseOptions, ...laterStages] : [releaseStage, ...laterStages]),
        ...(nextReleaseAmount > 0 && !firstReleaseOptions.length ? [
          ...(canCreateDv ? [{ code: "NEXT_DV", documentNo: "DV", label: `Release remaining ${releaseCurrency} ${formatCashAdvanceAmount(nextReleaseAmount)}`, href: releaseHref("DV") }] : []),
          ...(canCreateCv ? [{ code: "NEXT_CV", documentNo: "CV", label: `Release remaining ${releaseCurrency} ${formatCashAdvanceAmount(nextReleaseAmount)}`, href: releaseHref("CV"), alternativeToPrevious: canCreateDv }] : []),
        ] : []),
      ]}
    />;
  }

  return (
    <ModuleTransactionTracker
      label="Cash advance workflow"
      currentStep={currentStep}
      onStepClick={
        (canCreatePayment && onCreatePayment) || (canCreateJournal && onCreateJournal)
          ? (step) => {
              if (step.code === "JV" && canCreateJournal && onCreateJournal && !journalVoucher?.id) onCreateJournal();
              else if (step.code === "NEXT_DV" && canCreateDv && onCreatePayment) onCreatePayment("DV");
              else if (step.code === "NEXT_CV" && canCreateCv && onCreatePayment) onCreatePayment("CV");
              else if (((step.code === "DV" && canCreateDv) || (step.code === "CV" && canCreateCv)) && onCreatePayment && !payment?.id)
                onCreatePayment(step.code as "DV" | "CV");
              else if (step.href) router.push(step.href);
            }
          : undefined
      }
      steps={[
        {
          code: "CA",
          label: "Cash Advance",
          documentNo: cashAdvance?.no,
          href: currentStep !== "CA" && cashAdvance?.id ? getCashAdvanceViewLink(cashAdvance.id) : undefined,
        },
        ...(paymentKind === "DV/CV"
          ? [
              ...(showDvOption ? [{
                code: "DV",
                label: "Disbursement Voucher",
                href: currentStep === "CA" && canCreateDv
                  ? `${DisbursementVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}`
                  : undefined,
              }] : []),
              ...(showCvOption ? [{
                code: "CV",
                label: "Cash Voucher",
                href: currentStep === "CA" && canCreateCv ? `${CashVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}` : undefined,
                alternativeToPrevious: showDvOption,
              }] : []),
            ]
          : [
              {
                code: paymentKind,
                label: paymentKind === "DV" ? "Disbursement Voucher" : "Cash Voucher",
                documentNo: payment?.no,
                href: currentStep !== paymentKind ? paymentHref : undefined,
              },
            ]),
        {
          code: "JV",
          label: "Journal Voucher",
          documentNo: journalVoucher?.no,
          href:
            currentStep !== "JV" && journalVoucher?.id
              ? `${JournalVoucherHref}/view/${journalVoucher.id}`
              : canCreateJournal && onCreateJournal
                ? `${JournalVoucherHref}/add`
                : canCreateJournal && sourceVoucherQuery
                  ? `${JournalVoucherHref}/add?${sourceVoucherQuery}`
                  : undefined,
        },
        ...(nextReleaseAmount > 0 ? [
          ...(canCreateDv ? [{
            code: "NEXT_DV",
            documentNo: "DV",
            label: `Release remaining ${releaseCurrency} ${formatCashAdvanceAmount(nextReleaseAmount)}`,
            href: `${DisbursementVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}`,
          }] : []),
          ...(canCreateCv ? [{
            code: "NEXT_CV",
            documentNo: "CV",
            label: `Release remaining ${releaseCurrency} ${formatCashAdvanceAmount(nextReleaseAmount)}`,
            href: `${CashVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}`,
            alternativeToPrevious: canCreateDv,
          }] : []),
        ] : []),
      ]}
    />
  );
}
