"use client";

import { useTransactionApprovalHistory } from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";

import { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";

import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { CashAdvanceLink, CashAdvanceStatuses, getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { CashVoucherAddLink, getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink, getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getCashAdvanceReference } from "@gr8books/frontend/products/books/hooks/cash-disbursement/shared/useCashAdvanceWorkflowSource";
import { useCashVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucher";
import { useDisbursementVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucher";
import { CashAdvanceWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashAdvanceWorkflowTracker";
import { ModuleStickyActionHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStickyActionHeader";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useCashAdvanceWorkflowJournal } from "@gr8books/frontend/products/books/hooks/cash-disbursement/shared/useCashAdvanceWorkflowJournal";

import {
  createCashAdvanceResponsibilityCenterDropdownOptions,
  createCashAdvanceResponsibilityCenterInitialValues,
  formatCashAdvanceAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/project-maintenance/useProjectMaintenance";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { replaceCashAdvanceRow, useCashAdvanceActionForm } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import type { CashAdvanceActionMode } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { CashAdvanceNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceNotFound";
import { CashAdvanceDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceDetailsFields";
import { CashAdvanceActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceActionHeader";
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
  const workflowTargetRef = useRef<"CV" | "DV" | null>(null);
  const form = useCashAdvanceActionForm(mode, recordId, (savedRecord) => {
    const target = workflowTargetRef.current;
    workflowTargetRef.current = null;
    if (!target) {
      router.push(CashAdvanceLink);
      return;
    }
    if (savedRecord.status !== CashAdvanceStatuses.Saved) {
      router.replace(getCashAdvanceViewLink(savedRecord.id));
      if (savedRecord.status === CashAdvanceStatuses.ForApproval) {
        showApprovalRequiredToast({
          moduleCode: "CA", moduleLabel: "Cash Advance", documentNo: savedRecord.transNo,
          referenceId: savedRecord.id,
          returnTo: `${target === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${new URLSearchParams({ sourceCaNo: savedRecord.transNo })}`,
          navigate: router.push,
        });
      } else {
        toast.error("Save and approve this Cash Advance before creating a payment voucher.");
      }
      return;
    }
    const query = new URLSearchParams({ sourceCaNo: savedRecord.transNo });
    router.push(`${target === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${query}`);
  });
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
  const cashVouchers = useCashVoucherStore((state) => state.vouchers);
  const releaseSummary = useQuery({
    queryKey: CashAdvanceQueryKeys.settlement(recordId ?? ""),
    queryFn: () => fetchCashAdvanceSettlement(recordId!),
    enabled: Boolean(recordId && form.record),
    refetchOnMount: "always",
  });
  const disbursementVouchers = useDisbursementVoucherStore((state) => state.vouchers);
  const linkedDisbursementVoucher = disbursementVouchers.find((voucher) =>
    form.record?.transNo && getCashAdvanceReference(voucher.voucherReferenceNo).toLowerCase() === form.record.transNo.toLowerCase() && voucher.status !== "Cancelled",
  );
  const linkedCashVoucher = cashVouchers.find((voucher) =>
    form.record?.transNo && getCashAdvanceReference(voucher.voucherReferenceNo).toLowerCase() === form.record.transNo.toLowerCase() && voucher.status !== "Cancelled",
  );
  const releasedDocument = releaseSummary.data?.documents.find((document) => document.purpose === "ADVANCE_RELEASE" && document.effective && (document.type === "CV" || document.type === "DV"));
  const linkedPayment = releasedDocument
    ? { id: releasedDocument.documentId, no: releasedDocument.number ?? "", kind: releasedDocument.type as "CV" | "DV" }
    : linkedDisbursementVoucher
    ? { id: linkedDisbursementVoucher.id, no: linkedDisbursementVoucher.voucherNo, kind: "DV" as const }
    : linkedCashVoucher ? { id: linkedCashVoucher.id, no: linkedCashVoucher.voucherNo, kind: "CV" as const } : undefined;
  const linkedJournal = useCashAdvanceWorkflowJournal(linkedPayment?.kind ?? "DV", linkedPayment?.no ?? "");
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
  if (form.isLoading) {
    return null;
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
          cashAdvance={{ id: form.record?.id, no: form.values.transNo }}
          payment={linkedPayment}
          journalVoucher={linkedJournal.data ?? undefined}
          canCreatePayment={!linkedPayment}
          canCreateJournal={Boolean(
            linkedPayment &&
            (releasedDocument || (linkedPayment.kind === "DV" ? linkedDisbursementVoucher?.status === "Posted" : linkedCashVoucher?.status === "Posted")) &&
            !linkedJournal.isLoading &&
            !linkedJournal.data,
          )}
          onCreatePayment={(kind) => {
            if (form.isSubmitting) return;
            if (form.record && !form.hasDiscardableChanges) {
              if (form.record.status !== CashAdvanceStatuses.Saved) {
                if (form.record.status === CashAdvanceStatuses.ForApproval) {
                  showApprovalRequiredToast({
                    moduleCode: "CA", moduleLabel: "Cash Advance", documentNo: form.record.transNo,
                    referenceId: form.record.id,
                    returnTo: `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${new URLSearchParams({ sourceCaNo: form.record.transNo })}`,
                    navigate: router.push,
                  });
                } else {
                  toast.error("Save and approve this Cash Advance before creating a payment voucher.");
                }
                return;
              }
              router.push(`${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${new URLSearchParams({ sourceCaNo: form.record.transNo })}`);
              return;
            }
            workflowTargetRef.current = kind;
            void form.submitEntry(form.hasApprovalSetup ? CashAdvanceStatuses.ForApproval : CashAdvanceStatuses.Saved).then((saved) => {
              if (!saved) workflowTargetRef.current = null;
            });
          }}
        />
        {form.record && releaseSummary.isLoading ? <p role="status" className="px-4 py-2 text-sm">Loading release information…</p> : null}
        {releaseSummary.isError ? <p role="alert" className="px-4 py-2 text-sm">Could not load release information. <button type="button" className="underline" onClick={() => void releaseSummary.refetch()}>Retry</button></p> : null}
        {releaseSummary.data ? <p className="px-4 py-2 text-sm">Release: {releaseSummary.data.releaseStatus} · Released amount: {formatCashAdvanceAmount(Number(releaseSummary.data.amounts.released))}</p> : null}
        {releaseSummary.data && form.record ? <div className="flex flex-wrap gap-3 px-4 pb-2 text-sm">
          {releaseSummary.data.documents.length === 0 ? <span>No cash documents linked yet.</span> : null}
          {releaseSummary.data.releaseStatus === "Partially Released" && releaseSummary.data.requestStatus === "Approved" ? <>
            {releaseSummary.data.permissions.canCreateCv && <Link className="underline" href={`${CashVoucherAddLink}?${new URLSearchParams({ sourceCaNo: form.record.transNo })}`}>Release remaining amount through CV</Link>}
            {releaseSummary.data.permissions.canCreateDv && <Link className="underline" href={`${DisbursementVoucherAddLink}?${new URLSearchParams({ sourceCaNo: form.record.transNo })}`}>Release remaining amount through DV</Link>}
          </> : null}
          {releaseSummary.data.outcome ? <span>Settlement: {releaseSummary.data.settlementStatus}</span> : null}
          {releaseSummary.data.outcome === "For Refund" && Number(releaseSummary.data.amounts.advanceOutstanding) > 0 ? <>
            <span>Unused advance to return: {formatCashAdvanceAmount(releaseSummary.data.amounts.advanceOutstanding)}</span>
            {releaseSummary.data.permissions.canCreateAr && !releaseSummary.data.documents.some((document) => document.purpose === "REFUND" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status)) && <Link className="underline" href={`${AcknowledgementReceiptHref}/add?${new URLSearchParams({ sourceCaNo: form.record.transNo, settlement: "refund" })}`}>Collect excess through AR</Link>}
            {releaseSummary.data.permissions.canCreateCr && !releaseSummary.data.documents.some((document) => document.purpose === "REFUND" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status)) && <Link className="underline" href={`${CollectionReceiptHref}/add?${new URLSearchParams({ sourceCaNo: form.record.transNo, settlement: "refund" })}`}>Collect excess through CR</Link>}
            {releaseSummary.data.permissions.canCreateOr && !releaseSummary.data.documents.some((document) => document.purpose === "REFUND" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status)) && <Link className="underline" href={`${OfficialReceiptHref}/add?${new URLSearchParams({ sourceCaNo: form.record.transNo, settlement: "refund" })}`}>Collect excess through OR</Link>}
          </> : null}
          {releaseSummary.data.outcome === "For Reimbursement" && Number(releaseSummary.data.amounts.reimbursementOutstanding) > 0 ? <>
            <span>Employee reimbursement: {formatCashAdvanceAmount(releaseSummary.data.amounts.reimbursementOutstanding)}</span>
            {!releaseSummary.data.documents.some((document) => document.purpose === "REIMBURSEMENT" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status)) ? <>
              {releaseSummary.data.permissions.canCreateCv && <Link className="underline" href={`${CashVoucherAddLink}?${new URLSearchParams({ sourceCaNo: form.record.transNo, settlement: "reimbursement" })}`}>Reimburse through CV</Link>}
              {releaseSummary.data.permissions.canCreateDv && <Link className="underline" href={`${DisbursementVoucherAddLink}?${new URLSearchParams({ sourceCaNo: form.record.transNo, settlement: "reimbursement" })}`}>Reimburse through DV</Link>}
            </> : null}
          </> : null}
          {releaseSummary.data.documents.map((document) => <Link key={document.id} className="underline" href={document.type === "AR" ? `${AcknowledgementReceiptHref}/view/${document.documentId}` : document.type === "CR" ? `${CollectionReceiptHref}/view/${document.documentId}` : document.type === "OR" ? `${OfficialReceiptHref}/view/${document.documentId}` : document.type === "CV" ? getCashVoucherViewLink(document.documentId) : getDisbursementVoucherViewLink(document.documentId)}>{document.number ?? document.documentId} · {document.status}</Link>)}
        </div> : null}
        </ModuleStickyActionHeader>
        <CashAdvanceDetailsFields
          currencyOptions={form.currencyOptions}
          errors={form.errors}
          isExchangeRateLoading={form.isExchangeRateLoading}
          isReadonly={isReadonly}
          statusLabel={form.record?.displayStatus}
          projectOptions={projectOptions}
          values={form.values}
          onOpenPartyDrawer={() => {
            setPendingItemPartyRowId(null);
            setIsPartyDrawerOpen(true);
          }}
          onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
          onOpenBankDrawer={() => setIsBankDrawerOpen(true)}
          onOpenPaymentTypeDrawer={() => setIsPaymentTypeDrawerOpen(true)}
          onUpdateCurrency={form.updateCurrency}
          onUpdateField={form.updateField}
        />
        <CashAdvanceEntrySection
          canAddDisbursementType={disbursementTypeStore.permissions.canCreate}
          accountCode={form.values.accountCode}
          accountTitle={form.values.accountTitle}
          remarks={form.values.remarks}
          error={form.errors.accountTitle ?? form.errors.items}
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
        <TransactionSection collapsible number={5} title="Attachments, Approval & Audit" flush>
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
          title="Add Employee"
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
                }),
              );
            } else {
              form.updateField("partyCode", record.partyCodeNo);
              form.updateField("partyName", partyName);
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
