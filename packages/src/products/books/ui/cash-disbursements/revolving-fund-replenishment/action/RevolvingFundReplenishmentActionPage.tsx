"use client";
import { getRevolvingFundReplenishmentSourceFunds, type RevolvingFundReplenishmentSourceFund } from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentSourceData";
import { useWorkflowSaveConfirmation } from "@gr8books/frontend/products/books/hooks/approval-management/useWorkflowSaveConfirmation";
import { WorkflowSaveConfirmDialog } from "@gr8books/frontend/products/books/ui/transaction-screen/WorkflowSaveConfirmDialog";
import {
  ModuleScopeRfr,
  RevolvingFundReplenishmentLink,
  RevolvingFundReplenishmentStatuses,
  getRevolvingFundReplenishmentViewLink,
  RevolvingFundReplenishmentAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { useRevolvingFundReplenishmentAuditTrail } from "@gr8books/frontend/products/books/hooks/cash-disbursements/revolving-fund-replenishment/useRevolvingFundReplenishmentAuditTrail";
import {
  useApprovalTransactionsForRecord,
  useTransactionApprovalHistory,
} from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";

import { Suspense, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

import { getRevolvingFundViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import {
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import {
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";


import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useCashVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucher";
import { useDisbursementVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucher";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { useRevolvingFundReplenishmentActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/revolving-fund-replenishment/useRevolvingFundReplenishmentActionPage";
import { useRevolvingFundReplenishmentApprovalActions } from "@gr8books/frontend/products/books/hooks/cash-disbursements/revolving-fund-replenishment/useRevolvingFundReplenishmentApprovalActions";
import { useRevolvingFundReplenishmentConfirmation } from "@gr8books/frontend/products/books/hooks/cash-disbursements/revolving-fund-replenishment/useRevolvingFundReplenishmentConfirmation";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenter";
import type {
  RevolvingFundReplenishmentActionMode,
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentStatus,
  RevolvingFundReplenishmentWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import { RevolvingFundReplenishmentActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/action/RevolvingFundReplenishmentActionHeader";
import { RevolvingFundReplenishmentApprovalDetail } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/action/RevolvingFundReplenishmentApprovalDetail";
import { RevolvingFundReplenishmentFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/action/RevolvingFundReplenishmentFileAttachmentFields";
import { RevolvingFundReplenishmentDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/action/RevolvingFundReplenishmentDetailsFields";
import { RevolvingFundReplenishmentEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/entries/RevolvingFundReplenishmentEntrySection";
import { TransactionActionPageSkeleton } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionActionPageSkeleton";
import { RevolvingFundReplenishmentNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/action/RevolvingFundReplenishmentNotFound";
import { RevolvingFundReplenishmentReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/reports/RevolvingFundReplenishmentReportPreview";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useFormSignatories } from "@gr8books/frontend/shared/hooks/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { getRevolvingFundReplenishmentReference } from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentData";

import {
  ModuleTransactionTracker,
  type ModuleTransactionTrackerStep,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function RevolvingFundReplenishmentActionPage({ mode }: { mode: RevolvingFundReplenishmentActionMode }) {
  return (
    <Suspense fallback={<TransactionActionPageSkeleton />}>
      <RevolvingFundReplenishmentActionPageContent mode={mode} />
    </Suspense>
  );
}

function RevolvingFundReplenishmentActionPageContent({ mode }: { mode: RevolvingFundReplenishmentActionMode }) {
  const router = useRouter();
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false);
  const [pendingSupplierEntryId, setPendingSupplierEntryId] = useState<string | null>(null);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterEntryId, setPendingResponsibilityCenterEntryId] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<RevolvingFundReplenishmentConfirmationAction | null>(null);
  const [approvalRemarks, setApprovalRemarks] = useState("");
  const partyStore = usePartiesStore();
  const projectStore = useProjectMaintenanceStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const page = useRevolvingFundReplenishmentActionPage({
    mode,
    onSaved: () => router.push(RevolvingFundReplenishmentLink),
  });
  const cashVouchers = useCashVoucherStore((state) => state.vouchers);
  const disbursementVouchers = useDisbursementVoucherStore((state) => state.vouchers);
  const firstRevolvingFund = page.values.entries.find((entry) => entry.revolvingFundId || entry.revolvingFundNo);
  const sourceRevolvingFunds = getRevolvingFundReplenishmentSourceFunds(page.values.entries);
  const sourceRevolvingFundId = firstRevolvingFund?.revolvingFundId || page.sourceRfId;
  const sourceRevolvingFundNo = firstRevolvingFund?.revolvingFundNo || page.sourceRfNo;
  const linkedDisbursementVoucher = disbursementVouchers.find((voucher) =>
    page.record?.transactionNo && getRevolvingFundReplenishmentReference(voucher.voucherReferenceNo).toLowerCase() === page.record.transactionNo.toLowerCase(),
  );
  const linkedCashVoucher = cashVouchers.find((voucher) =>
    page.record?.transactionNo && getRevolvingFundReplenishmentReference(voucher.voucherReferenceNo).toLowerCase() === page.record.transactionNo.toLowerCase(),
  );
  const linkedPayment = linkedDisbursementVoucher
    ? { id: linkedDisbursementVoucher.id, no: linkedDisbursementVoucher.voucherNo, kind: "DV" as const }
    : linkedCashVoucher
      ? { id: linkedCashVoucher.id, no: linkedCashVoucher.voucherNo, kind: "CV" as const }
      : undefined;
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const companyQuery = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined);
  const company = companyQuery.data;
  const { signatories } = useFormSignatories(ModuleScopeRfr);
  const hasApprovalSetup = useHasActiveApprovalWorkflow(ModuleScopeRfr);
  const approvalActions = useRevolvingFundReplenishmentApprovalActions();
  const approvalTransactionsQuery = useApprovalTransactionsForRecord(activeCompanyId, Boolean(page.record));
  const approvalTransaction = approvalTransactionsQuery.data?.find(
    (transaction) =>
      transaction.moduleScope === ModuleScopeRfr &&
      (transaction.referenceId === page.record?.id || transaction.referenceNo === page.record?.transactionNo),
  );
  const approvalHistoryQuery = useTransactionApprovalHistory(ModuleScopeRfr, page.record?.id);
  const auditTrailQuery = useRevolvingFundReplenishmentAuditTrail(page.record?.id, activeCompanyId);
  const confirmationActions = useRevolvingFundReplenishmentConfirmation({ approvalActions, approvalTransaction, hasApprovalSetup, page });
  const saveConfirmation = useWorkflowSaveConfirmation({ moduleCode: ModuleScopeRfr, amount: page.totals.totalAmount, documentLabel: "revolving fund replenishment", completedVerb: "approve" });
  async function saveDraftBeforeLeaving() {
    if (!page.record) {
      page.draft.clearDraft();
      return undefined;
    }
    if (page.record.status === RevolvingFundReplenishmentStatuses.Draft && page.isDirty) {
      return await page.saveForWorkflow(RevolvingFundReplenishmentStatuses.Draft);
    }
    return page.record;
  }
  async function handleBack() {
    if (page.isSubmitting) return;
    const savedRfr = await saveDraftBeforeLeaving();
    if (page.record && !savedRfr) return;
    router.push(RevolvingFundReplenishmentLink);
  }
  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if ((step.code === "CV" || step.code === "DV") && step.href) {
      router.push(step.href);
      return;
    }
    if (step.code !== "RF" || page.isSubmitting) return;
    if (!sourceRevolvingFundId) {
      toast.error("Copy from a Revolving Fund before navigating to its source.");
      return;
    }
    const savesDraft = page.record?.status === RevolvingFundReplenishmentStatuses.Draft && page.isDirty;
    if (savesDraft && !(await saveConfirmation.confirm({ asDraft: true }))) return;
    const savedRfr = await saveDraftBeforeLeaving();
    if (page.record && !savedRfr) return;
    const target = new URL(step.href ?? getRevolvingFundViewLink(sourceRevolvingFundId), window.location.origin);
    if (savedRfr) {
      target.searchParams.set("workflowRfrId", savedRfr.id);
      target.searchParams.set("workflowRfrNo", savedRfr.transactionNo);
    }
    router.push(`${target.pathname}${target.search}`);
  }
  async function handleCreatePayment(kind: "CV" | "DV") {
    if (page.isSubmitting) return;
    if (!firstRevolvingFund) {
      toast.error("Copy from a Revolving Fund before creating a payment.");
      return;
    }
    if (!page.isReadonly && !page.validate(RevolvingFundReplenishmentStatuses.ForApproval)) return;
    if (!page.isReadonly && !(await saveConfirmation.confirm())) return;
    const savedRfr = page.isReadonly ? page.record : await page.saveForWorkflow(RevolvingFundReplenishmentStatuses.ForApproval);
    if (!savedRfr) return;
    const query = new URLSearchParams({ sourceRfrId: savedRfr.id, sourceRfrNo: savedRfr.transactionNo });
    const nextHref = `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${query}`;
    if (savedRfr.status === RevolvingFundReplenishmentStatuses.ForApproval) {
      if (!page.record) router.replace(getRevolvingFundReplenishmentViewLink(savedRfr.id));
      showApprovalRequiredToast({ moduleCode: ModuleScopeRfr, moduleLabel: "Revolving Fund Replenishment", documentNo: savedRfr.transactionNo, referenceId: savedRfr.id, returnTo: nextHref, navigate: router.push });
      return;
    }
    if (savedRfr.status !== RevolvingFundReplenishmentStatuses.Approved) {
      toast.error("Save this Revolving Fund Replenishment before creating a payment.");
      return;
    }
    router.push(nextHref);
  }
  async function handleConfirmStatusAction() {
    if (!confirmation) return;
    const isSuccessful = await confirmationActions.execute(confirmation, approvalRemarks);
    if (isSuccessful) if (confirmation === "approve" || confirmation === "disapprove") setApprovalRemarks("");
    setConfirmation(null);
  }
  if (page.isRecordLoading) return <TransactionActionPageSkeleton />;
  if (page.isRecordMissing) return <RevolvingFundReplenishmentNotFound />;
  function handleCreateParty(record: PartyInformationRecord) {
    page.selectParty(record.partyCodeNo, getPartyDisplayName(record), record);
    setIsPartyDrawerOpen(false);
  }
  function handleOpenSupplierDrawer(rowId: string) {
    setPendingSupplierEntryId(rowId);
    setIsSupplierDrawerOpen(true);
  }
  function handleCreateSupplier(record: PartyInformationRecord) {
    if (pendingSupplierEntryId) {
      page.updateEntry(pendingSupplierEntryId, {
        employee: getPartyDisplayName(record),
        supplierCode: record.partyCodeNo,
        supplierName: getPartyDisplayName(record),
      });
    }
    setPendingSupplierEntryId(null);
    setIsSupplierDrawerOpen(false);
  }
  function handleOpenResponsibilityCenterDrawer(rowId: string) {
    setPendingResponsibilityCenterEntryId(rowId);
    setIsResponsibilityCenterDrawerOpen(true);
  }
  return (
    <>
      <WorkflowSaveConfirmDialog dialog={saveConfirmation.dialog} />
      <section className="grid gap-5">
        <RevolvingFundReplenishmentActionHeader
          canDecideApproval={Boolean(approvalTransaction?.canUpdateStatus)}
          confirmation={confirmation}
          hasApprovalSetup={hasApprovalSetup}
          isApprovalActionPending={approvalActions.isPending}
          page={page}
          onConfirm={handleConfirmStatusAction}
          onConfirmationChange={setConfirmation}
          onPreview={() => page.setIsPreviewOpen(true)}
          onBack={handleBack}
          approvalRemarks={approvalRemarks}
          onApprovalRemarksChange={setApprovalRemarks}
        />
        <RevolvingFundWorkflowTracker
          currentStep={ModuleScopeRfr}
          rf={sourceRevolvingFundId ? { id: sourceRevolvingFundId, no: sourceRevolvingFundNo } : undefined}
          rfList={sourceRevolvingFunds}
          rfr={{ id: page.record?.id, no: page.values.transactionNo }}
          payment={linkedPayment}
          canCreatePayment={!linkedPayment}
          onStepClick={handleTrackerStepClick}
          onCreatePayment={handleCreatePayment}
        />
        <RevolvingFundReplenishmentDetailsFields
          canAddPartyName={partyStore.permissions.canCreate}
          canAddProjectName={projectStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          page={page}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
          onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
          onOpenResponsibilityCenterDrawer={() => {
            setPendingResponsibilityCenterEntryId(null);
            setIsResponsibilityCenterDrawerOpen(true);
          }}
        />
        <RevolvingFundReplenishmentEntrySection
          canAddSupplierName={partyStore.permissions.canCreate}
          page={page}
          onOpenSupplierDrawer={handleOpenSupplierDrawer}
          onOpenResponsibilityCenterDrawer={handleOpenResponsibilityCenterDrawer}
        />
        <TransactionSection collapsible number={6} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleName="Revolving Fund Replenishment" recordId={page.record?.id} isUnsaved={!page.record?.id}
            attachments={<RevolvingFundReplenishmentFileAttachmentFields page={page} />}
            approvalDetails={hasApprovalSetup && page.values.status === RevolvingFundReplenishmentStatuses.ForApproval && approvalTransaction ?
              <RevolvingFundReplenishmentApprovalDetail
                hasApprovalSetup={hasApprovalSetup}
                isActionPending={approvalActions.isPending}
                status={page.values.status as RevolvingFundReplenishmentStatus}
                transaction={approvalTransaction}
              /> : undefined
            }
            approvalHistory={(() => {
              if (approvalHistoryQuery.isFetching && !approvalHistoryQuery.data) return [{ label: "Loading approval history", detail: "Please wait while approval activity loads." }];
              if (approvalHistoryQuery.isError) return [{ label: "Approval history unavailable", detail: "Could not load approval activity. Try refreshing.", rejected: true }];
              const events = approvalHistoryQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
              if (events.length) {
                return events.map((event) => ({
                  label: event.label,
                  detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
                }));
              }
              if (!approvalTransaction) {
                return [{ label: "No approval history", detail: "This replenishment has not been submitted for approval." }];
              }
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
                  : [{ label: "Not saved", detail: "Audit events will appear after this replenishment is saved." }]
            }
          />
        </TransactionSection>
      </section>
      <PartiesDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        title="Add Party"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={handleCreateParty}
      />
      <PartiesDrawer
        isOpen={!page.isReadonly && isSupplierDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Vendor"
        title="Add Vendor"
        onAddRecord={partyStore.addRecord}
        onClose={() => {
          setPendingSupplierEntryId(null);
          setIsSupplierDrawerOpen(false);
        }}
        onCreateParty={handleCreateSupplier}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => {
          setPendingResponsibilityCenterEntryId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
        onSaved={(center) => {
          if (pendingResponsibilityCenterEntryId) {
            page.updateEntry(pendingResponsibilityCenterEntryId, {
              responsibilityCenterCode: center.code,
              responsibilityCenterName: center.name,
            });
          } else {
            page.updateField("responsibilityCenterCode", center.code);
            page.updateField("responsibilityCenter", center.name);
          }
          setPendingResponsibilityCenterEntryId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
      />
      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={(project) => {
          page.updateField("projectCode", project.projectCode);
          page.updateField("projectName", project.projectName);
          page.updateField("projectId", project.id);
          setIsProjectDrawerOpen(false);
        }}
      />
      <RevolvingFundReplenishmentReportPreview
        isOpen={page.isPreviewOpen}
        onClose={() => page.setIsPreviewOpen(false)}
        page={page}
        signatories={signatories}
        company={company}
      />
    </>
  );
}

function RevolvingFundWorkflowTracker({
  currentStep,
  rf,
  rfList = [],
  rfr,
  payment,
  paymentNo,
  canCreateReplenishment = false,
  canCreatePayment = false,
  onStepClick,
  onCreatePayment,
}: {
  currentStep: "RF" | "RFR" | "DV" | "CV";
  rf?: RevolvingFundReplenishmentWorkflowDocument;
  rfList?: RevolvingFundReplenishmentSourceFund[];
  rfr?: RevolvingFundReplenishmentWorkflowDocument;
  payment?: RevolvingFundReplenishmentWorkflowDocument & { kind: "CV" | "DV" };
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
      showAllSteps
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
          transactions: rfList.map((fund) => ({
            documentNo: fund.no ?? "",
            href: fund.id ? getRevolvingFundViewLink(fund.id) : undefined,
          })),
        },
        {
          code: "RFR",
          label: "Revolving Fund Replenishment",
          documentNo: rfr?.no,
          href:
            currentStep !== "RFR" && rfr?.id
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
