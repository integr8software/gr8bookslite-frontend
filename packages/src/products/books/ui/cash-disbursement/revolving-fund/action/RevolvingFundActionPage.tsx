"use client";
import { useWorkflowSaveConfirmation } from "@gr8books/frontend/products/books/hooks/approval-management/useWorkflowSaveConfirmation";
import { WorkflowSaveConfirmDialog } from "@gr8books/frontend/products/books/ui/transaction-screen/WorkflowSaveConfirmDialog";
import { useRevolvingFundAuditTrail } from "@gr8books/frontend/products/books/hooks/cash-disbursement/revolving-fund/useRevolvingFundAuditTrail";
import { useRelatedRevolvingFundReplenishment } from "@gr8books/frontend/products/books/hooks/cash-disbursement/revolving-fund/useRelatedRevolvingFundReplenishment";
import {
  useApprovalTransactionsForRecord,
  useTransactionApprovalHistory,
} from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { RevolvingFundLink, RevolvingFundStatuses, getRevolvingFundViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { ModuleScopeRfr, RevolvingFundReplenishmentAddLink, RevolvingFundReplenishmentStatuses, getRevolvingFundReplenishmentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";

import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import {
  getRevolvingFundPartyResponsibilityCenter,
  getRevolvingFundSupplierAutoFill,
} from "@gr8books/frontend/products/books/data/cash-disbursement/revolving-fund/RevolvingFundData";
import { createEwtOptions, createVatOptions } from "@gr8books/frontend/shared/data/tax/TaxData";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useRevolvingFundActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/revolving-fund/useRevolvingFundActionPage";
import { useRevolvingFundCopyFrom } from "@gr8books/frontend/products/books/hooks/cash-disbursement/revolving-fund/useRevolvingFundCopyFrom";
import { useRevolvingFundConfirmation } from "@gr8books/frontend/products/books/hooks/cash-disbursement/revolving-fund/useRevolvingFundConfirmation";
import { useRevolvingFundApprovalActions } from "@gr8books/frontend/products/books/hooks/cash-disbursement/revolving-fund/useRevolvingFundApprovalActions";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType";
import { useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { DisbursementTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/disbursement-type/DisbursementTypeQueryKeys";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import type {
  RevolvingFundActionMode,
  RevolvingFundConfirmationAction,
  RevolvingFundStatus,
  RevolvingFundWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceDrawer";
import { FundMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/fund-maintenance/FundMaintenanceDrawer";
import { useFundMaintenancePermissions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundMaintenancePermissions";
import { FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { RevolvingFundActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/action/RevolvingFundActionHeader";
import { RevolvingFundDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/action/RevolvingFundDetailsFields";
import { RevolvingFundFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/action/RevolvingFundFileAttachmentFields";
import { RevolvingFundApprovalDetail } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/action/RevolvingFundApprovalDetail";
import { RevolvingFundEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/entries/RevolvingFundEntrySection";
import { TransactionActionPageSkeleton } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionActionPageSkeleton";
import { RevolvingFundNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/action/RevolvingFundNotFound";
import { RevolvingFundReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/reports/RevolvingFundReportPreview";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useFormSignatories } from "@gr8books/frontend/shared/hooks/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import {
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";

import {
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";

import {
  ModuleTransactionTracker,
  type ModuleTransactionTrackerStep,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function RevolvingFundActionPage({ mode }: { mode: RevolvingFundActionMode }) {
  const router = useRouter();
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RF");
  const queryClient = useQueryClient();
  const [confirmation, setConfirmation] = useState<RevolvingFundConfirmationAction | null>(null);
  const [approvalRemarks, setApprovalRemarks] = useState("");
  const [isDisbursementTypeDrawerOpen, setIsDisbursementTypeDrawerOpen] = useState(false);
  const [pendingDisbursementTypeItemId, setPendingDisbursementTypeItemId] = useState<string | null>(null);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false);
  const [pendingSupplierItemId, setPendingSupplierItemId] = useState<string | null>(null);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [isEntryResponsibilityCenterDrawerOpen, setIsEntryResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterItemId, setPendingResponsibilityCenterItemId] = useState<string | null>(null);
  const partyStore = usePartyManagementStore();
  const disbursementTypeStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const projectStore = useProjectMaintenanceStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const taxCodesQuery = useAlphanumericTaxCodes();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatOptions = useMemo(() => createVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes), [taxCodes]);
  const page = useRevolvingFundActionPage({ mode, onSaved: () => router.push(RevolvingFundLink) });
  const [isFundDrawerOpen, setIsFundDrawerOpen] = useState(false);
  const fundPermissions = useFundMaintenancePermissions(!page.isReadonly);
  const copyFrom = useRevolvingFundCopyFrom(page);
  const relatedRfrQuery = useRelatedRevolvingFundReplenishment(page.record?.id, activeCompanyId, activeBranchId);
  const relatedRfr = relatedRfrQuery.data?.data.find((record) => record.status !== RevolvingFundReplenishmentStatuses.Cancelled);
  const approvalActions = useRevolvingFundApprovalActions();
  const approvalTransactionsQuery = useApprovalTransactionsForRecord(activeCompanyId, Boolean(page.record));
  const approvalTransaction = approvalTransactionsQuery.data?.find(
    (transaction) =>
      transaction.moduleScope === "RF" &&
      (transaction.referenceId === page.record?.id || transaction.referenceNo === page.record?.transactionNo),
  );
  const confirmationActions = useRevolvingFundConfirmation({ approvalActions, approvalTransaction, hasApprovalSetup, page });
  async function handleConfirmStatusAction() {
    if (!confirmation) return;
    const isSuccessful = await confirmationActions.execute(confirmation, approvalRemarks);
    // Close on failure too: the error toast says what to fix; approval remarks are kept for a retry.
    if (isSuccessful) if (confirmation === "approve" || confirmation === "disapprove") setApprovalRemarks("");
    setConfirmation(null);
  }
  const approvalHistoryQuery = useTransactionApprovalHistory("RF", page.record?.id);
  const auditTrailQuery = useRevolvingFundAuditTrail(page.record?.id, activeCompanyId);
  const company = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined).data;
  const { signatories } = useFormSignatories("RF");
  const saveConfirmation = useWorkflowSaveConfirmation({ moduleCode: "RF", amount: page.totals.disburseAmount, documentLabel: "revolving fund voucher", completedVerb: "approve" });
  async function handleTrackerStepClick(step: { code: string }) {
    if (step.code !== ModuleScopeRfr || page.isSubmitting) return;
    // Replenishment needs released cash, so a user who may release it can do both from the save dialog.
    const choice = page.isReadonly ? "save" : await saveConfirmation.confirmChoice({ allowRelease: page.canReleaseCash });
    if (!choice) return;
    let savedRf = page.isReadonly ? page.record : await page.saveForWorkflow(RevolvingFundStatuses.ForApproval);
    if (!savedRf) return;
    const query = new URLSearchParams({ sourceRfId: savedRf.id, sourceRfNo: savedRf.transactionNo });
    const nextHref = `${RevolvingFundReplenishmentAddLink}?${query}`;
    if (savedRf.status === RevolvingFundStatuses.ForApproval) {
      if (!page.record) router.replace(getRevolvingFundViewLink(savedRf.id));
      showApprovalRequiredToast({ moduleCode: "RF", moduleLabel: "Revolving Fund", documentNo: savedRf.transactionNo, referenceId: savedRf.id, returnTo: nextHref, navigate: router.push });
      return;
    }
    // A voucher saved from the Add/Edit page leaves the form, so another click cannot save it again.
    const leaveSavedForm = (id: string) => {
      if (!page.isReadonly) router.replace(getRevolvingFundViewLink(id));
    };
    if (savedRf.status !== RevolvingFundStatuses.Approved) {
      toast.error("Save this Revolving Fund before creating a replenishment.");
      leaveSavedForm(savedRf.id);
      return;
    }
    if (!savedRf.releasedAt && choice === "release") savedRf = (await page.releaseCashForSaved(savedRf)) ?? savedRf;
    if (!savedRf.releasedAt) {
      toast.error(
        page.canReleaseCash
          ? `${savedRf.transactionNo} is saved, but its cash is not released yet. Use Release Cash on it before creating a Revolving Fund Replenishment.`
          : `${savedRf.transactionNo} cannot be replenished until its cash is released. Ask a user with Release Cash access to release it first.`,
      );
      leaveSavedForm(savedRf.id);
      return;
    }
    const existingRfrId = relatedRfr?.id ?? new URLSearchParams(window.location.search).get("workflowRfrId");
    router.push(existingRfrId ? getRevolvingFundReplenishmentViewLink(existingRfrId) : nextHref);
  }
  if (page.isRecordLoading) return <TransactionActionPageSkeleton />;
  if (page.isRecordMissing) return <RevolvingFundNotFound />;
  function handleOpenDisbursementTypeDrawer(rowId: string) {
    setPendingDisbursementTypeItemId(rowId);
    setIsDisbursementTypeDrawerOpen(true);
  }
  function handleCreateDisbursementType(record?: DisbursementType) {
    void queryClient.invalidateQueries({ queryKey: DisbursementTypeQueryKeys.all() });
    if (pendingDisbursementTypeItemId) {
      const name =
        record?.disbursementTypeName ||
        (record as unknown as { defaultAccountName?: string })?.defaultAccountName ||
        (record as unknown as { name?: string })?.name ||
        "";
      if (name) {
        const disbursementAccount = record?.generatedAccounts?.find((account) => account.role === "EXPENSE") ?? record?.generatedAccounts?.[0];
        const accountCode = disbursementAccount?.accountCode || (record as unknown as { accountCode?: string })?.accountCode || "";
        const accountTitle = disbursementAccount?.accountTitle || (record as unknown as { accountTitle?: string })?.accountTitle || "";
        page.updateItem(pendingDisbursementTypeItemId, {
          disbursementType: name,
          type: name,
          accountCode,
          accountTitle,
        });
      }
    }
    setPendingDisbursementTypeItemId(null);
    setIsDisbursementTypeDrawerOpen(false);
  }
  function handleCreateParty(record: PartyInformationRecord) {
    const responsibilityCenter = getRevolvingFundPartyResponsibilityCenter(record, responsibilityCenterStore.centers);
    page.updateField("partyCode", record.partyCodeNo);
    page.updateField("partyId", record.id);
    page.updateField("partyName", getPartyDisplayName(record));
    if (responsibilityCenter.responsibilityCenterCode || responsibilityCenter.responsibilityCenter) {
      page.updateField("responsibilityCenterCode", responsibilityCenter.responsibilityCenterCode);
      page.updateField("responsibilityCenter", responsibilityCenter.responsibilityCenter);
    } else {
      page.updateField("responsibilityCenterCode", "");
      page.updateField("responsibilityCenter", "");
    }
    setIsPartyDrawerOpen(false);
  }
  function handleOpenSupplierDrawer(rowId: string) {
    setPendingSupplierItemId(rowId);
    setIsSupplierDrawerOpen(true);
  }
  function handleCreateSupplier(record: PartyInformationRecord) {
    void queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.all() });
    if (pendingSupplierItemId) {
      const currentItem = page.values.items.find((item) => item.id === pendingSupplierItemId);
      const autoFill = getRevolvingFundSupplierAutoFill(record, currentItem, {
        responsibilityCenters: responsibilityCenterStore.centers,
        vatOptions,
        ewtOptions,
        taxCodes,
      });
      page.updateItem(pendingSupplierItemId, autoFill);
    }
    setPendingSupplierItemId(null);
    setIsSupplierDrawerOpen(false);
  }
  function handleOpenEntryResponsibilityCenterDrawer(rowId: string) {
    setPendingResponsibilityCenterItemId(rowId);
    setIsEntryResponsibilityCenterDrawerOpen(true);
  }
  function handleCreateEntryResponsibilityCenter(center: ResponsibilityCenter) {
    if (pendingResponsibilityCenterItemId) {
      page.updateItem(pendingResponsibilityCenterItemId, {
        responsibilityCenterCode: center.code,
        responsibilityCenterName: center.name,
      });
    }
    setPendingResponsibilityCenterItemId(null);
    setIsEntryResponsibilityCenterDrawerOpen(false);
  }
  return (
    <>
      <WorkflowSaveConfirmDialog dialog={saveConfirmation.dialog} />
      <section className="grid gap-5">
        <RevolvingFundActionHeader
          canDecideApproval={Boolean(approvalTransaction?.canUpdateStatus)}
          replenishmentNo={relatedRfr?.transactionNo ?? null}
          copyFromRecords={copyFrom.records}
          isCopyFromApplying={copyFrom.isApplying}
          isCopyFromLoading={copyFrom.isLoading}
          onCopyFrom={copyFrom.apply}
          onCopyFromOpen={copyFrom.refresh}
          onCopyFromRefresh={copyFrom.refresh}
          confirmation={confirmation}
          hasApprovalSetup={hasApprovalSetup}
          isApprovalActionPending={approvalActions.isPending}
          onConfirm={handleConfirmStatusAction}
          onConfirmationChange={setConfirmation}
          onPreview={() => page.setIsPreviewOpen(true)}
          page={page}
          approvalRemarks={approvalRemarks}
          onApprovalRemarksChange={setApprovalRemarks}
        />
        {page.record && (relatedRfrQuery.isLoading ? <p role="status" className="text-sm text-darknavy/60">Loading linked replenishments…</p> : relatedRfrQuery.isError ? <p role="alert" className="text-sm text-darknavy">Could not load linked replenishments. <button type="button" className="underline" onClick={() => void relatedRfrQuery.refetch()}>Retry</button></p> : null)}
        <RevolvingFundWorkflowTracker
          currentStep="RF"
          rf={{ id: page.record?.id, no: page.values.transactionNo }}
          rfr={relatedRfr ? { id: relatedRfr.id, no: relatedRfr.transactionNo } : undefined}
          canCreateReplenishment
          onStepClick={handleTrackerStepClick}
        />
        <RevolvingFundDetailsFields
          canAddFund={fundPermissions.canCreate}
          onOpenFundDrawer={() => setIsFundDrawerOpen(true)}
          canAddPartyName={partyStore.permissions.canCreate}
          canAddProjectName={projectStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          page={page}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
          onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
          onOpenResponsibilityCenterDrawer={() => setIsResponsibilityCenterDrawerOpen(true)}
        />
        <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={[]} number={3} matchDataEntrySizing />
        <RevolvingFundEntrySection
          canAddDisbursementType={disbursementTypeStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          canAddSupplier={partyStore.permissions.canCreate}
          page={page}
          onOpenDisbursementTypeDrawer={handleOpenDisbursementTypeDrawer}
          onOpenResponsibilityCenterDrawer={handleOpenEntryResponsibilityCenterDrawer}
          onOpenSupplierDrawer={handleOpenSupplierDrawer}
        />
        <TransactionSection collapsible number={7} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            moduleName="Revolving Fund"
            recordId={page.record?.id} isUnsaved={!page.record?.id}
            attachments={<RevolvingFundFileAttachmentFields page={page} />}
            approvalDetails={
              hasApprovalSetup && page.values.status === RevolvingFundStatuses.ForApproval && approvalTransaction ? (
                <RevolvingFundApprovalDetail
                  hasApprovalSetup={hasApprovalSetup}
                  isActionPending={approvalActions.isPending}
                  onRequestConfirmation={(action, remarks) => {
                    if (remarks !== undefined) setApprovalRemarks(remarks);
                    setConfirmation(action);
                  }}
                  status={page.values.status as RevolvingFundStatus}
                  transaction={approvalTransaction}
                />
              ) : undefined
            }
            approvalHistory={(() => {
              if (approvalHistoryQuery.isFetching && !approvalHistoryQuery.data) return [{ label: "Loading approval history", detail: "Please wait while approval activity loads." }];
              if (approvalHistoryQuery.isError) return [{ label: "Approval history unavailable", detail: "Could not load approval activity. Try refreshing.", rejected: true }];
              const events = approvalHistoryQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
              if (events.length)
                return events.map((event) => ({
                  label: event.label,
                  detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
                }));
              if (!approvalTransaction)
                return [{ label: "No approval history", detail: "This transaction has not been submitted for approval." }];
              return [
                { label: "Submitted for approval", detail: new Date(approvalTransaction.requestedAt).toLocaleString(), completed: true },
                ...approvalTransaction.approvers
                  .slice()
                  .sort((first, second) => first.sequence - second.sequence)
                  .map((approver) => ({
                    label: approver.status,
                    detail: `Level ${approver.sequence} · ${approver.name}${approver.approvedAt ? ` · ${new Date(approver.approvedAt).toLocaleString()}` : ""}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
                    active: approver.userId === approvalTransaction.currentApproverId,
                    completed: approver.status.toLowerCase() === "approved",
                  })),
              ];
            })()}
            auditTrail={
              auditTrailQuery.data?.length
                ? auditTrailQuery.data.map((event) => ({
                    label: event.label,
                    detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
                  }))
                : page.record
                  ? [
                      {
                        label: "Created",
                        detail: `${page.record.createdBy} · ${new Date(page.record.createdAt).toLocaleString()}`,
                        completed: true,
                      },
                    ]
                  : [{ label: "Not saved", detail: "Audit events will appear after this fund is saved." }]
            }
          />
        </TransactionSection>
      </section>
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Employee"
        title="Add Custodian"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={handleCreateParty}
      />
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isSupplierDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Vendor"
        title="Add Supplier/Payee"
        onAddRecord={partyStore.addRecord}
        onClose={() => {
          setPendingSupplierItemId(null);
          setIsSupplierDrawerOpen(false);
        }}
        onCreateParty={handleCreateSupplier}
      />
      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={(project) => {
          page.updateField("projectCode", project.projectCode);
          page.updateField("projectName", project.projectName);
        }}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => setIsResponsibilityCenterDrawerOpen(false)}
        onSaved={(center) => {
          page.updateField("responsibilityCenterCode", center.code);
          page.updateField("responsibilityCenter", center.name);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && isEntryResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => {
          setPendingResponsibilityCenterItemId(null);
          setIsEntryResponsibilityCenterDrawerOpen(false);
        }}
        onSaved={handleCreateEntryResponsibilityCenter}
      />
      <DisbursementTypeDrawer
        isOpen={!page.isReadonly && isDisbursementTypeDrawerOpen}
        kind="disbursement"
        mode="add"
        permissions={disbursementTypeStore.permissions}
        onClose={() => {
          setPendingDisbursementTypeItemId(null);
          setIsDisbursementTypeDrawerOpen(false);
        }}
        onSaved={handleCreateDisbursementType}
      />
      {!page.isReadonly && isFundDrawerOpen ? (
        <FundMaintenanceDrawer
          mode="add"
          defaultClassification="REVOLVING_FUND"
          branchUnitId={activeBranchId}
          onClose={() => setIsFundDrawerOpen(false)}
          onSaved={() => {
            // A new fund stays Pending until its establishment is paid, so it is not selected here (decision 2026-12-01).
            setIsFundDrawerOpen(false);
            void queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all });
          }}
        />
      ) : null}
      <RevolvingFundReportPreview
        isOpen={page.isPreviewOpen}
        onClose={() => page.setIsPreviewOpen(false)}
        page={page}
        signatories={signatories}
        company={company}
        vatOptions={vatOptions}
      />
    </>
  );
}

function RevolvingFundWorkflowTracker({
  currentStep,
  rf,
  rfr,
  payment,
  paymentNo,
  canCreateReplenishment = false,
  canCreatePayment = false,
  onStepClick,
  onCreatePayment,
}: {
  currentStep: "RF" | typeof ModuleScopeRfr | "DV" | "CV";
  rf?: RevolvingFundWorkflowDocument;
  rfr?: RevolvingFundWorkflowDocument;
  payment?: RevolvingFundWorkflowDocument & { kind: "CV" | "DV" };
  paymentNo?: string;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
  onCreatePayment?: (kind: "CV" | "DV") => void;
}) {
  const replenishmentSource = rf?.id ? new URLSearchParams({ sourceRfId: rf.id, ...(rf.no ? { sourceRfNo: rf.no } : {}) }) : null;
  const paymentSource = rfr?.id ? new URLSearchParams({ sourceRfrId: rfr.id, ...(rfr.no ? { sourceRfrNo: rfr.no } : {}) }) : null;
  const replenishmentAddHref = replenishmentSource
    ? `${RevolvingFundReplenishmentAddLink}?${replenishmentSource}`
    : RevolvingFundReplenishmentAddLink;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : (payment?.kind ?? "DV/CV");
  const paymentHref = payment?.id
    ? payment.kind === "CV"
      ? getCashVoucherViewLink(payment.id)
      : getDisbursementVoucherViewLink(payment.id)
    : canCreatePayment
      ? `${DisbursementVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}`
      : undefined;

  return (
    <ModuleTransactionTracker
      label="Revolving fund workflow"
      currentStep={currentStep}
      onStepClick={
        onStepClick || onCreatePayment
          ? (step) => {
              if ((step.code === "DV" || step.code === "CV") && canCreatePayment && !payment?.id && onCreatePayment) {
                onCreatePayment(step.code);
                return;
              }
              onStepClick?.(step);
            }
          : undefined
      }
      steps={[
        {
          code: "RF",
          label: "Revolving Fund",
          documentNo: rf?.no,
          href: currentStep !== "RF" && rf?.id ? getRevolvingFundViewLink(rf.id) : undefined,
        },
        {
          code: ModuleScopeRfr,
          label: "Revolving Fund Replenishment",
          documentNo: rfr?.no,
          href:
            currentStep !== ModuleScopeRfr && rfr?.id
              ? getRevolvingFundReplenishmentViewLink(rfr.id)
              : canCreateReplenishment
                ? replenishmentAddHref
                : undefined,
        },
        ...(paymentStep === "DV/CV"
          ? [
              {
                code: "DV",
                label: "Disbursement Voucher",
                href: canCreatePayment ? `${DisbursementVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined,
              },
              {
                code: "CV",
                label: "Cash Voucher",
                href: canCreatePayment ? `${CashVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined,
                alternativeToPrevious: true,
              },
            ]
          : [
              {
                code: paymentStep,
                label: paymentStep === "DV" ? "Disbursement Voucher" : "Cash Voucher",
                documentNo: payment?.no ?? paymentNo,
                href: paymentHref,
              },
            ]),
      ]}
    />
  );
}
