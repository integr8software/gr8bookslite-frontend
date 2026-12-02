"use client";

import { useTransactionApprovalHistory } from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";
import toast from "react-hot-toast";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useCashAdvanceOverviewApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceOverviewApproval";

import { Suspense, useMemo, useState } from "react";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import { updateCashAdvanceActualEventDate } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";

import { useParams, useRouter } from "next/navigation";
import {
  CashAdvanceLink,
  CashAdvanceStatuses,
  getCashAdvanceViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";

import {
  formatCashAdvanceAmount,
  createCashAdvanceResponsibilityCenterDropdownOptions,
  createCashAdvanceResponsibilityCenterInitialValues,
  getCashAdvanceRecipientLine,
  replaceCashAdvanceRow,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/financial-maintenance/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { useCashAdvanceActionForm, useCashAdvanceClosure } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvance";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { useWorkflowSaveConfirmation } from "@gr8books/frontend/products/books/hooks/approval-management/useWorkflowSaveConfirmation";
import { WorkflowSaveConfirmDialog } from "@gr8books/frontend/products/books/ui/transaction-screen/WorkflowSaveConfirmDialog";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import type {
  CashAdvanceActionMode,
  CashAdvanceWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { createCashAdvanceAdditionalReleaseReferences, getCashAdvanceRemainingReleaseAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceProcessData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { CashAdvanceNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceNotFound";
import { CashAdvanceDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceDetailsFields";
import { CashAdvanceActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceActionHeader";
import { CashAdvanceReleaseSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceReleaseSection";

import { CashAdvanceStatusPanels } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceStatusPanels";
import { CashAdvanceSettlementHistory } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceSettlementHistory";
import { CashAdvanceEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceEntrySection";
import { CashAdvanceRecipientFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceRecipientFields";
import { CashAdvanceReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/reports/CashAdvanceReportPreview";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useFormSignatories } from "@gr8books/frontend/shared/hooks/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { CashAdvanceFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceFileAttachmentFields";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceDrawer";
import { BankMasterfileDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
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
import { ModuleTransactionTracker, type ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { isCashAdvanceCashPaymentMethod } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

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
  const [isRecipientResponsibilityCenterPending, setIsRecipientResponsibilityCenterPending] = useState(false);
  const [isRecipientPartyPending, setIsRecipientPartyPending] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isBankDrawerOpen, setIsBankDrawerOpen] = useState(false);
  const [isPaymentTypeDrawerOpen, setIsPaymentTypeDrawerOpen] = useState(false);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const form = useCashAdvanceActionForm(mode, recordId, () => router.push(CashAdvanceLink));
  const canAddProjectName = useProjectMaintenanceStore().permissions.canCreate;
  const closure = useCashAdvanceClosure(form.record?.id, form.reloadRecord);
  // The approval amount row is the Cash Advance itself (one Advance Recipient per request).
  const approvalRowId = form.record?.id ?? "ca-recipient";
  const recipientLine = getCashAdvanceRecipientLine(form.values, approvalRowId);
  const approval = useCashAdvanceOverviewApproval({ enabled: mode === "view" && form.hasApprovalSetup, referenceId: form.record?.id, referenceNo: form.record?.transNo }, [recipientLine], true, form.record?.approvalAmountEnabled ?? false);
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
  const releaseDocuments = releaseSummary.data?.documents.filter((document): document is typeof document & { type: "CV" | "DV" } =>
    document.purpose === "ADVANCE_RELEASE" && (document.type === "CV" || document.type === "DV") &&
    !["CANCELLED", "DISAPPROVED"].includes(document.status)) ?? [];
  const latestRelease = releaseDocuments.at(-1);
  const linkedJournal = latestRelease && releaseSummary.data?.journalVouchers.find((journal) =>
    journal.sources?.some((source) => source.type === latestRelease.type && source.documentId === latestRelease.documentId) ||
    journal.sourceType === latestRelease.type && journal.sourceDocumentId === latestRelease.documentId);
  const remainingReleaseAmount = getCashAdvanceRemainingReleaseAmount(releaseSummary.data);
  const canCreateRelease = Boolean(form.record && releaseSummary.data &&
    form.record.status === CashAdvanceStatuses.Saved &&
    remainingReleaseAmount > 0);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const company = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined).data;
  const { signatories } = useFormSignatories("CA");
  const responsibilityCenterStore = useResponsibilityCenterStore();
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
  const paymentTypeRecords = usePaymentTypeStore((state) => state.paymentTypes);
  const canStartPayment = mode !== "view" || canCreateRelease || (!latestRelease && form.record?.status === CashAdvanceStatuses.ForApproval);
  // Cash is decided by the Payment Type classification: a Cash Payment Type releases through a Cash Voucher.
  const isCashMethod = isCashAdvanceCashPaymentMethod(form.values.paymentMethod, paymentTypeRecords);
  const allowsCvRelease = !form.values.paymentMethod.trim() || isCashMethod;
  const allowsDvRelease = !isCashMethod;
  const saveConfirmation = useWorkflowSaveConfirmation({ moduleCode: "CA", amount: Number(form.values.amount) || 0, documentLabel: "cash advance" });
  async function handleCreatePayment(kind: "CV" | "DV") {
    if (form.isSubmitting) return;
    if ((kind === "CV" && !allowsCvRelease) || (kind === "DV" && !allowsDvRelease)) return;
    if (mode !== "view" && !(await saveConfirmation.confirm())) return;
    // The backend decides For Approval or Saved from the approval rule matching the amount.
    const saved = mode === "view" ? form.record : await form.saveForWorkflow(CashAdvanceStatuses.ForApproval);
    if (!saved) return;
    const savedIsCash = isCashAdvanceCashPaymentMethod(saved.paymentMethod, paymentTypeRecords);
    if ((kind === "CV" && (saved.paymentMethod ?? "").trim() && !savedIsCash) || (kind === "DV" && savedIsCash)) {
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
          <CashAdvanceActionHeader
            approval={approval}
            limitWarning={form.limitWarning}
            onAcknowledgeOverLimit={form.acknowledgeOverLimit}
            limitAcknowledgement={form.limitAcknowledgement}
            onConfirmLimitAcknowledgement={form.confirmLimitAcknowledgement}
            onDismissLimitAcknowledgement={form.dismissLimitAcknowledgement}
            mode={mode}
            hasApprovalSetup={form.hasApprovalSetup}
            amount={Number(form.values.amount) || 0}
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
              void form.submitEntry(CashAdvanceStatuses.ForApproval);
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
            summary={releaseSummary.data}
            nextReleaseAmount={mode === "view" && canCreateRelease ? remainingReleaseAmount : 0}
            releaseCurrency={form.values.currency}
            canCreatePayment={canStartPayment}
            canCreateCv={canStartPayment && allowsCvRelease && (mode !== "view" || form.record?.status === CashAdvanceStatuses.ForApproval || Boolean(releaseSummary.data?.permissions.canCreateCv))}
            canCreateDv={canStartPayment && allowsDvRelease && (mode !== "view" || form.record?.status === CashAdvanceStatuses.ForApproval || Boolean(releaseSummary.data?.permissions.canCreateDv))}
            showCvOption={allowsCvRelease}
            showDvOption={allowsDvRelease}
            onCreatePayment={(kind) => void handleCreatePayment(kind)}
          />
        <CashAdvanceDetailsFields
          canAddProjectName={canAddProjectName}
          currencyOptions={form.currencyOptions}
          errors={form.errors}
          isExchangeRateLoading={form.isExchangeRateLoading}
          isReadonly={isReadonly}
          isTransactionNumberReadonly={isReadonly || !form.isTransactionNumberManual}
          statusLabel={releaseSummary.data?.displayStatus ?? form.record?.displayStatus}
          projectOptions={projectOptions}
          values={form.values}
          onOpenPartyDrawer={() => {
            setIsRecipientPartyPending(false);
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
            } catch (cause) { toast.error(getApiErrorMessage(cause, "Could not save event date.")); }
          } : undefined}
        />
        <CashAdvanceEntrySection
          recordId={form.record?.id}
          transactionNo={form.record?.transNo ?? form.values.transNo}
          isView={isReadonly}
          statusSection={isReadonly ? <CashAdvanceStatusPanels summary={releaseSummary.data} isLoading={releaseSummary.isLoading} onRetry={() => void releaseSummary.refetch()} /> : undefined}
          historySection={form.record ? <CashAdvanceSettlementHistory summary={releaseSummary.data} number={isReadonly ? 8 : 6} isLoading={releaseSummary.isLoading} onRetry={() => void releaseSummary.refetch()} /> : undefined}
          line={recipientLine}
          recipientSection={
            <CashAdvanceRecipientFields
              values={form.values}
              errors={form.errors}
              limitSummary={form.limitSummary}
              isLimitSummaryLoading={form.isLimitSummaryLoading}
              isLimitSummaryError={form.isLimitSummaryError}
              limitEvaluation={form.record?.limitEvaluation ?? null}
              isReadonly={isReadonly}
              approvalRowId={approvalRowId}
              rowApproval={mode === "view" && form.record?.approvalAmountEnabled ? approval.canSetApprovedAmount ? approval.rowApproval : {
                amounts: { [approvalRowId]: form.values.approvedAmount ?? "" },
                errors: {},
                disabled: false,
                readOnly: true,
                onChange: () => undefined,
              } : undefined}
              responsibilityCenterOptions={responsibilityCenterOptions}
              onSelectRecipient={form.selectRecipient}
              onUpdateField={form.updateField}
              onOpenRecipientDrawer={() => {
                setPendingAccountingPartyRowId(null);
                setIsRecipientPartyPending(true);
                setIsPartyDrawerOpen(true);
              }}
              onOpenResponsibilityCenterDrawer={() => {
                setPendingAccountingResponsibilityCenterRowId(null);
                setIsRecipientResponsibilityCenterPending(true);
                setIsResponsibilityCenterDrawerOpen(true);
              }}
            />
          }
          releaseSection={form.record ?
            <>
              <CashAdvanceReleaseSection
                number={isReadonly ? 7 : 5}
                currency={form.values.currency}
                transactionNo={form.record?.transNo}
                requestedAmount={(Number(form.values.amount.replaceAll(",", "")) || 0).toFixed(2)}
                summary={releaseSummary.data}
                isLoading={releaseSummary.isLoading}
                isError={releaseSummary.isError}
                onRetry={() => void releaseSummary.refetch()}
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
            </> : undefined
          }
          accountCode={form.values.accountCode}
          accountTitle={form.values.accountTitle}
          remarks={form.values.remarks}
        />
        <TransactionSection collapsible number={isReadonly ? 10 : form.record ? 8 : 6} title="Attachments, Approval & Audit" flush>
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
          title={isRecipientPartyPending || pendingAccountingPartyRowId ? "Add Employee" : "Add Requestor Name"}
          onAddRecord={partyStore.addRecord}
          onClose={() => {
            setPendingAccountingPartyRowId(null);
            setIsRecipientPartyPending(false);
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
            } else if (isRecipientPartyPending) {
              form.setRecipient({
                partyCode: record.partyCodeNo,
                partyName,
                cashAdvanceBalance: record.cashAdvanceLimit ?? "",
                cashAdvanceLimit: record.cashAdvanceLimit ?? "",
                responsibilityCenter: record.defaultResponsibilityCenterName ?? "",
              });
            } else {
              form.selectRequestor({
                partyName,
                partyCode: record.partyCodeNo,
                partyTypes: record.partyTypes,
                availableCashAdvance: record.cashAdvanceLimit ?? "",
                cashAdvanceLimit: record.cashAdvanceLimit ?? "",
                defaultResponsibilityCenterName: record.defaultResponsibilityCenterName,
                defaultPaymentTypeId: record.defaultPaymentTypeId,
                defaultPaymentTypeName: record.defaultPaymentTypeName,
                defaultBankAccountId: record.defaultBankAccountId,
                defaultBank: record.defaultBank,
                defaultBankAccountNo: record.defaultBankAccountNo,
              });
            }
            setPendingAccountingPartyRowId(null);
            setIsRecipientPartyPending(false);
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
      <ResponsibilityCenterDrawer
        initialValues={responsibilityCenterInitialValues}
        isOpen={!isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => {
          setPendingAccountingResponsibilityCenterRowId(null);
          setIsRecipientResponsibilityCenterPending(false);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
        onSaved={(center) => {
          if (pendingAccountingResponsibilityCenterRowId) {
            form.updateAccountingEntries(
              replaceCashAdvanceRow(form.values.accountingEntries, pendingAccountingResponsibilityCenterRowId, {
                responsibilityCenter: center.name,
              }),
            );
          } else if (isRecipientResponsibilityCenterPending) {
            form.updateField("responsibilityCenter", center.name);
          }
          setPendingAccountingResponsibilityCenterRowId(null);
          setIsRecipientResponsibilityCenterPending(false);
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
      <WorkflowSaveConfirmDialog dialog={saveConfirmation.dialog} />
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

  if (currentStep === "CA" && summary && (summary.documents.length > 0 || (summary.pendingReleaseDocuments?.length ?? 0) > 0 || (summary.awaitingCheckReleaseDocuments?.length ?? 0) > 0 || (summary.journalVouchers?.length ?? 0) > 0)) {
    const releaseHref = (kind: "CV" | "DV") => `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}`;
    const [releaseStage, ...remainingStages] = createCashAdvanceWorkflowStages(summary);
    const hasSettlement = summary.documents.some((document) => document.purpose !== "ADVANCE_RELEASE") ||
      summary.outcome === "For Refund" || summary.outcome === "For Reimbursement";
    const laterStages: ModuleTransactionTrackerStep[] = (hasSettlement ? remainingStages : remainingStages.filter((stage) => stage.code !== "SETTLEMENT"))
      .map((stage) => stage.code === "LIQUIDATION" && stage.references.length === 0 ? { code: "JV", label: "Journal Voucher" } : stage);
    const firstReleaseOptions = nextReleaseAmount > 0 && !releaseStage.references.length ? [
      ...(canCreateDv ? [{ code: "DV", documentNo: "DV", label: "Disburse Cash (Disbursement Voucher)", href: releaseHref("DV") }] : []),
      ...(canCreateCv ? [{ code: "CV", documentNo: "CV", label: "Disburse Cash (Cash Voucher)", href: releaseHref("CV"), alternativeToPrevious: canCreateDv }] : []),
    ] : [];
    const additionalReleaseOptions: NonNullable<ModuleTransactionTrackerStep["references"]> = releaseStage.references.length > 0
      ? createCashAdvanceAdditionalReleaseReferences({ amount: nextReleaseAmount, sourceCaNo: cashAdvance?.no, currency: releaseCurrency, canCreateCv, canCreateDv })
      : [];
    const releaseStep: ModuleTransactionTrackerStep = additionalReleaseOptions.length
      ? { ...releaseStage, references: [...releaseStage.references, ...additionalReleaseOptions], referenceMenuLabel: "View releases or create another release" }
      : releaseStage;
    return <ModuleTransactionTracker
      label="Cash advance workflow"
      currentStep={currentStep}
      steps={[
        { code: "CA", label: "Cash Advance", documentNo: cashAdvance?.no },
        ...(firstReleaseOptions.length ? [...firstReleaseOptions, ...laterStages] : [releaseStep, ...laterStages]),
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
      ]}
    />
  );
}
