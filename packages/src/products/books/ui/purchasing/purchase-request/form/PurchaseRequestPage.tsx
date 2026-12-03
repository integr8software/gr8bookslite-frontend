"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import { ArrowLeft, Eye, Trash2 } from "lucide-react";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import {
  PurchaseRequestDownstreamWorkflowQueryParamKeys,
  PurchaseRequestHref,
  PurchaseRequestWorkflowQueryParamKeys,
  PurchaseRequestWorkflowQueryParams,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { PurchaseJournalModuleCode } from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import { PurchaseOrderHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import {
  AccountsPayableVoucherHref,
  AccountsPayableVoucherModuleCode,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { useCashVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucher";
import { isCopyablePurchaseRequest } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { getPurchaseRequestEditLockReason } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import { isDiscardablePurchaseOrder } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { ResponsibilityCenterInitialFormValues } from "@gr8books/frontend/products/books/data/financial-maintenance/responsibility-center/ResponsibilityCenterData";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { getDefaultPartyPurchaseType } from "@gr8books/frontend/products/books/data/party-management/PartyPurchaseTypeData";
import { createProjectCodeLookupOptions } from "@gr8books/frontend/products/books/data/financial-maintenance/project-maintenance/ProjectMaintenanceLookupData";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PartyAddress, PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { PurchaseRequestFormValues } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { ProjectMaintenance } from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { usePurchaseRequestFormPage } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequestFormPage";
import { usePurchaseOrderStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrder";
import { useAccountsPayableVoucherStore } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { useDisbursementVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucher";
import { usePurchaseRequestApprovalHistory } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequestApprovalHistory";
import { usePurchaseRequestSupportQueries } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequestSupportQueries";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceDrawer";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { PurchaseRequestDetailsForm } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/form/PurchaseRequestFieldContent";
import { PurchaseRequestFormHeader } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/form/PurchaseRequestPageHeader";
import { PurchaseRequestEntrySection, PurchaseRequestTotalsSummary } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/entries/PurchaseRequestEntrySection";
import { PurchaseRequestPreviewDrawer } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/reports/PurchaseRequestPreviewDrawer";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable, type ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { PurchaseRequestFileAttachmentFields } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/action/PurchaseRequestFileAttachmentFields";
import { applyPurchaseRequestOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/PurchaseRequestOcrMapper";
import { recordPurchaseRequestView, type PurchaseRequestApprovalHistory, type PurchaseRequestAuditEvent } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestApi";
import { PurchaseRequestQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestQueryKeys";
import type { ModuleApprovalTimelineItem } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

const PurchaseRequestApprovalStatus = {
  Approved: "APPROVED",
  Disapproved: "DISAPPROVED",
  ForApproval: "FOR_APPROVAL",
  Rejected: "REJECTED",
  ReturnedForRevision: "RETURNED FOR REVISION",
} as const;

const ActiveRecordStatus = "Active";

export function PurchaseRequestActionPage() {
  return (
    <Suspense fallback={<PurchaseRequestFormSkeleton />}>
      <PurchaseRequestActionPageInner />
    </Suspense>
  );
}

function PurchaseRequestActionPageInner() {
  const page = usePurchaseRequestFormPage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const purchaseOrderStore = usePurchaseOrderStore();
  const accountsPayableVoucherStore = useAccountsPayableVoucherStore();
  const disbursementVoucherStore = useDisbursementVoucherStore();
  const cashVouchers = useCashVoucherStore((state) => state.vouchers);
  const workflowApvId = searchParams.get(PurchaseRequestWorkflowQueryParams.apvId) ?? "";
  const workflowDvId = searchParams.get(PurchaseRequestWorkflowQueryParams.dvId) ?? "";
  const relatedPurchaseOrder = purchaseOrderStore.orders.find(
    (order) =>
      (Boolean(page.existingRequest?.id) && order.purchaseRequestId === page.existingRequest?.id) ||
      (Boolean(page.values.transNo.trim()) && order.prNo.trim().toLowerCase() === page.values.transNo.trim().toLowerCase()),
  );
  const relatedApv = useMemo(() => {
    const workflowApv = accountsPayableVoucherStore.records.find((voucher) => voucher.id === workflowApvId);
    if (workflowApv) return workflowApv;
    if (!relatedPurchaseOrder) return undefined;
    const purchaseOrderRefs = [relatedPurchaseOrder.id, relatedPurchaseOrder.transNo];
    return accountsPayableVoucherStore.records.find((voucher) =>
      purchaseOrderRefs.some((reference) =>
        referenceMatches(voucher.referenceNo, reference) ||
        voucher.expenseLines.some((line) => referenceMatches(line.referenceNo, reference)),
      ),
    );
  }, [accountsPayableVoucherStore.records, relatedPurchaseOrder, workflowApvId]);
  const relatedDv = useMemo(() => {
    const workflowDv = disbursementVoucherStore.vouchers.find((voucher) => voucher.id === workflowDvId);
    if (workflowDv) return workflowDv;
    if (!relatedApv) return undefined;
    return disbursementVoucherStore.vouchers.find((voucher) =>
      voucher.sourceModule === "ACCOUNTS_PAYABLE_VOUCHER" &&
      (referenceMatches(voucher.voucherReferenceNo, relatedApv.transactionNo) ||
        referenceMatches(voucher.invoiceReferenceNo, relatedApv.transactionNo) ||
        referenceMatches(voucher.voucherReferenceNo, `APV:${relatedApv.transactionNo}`)),
    );
  }, [disbursementVoucherStore.vouchers, relatedApv, workflowDvId]);
  const relatedCv = useMemo(() => {
    if (relatedDv || workflowDvId || !relatedApv) return undefined;
    return cashVouchers.find((voucher) =>
      voucher.sourceModule === "ACCOUNTS_PAYABLE_VOUCHER" &&
      (referenceMatches(voucher.voucherReferenceNo, relatedApv.transactionNo) ||
        referenceMatches(voucher.invoiceReferenceNo, relatedApv.transactionNo) ||
        referenceMatches(voucher.voucherReferenceNo, `APV:${relatedApv.transactionNo}`)),
    );
  }, [cashVouchers, relatedApv, relatedDv, workflowDvId]);
  const [pendingDiscardOrder, setPendingDiscardOrder] = useState<{ id: string; transNo: string } | null>(null);
  const referenceRows = useMemo<ModuleReferenceRow[]>(() => {
    const rows: ModuleReferenceRow[] = [];

    if (relatedPurchaseOrder) {
      rows.push({
        moduleRefNo: relatedPurchaseOrder.transNo,
        sourceModule: "Purchase Order",
        referenceDate: formatTransactionDisplayDate(relatedPurchaseOrder.documentDate),
        onView: () => router.push(`${PurchaseOrderHref}/view/${relatedPurchaseOrder.id}`),
        // Only an unapproved (not Closed) PO can be discarded from here; it frees the PR lines it references.
        ...(isDiscardablePurchaseOrder(relatedPurchaseOrder) ? { onDiscard: () => setPendingDiscardOrder(relatedPurchaseOrder) } : {}),
      });
    }
    if (relatedApv) {
      rows.push({
        moduleRefNo: relatedApv.transactionNo,
        sourceModule: "Accounts Payable Voucher",
        referenceDate: formatTransactionDisplayDate(relatedApv.documentDate),
        onView: () => router.push(`${AccountsPayableVoucherHref}/view/${relatedApv.id}`),
      });
    }
    if (relatedDv) {
      rows.push({
        moduleRefNo: relatedDv.voucherNo,
        sourceModule: "Disbursement Voucher",
        referenceDate: formatTransactionDisplayDate(relatedDv.voucherDate),
        onView: () => router.push(getDisbursementVoucherViewLink(relatedDv.id)),
      });
    }
    if (relatedCv) {
      rows.push({
        moduleRefNo: relatedCv.voucherNo,
        sourceModule: "Cash Voucher",
        referenceDate: formatTransactionDisplayDate(relatedCv.voucherDate),
        onView: () => router.push(getCashVoucherViewLink(relatedCv.id)),
      });
    }

    return rows;
  }, [relatedApv, relatedCv, relatedDv, relatedPurchaseOrder, router]);
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const partyStore = usePartyManagementStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const projectOptionsQuery = useProjectMaintenanceLookup();
  const approvalHistoryQuery = usePurchaseRequestApprovalHistory(
    page.existingRequest?.id,
    page.mode !== "add",
  );
  const { approvalTransactionsQuery, auditTrailQuery } = usePurchaseRequestSupportQueries({
    activeCompanyId,
    requestId: page.existingRequest?.id,
    enabled: page.mode !== "add",
  });
  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === "PR" || step.code === "NEXT" || step.code === "PAY") return;
    if ((step.code === "PO" || step.code === AccountsPayableVoucherModuleCode || step.code === PurchaseJournalModuleCode || step.code === "DV" || step.code === "CV") && page.values.status !== "Closed") {
      const requestId = page.isReadonly || page.values.status === "For Approval"
        ? page.existingRequest?.id
        : await page.handleSubmit(false, false);
      if (!requestId) return;

      const nextStepHref = relatedPurchaseOrder
        ? `${PurchaseOrderHref}/view/${relatedPurchaseOrder.id}`
        : `${PurchaseOrderHref}/add?sourcePurchaseRequestId=${encodeURIComponent(requestId)}`;
      const nextStep = new URL(nextStepHref, window.location.origin);
      nextStep.searchParams.set(PurchaseRequestWorkflowQueryParams.purchaseRequestNo, page.values.transNo);
      for (const key of PurchaseRequestDownstreamWorkflowQueryParamKeys) {
        const value = searchParams.get(key);
        if (value) nextStep.searchParams.set(key, value);
      }
      showApprovalRequiredToast({
        moduleCode: "PR",
        moduleLabel: "Purchase Request",
        documentNo: page.values.transNo,
        referenceId: requestId,
        returnTo: `${nextStep.pathname}${nextStep.search}`,
        navigate: router.push,
      });
      return;
    }
    if (step.code === AccountsPayableVoucherModuleCode) {
      if (relatedApv) {
        router.push(`${AccountsPayableVoucherHref}/view/${relatedApv.id}`);
        return;
      }
      if (!relatedPurchaseOrder) {
        toast.error("Create a Purchase Order from this Purchase Request before proceeding to an AP Voucher.");
        return;
      }
      const target = new URL(`${PurchaseOrderHref}/view/${relatedPurchaseOrder.id}`, window.location.origin);
      for (const key of PurchaseRequestDownstreamWorkflowQueryParamKeys) {
        const value = searchParams.get(key);
        if (value) target.searchParams.set(key, value);
      }
      target.searchParams.set(PurchaseRequestWorkflowQueryParams.purchaseRequestNo, page.values.transNo);
      router.push(`${target.pathname}${target.search}`);
      return;
    }
    if (step.code === PurchaseJournalModuleCode) {
      if (!relatedPurchaseOrder) {
        toast.error("Create a Purchase Order from this Purchase Request before proceeding to a Purchase Journal.");
        return;
      }
      const target = new URL(`${PurchaseOrderHref}/view/${relatedPurchaseOrder.id}`, window.location.origin);
      for (const key of PurchaseRequestDownstreamWorkflowQueryParamKeys) {
        const value = searchParams.get(key);
        if (value) target.searchParams.set(key, value);
      }
      target.searchParams.set(PurchaseRequestWorkflowQueryParams.purchaseRequestNo, page.values.transNo);
      router.push(`${target.pathname}${target.search}`);
      return;
    }
    if (step.code === "CV" && relatedCv) {
      router.push(getCashVoucherViewLink(relatedCv.id));
      return;
    }
    if ((step.code === "DV" || step.code === "CV") && relatedApv && !relatedDv) {
      // Payment is chosen on the AP Voucher, which owns the DV/CV handoff.
      router.push(`${AccountsPayableVoucherHref}/view/${relatedApv.id}`);
      return;
    }
    if (step.code === "DV" || step.code === "CV") {
      if (relatedDv) {
        router.push(getDisbursementVoucherViewLink(relatedDv.id));
        return;
      }
      toast.error("Create a Purchase Order and AP Voucher before proceeding to a Disbursement Voucher.");
      return;
    }

    if (step.code === "PO") {
      if (page.isReadonly && page.existingRequest?.id) {
        if (relatedPurchaseOrder) {
          const target = new URL(`${PurchaseOrderHref}/view/${relatedPurchaseOrder.id}`, window.location.origin);
          for (const key of PurchaseRequestDownstreamWorkflowQueryParamKeys) {
            const value = searchParams.get(key);
            if (value) target.searchParams.set(key, value);
          }
          router.push(`${target.pathname}${target.search}`);
          return;
        }
        if (!isCopyablePurchaseRequest(page.existingRequest)) {
          toast.error(`${page.existingRequest.transNo} is not approved yet. Create the Purchase Order after it is approved.`);
          return;
        }
        const target = new URL(`${PurchaseOrderHref}/add?sourcePurchaseRequestId=${encodeURIComponent(page.existingRequest.id)}`, window.location.origin);
        for (const key of PurchaseRequestWorkflowQueryParamKeys) {
          const value = searchParams.get(key);
          if (value) target.searchParams.set(key, value);
        }
        router.push(`${target.pathname}${target.search}`);
        return;
      }

      // A newly saved request is For Approval, so it cannot be copied to a Purchase Order yet.
      const requestId = await page.handleSubmit(false, false);
      if (requestId) {
        toast("Purchase Request submitted for approval. Create the Purchase Order after it is approved.");
        router.push(`${PurchaseRequestHref}/view/${requestId}`);
      }
      return;
    }

    if (step.href) router.push(step.href);
  }
  const recordedViewRef = useRef<string | null>(null);
  const editLockReason = page.existingRequest
    ? getPurchaseRequestEditLockReason(page.existingRequest, purchaseOrderStore.orders)
    : undefined;
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [saveAsDraft, setSaveAsDraft] = useState(false);
  const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);
  const requestorOptions = useMemo(
    () => createRequestorOptions(partyStore.records, page.values),
    [page.values.requestorPartyId, page.values.requestorCode, page.values.requestorName, partyStore.records],
  );
  // Last Delivery Address filled in from a supplier; a different value is a user override and is kept.
  const autoDeliveryAddressRef = useRef<string | null>(null);
  const partyOptions = useMemo(
    () => createPartyOptions(partyStore.records, page.values),
    [page.values.vceCode, page.values.vceName, partyStore.records],
  );
  const projectOptions = useMemo(
    () =>
      createProjectCodeLookupOptions({
        currentProjectCode: page.values.projectCode,
        currentProjectName: page.values.projectName,
        options: projectOptionsQuery.data ?? [],
      }),
    [page.values.projectCode, page.values.projectName, projectOptionsQuery.data],
  );
  const responsibilityCenterOptions = useMemo(
    () =>
      createHeaderResponsibilityCenterOptions({
        currentCenterId: page.values.responsibilityCenterId,
        currentCenterName: page.values.responsibilityCenter || page.values.forDepartment,
        records: responsibilityCenterStore.centers,
      }),
    [page.values.responsibilityCenterId, page.values.responsibilityCenter, page.values.forDepartment, responsibilityCenterStore.centers],
  );
  const responsibilityCenterInitialValues = useMemo(
    () => ResponsibilityCenterInitialFormValues,
    [],
  );
  const approvalHistory = useMemo(() => {
      const approvalTransaction = (approvalTransactionsQuery.data ?? []).find(
        (transaction) =>
          transaction.referenceNo === page.values.transNo ||
          transaction.referenceId === page.existingRequest?.id,
      );

      const history = approvalHistoryQuery.data;
      const historyWithApprovers = history && history.approvers.length === 0 && approvalTransaction
        ? {
            ...history,
            approvers: approvalTransaction.approvers.map((approver) => ({
              name: approver.name,
              sequence: approver.sequence,
              status: approver.status,
              approvedAt: approver.approvedAt ?? null,
              remarks: approver.remarks ?? null,
            })),
          }
        : history;

      return buildPurchaseRequestApprovalTimeline({
        history: historyWithApprovers,
        isLoading: approvalHistoryQuery.isLoading,
        isError: approvalHistoryQuery.isError,
        hasRecord: Boolean(page.existingRequest?.id),
      });
    }, [approvalHistoryQuery.data, approvalHistoryQuery.isError, approvalHistoryQuery.isLoading, approvalTransactionsQuery.data, page.existingRequest?.id, page.values.transNo]);
  const auditTrail = useMemo(
    () => buildPurchaseRequestAuditTimeline({
      events: auditTrailQuery.data?.events ?? [],
      isLoading: auditTrailQuery.isLoading,
      isError: auditTrailQuery.isError,
      hasRecord: Boolean(page.existingRequest?.id),
    }),
    [auditTrailQuery.data, auditTrailQuery.isError, auditTrailQuery.isLoading, page.existingRequest?.id],
  );
  const auditTrailHref = `${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Purchase Request")}&dateRange=all`;

  useEffect(() => {
    const requestId = page.existingRequest?.id;
    if (!requestId || page.mode === "add") return;

    const viewKey = `${requestId}:${page.mode}`;
    if (recordedViewRef.current === viewKey) return;
    recordedViewRef.current = viewKey;

    void recordPurchaseRequestView(requestId, page.mode === "edit" ? "edit" : "view")
      .then(() => queryClient.invalidateQueries({ queryKey: PurchaseRequestQueryKeys.auditTrail(requestId) }))
      .catch(() => {
        recordedViewRef.current = null;
      });
  }, [page.existingRequest?.id, page.mode, queryClient]);

  // Closed or already-copied requests open read-only instead of in edit mode.
  useEffect(() => {
    const requestId = page.existingRequest?.id;
    if (page.mode !== "edit" || !requestId || !editLockReason) return;
    toast.error(editLockReason);
    router.replace(`${PurchaseRequestHref}/view/${requestId}`);
  }, [editLockReason, page.existingRequest?.id, page.mode, router]);

  if (page.isQrPdfRequest) {
    return (
      <section role="status" className="mx-auto p-8 text-center text-darknavy">
        {page.qrPdfHasError ? "Unable to load this Purchase Request PDF." : "Opening Purchase Request PDF…"}
      </section>
    );
  }

  if (page.needsRecord && !page.existingRequest) {
    return <PurchaseRequestNotFound />;
  }

  function updateSelectedParty(partyCode: string, partyName: string) {
    if (page.isReadonly || page.hasCopiedFromSource) return;

    const selectedParty = partyStore.records.find((record) => record.partyCodeNo === partyCode);

    page.updateField("vceCode", partyCode);
    page.updateField("vceName", partyName);

    if (selectedParty) {
      page.updateField("vendorAddress", formatPartyAddress(getPurchaseRequestPartyAddress(selectedParty)));
      applySupplierDeliveryAddress(selectedParty);
      page.updateField("purchaseType", getDefaultPartyPurchaseType(selectedParty.purchaseType));
      page.updateResponsibilityCenter(
        selectedParty.defaultResponsibilityCenterId ?? "",
        selectedParty.defaultResponsibilityCenterName ?? "",
      );
    } else {
      page.updateField("vendorAddress", "");
      page.updateField("purchaseType", "");
      page.updateResponsibilityCenter("", "");
    }
  }

  function applySupplierDeliveryAddress(party: PartyInformationRecord) {
    const current = page.values.deliveryAddress.trim();
    if (current && current !== autoDeliveryAddressRef.current) return;

    const nextAddress = formatPartyAddress(getPurchaseRequestDeliveryAddress(party));
    autoDeliveryAddressRef.current = nextAddress;
    page.updateField("deliveryAddress", nextAddress);
  }

  function updateSelectedProject(projectCode: string, projectName: string) {
    if (page.isReadonly || page.hasCopiedFromSource) return;

    const selectedProject = (projectOptionsQuery.data ?? []).find(
      (project) => (project.projectCode || project.projectName).toLowerCase() === projectCode.toLowerCase(),
    );
    page.updateField("projectResponsibilityCenterId", selectedProject?.id ?? "");
    page.updateField("projectCode", projectCode);
    page.updateField("projectName", projectName);
  }

  function updateCreatedProject(project: ProjectMaintenance) {
    page.updateField("projectCode", project.projectCode || project.projectName);
    page.updateField("projectName", project.projectName);
    page.updateField("projectResponsibilityCenterId", project.id);
    setIsProjectDrawerOpen(false);
  }

  function updateCreatedResponsibilityCenter(center: ResponsibilityCenter) {
    page.updateResponsibilityCenter(center.id, center.name);
    setIsResponsibilityCenterDrawerOpen(false);
  }

  return (
    <section className="purchase-request-form-page grid gap-5">
      <PurchaseRequestFormHeader
        canEdit={!editLockReason}
        existingRequestId={page.existingRequest?.id}
        isSubmitting={page.isSubmitting}
        mode={page.mode}
        values={page.values}
        onCopyFromSource={page.copyFromSourceTransactions}
        onPreview={() => page.setShowPreview(true)}
        onSubmit={() => {
          setSaveAsDraft(false);
          setIsSaveDialogOpen(true);
        }}
        onSaveAsDraft={() => {
          setSaveAsDraft(true);
          setIsSaveDialogOpen(true);
        }}
        onDiscardDraft={() => setIsDiscardDialogOpen(true)}
      />

      <ModuleTransactionTracker
        currentStep="PR"
        onStepClick={handleTrackerStepClick}
        steps={[
          {
            code: "PR",
            label: "Purchase Request",
            documentNo: page.values.transNo,
            href: page.existingRequest?.id ? `${PurchaseRequestHref}/view/${page.existingRequest.id}` : undefined,
          },
          {
            code: "PO",
            label: "Purchase Order",
            documentNo: relatedPurchaseOrder?.transNo || searchParams.get(PurchaseRequestWorkflowQueryParams.purchaseOrderNo) || undefined,
            href: relatedPurchaseOrder
              ? `${PurchaseOrderHref}/view/${relatedPurchaseOrder.id}`
              : page.existingRequest?.id
                ? `${PurchaseOrderHref}/add?sourcePurchaseRequestId=${encodeURIComponent(page.existingRequest.id)}`
                : undefined,
            // An unapproved PO can be discarded straight from the tracker to release the PR lines it references.
            ...(relatedPurchaseOrder && isDiscardablePurchaseOrder(relatedPurchaseOrder)
              ? {
                  dropdownItems: [
                    { type: "link" as const, label: "View Purchase Order", href: `${PurchaseOrderHref}/view/${relatedPurchaseOrder.id}`, icon: Eye },
                    { type: "button" as const, label: "Discard Purchase Order", icon: Trash2, tone: "danger" as const, onSelect: () => setPendingDiscardOrder(relatedPurchaseOrder) },
                  ],
                }
              : {}),
          },
          ...(relatedApv || workflowApvId
            ? [
                {
                  code: AccountsPayableVoucherModuleCode,
                  label: "AP Voucher",
                  documentNo: relatedApv?.transactionNo || searchParams.get(PurchaseRequestWorkflowQueryParams.apvNo) || undefined,
                  href: `${AccountsPayableVoucherHref}/view/${relatedApv?.id ?? workflowApvId}`,
                },
                relatedDv || workflowDvId
                  ? {
                      code: "DV",
                      label: "Disbursement Voucher",
                      documentNo: relatedDv?.voucherNo || searchParams.get(PurchaseRequestWorkflowQueryParams.dvNo) || undefined,
                      href: relatedDv ? getDisbursementVoucherViewLink(relatedDv.id) : undefined,
                    }
                  : relatedCv
                    ? {
                        code: "CV",
                        label: "Cash Voucher",
                        documentNo: relatedCv.voucherNo,
                        href: getCashVoucherViewLink(relatedCv.id),
                      }
                    : {
                        code: "PAY",
                        label: "Payment",
                        documentNo: "Choose voucher",
                        choices: [
                          { code: "DV", label: "Disbursement Voucher" },
                          { code: "CV", label: "Cash Voucher" },
                        ],
                      },
              ]
            : [
                {
                  code: "NEXT",
                  label: "Next step",
                  documentNo: "Choose document",
                  choices: [
                    { code: AccountsPayableVoucherModuleCode, label: "AP Voucher" },
                    { code: PurchaseJournalModuleCode, label: "Purchase Journal" },
                  ],
                },
              ]),
        ]}
      />

      <PurchaseRequestDetailsForm
        isReadonly={page.isReadonly}
        isCopyLocked={page.hasCopiedFromSource}
        isTransactionNumberReadonly={page.isTransactionNumberReadonly}
        canOverrideRequestor={page.canOverrideRequestor}
        requestorOptions={requestorOptions}
        partyOptions={partyOptions}
        purchaseTypeOptions={page.purchaseTypeOptions}
        projectOptions={projectOptions}
        responsibilityCenterOptions={responsibilityCenterOptions}
        values={page.values}
        onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
        onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
        onOpenResponsibilityCenterDrawer={() => setIsResponsibilityCenterDrawerOpen(true)}
        onSelectParty={updateSelectedParty}
        onSelectProject={updateSelectedProject}
        onSelectRequestor={page.selectRequestor}
        onSelectResponsibilityCenter={page.updateResponsibilityCenter}
        onUpdateField={page.updateField}
      />

      <ModuleReferenceTable rows={referenceRows} number={3} collapsible />

      <TransactionSection number={4} title="Purchase Request Details" flush collapsible className="overflow-hidden">
        <PurchaseRequestEntrySection
          tab="details"
          accountingRows={page.values.accountingEntries}
          defaultResponsibilityCenter={{ id: page.values.responsibilityCenterId, name: page.values.responsibilityCenter }}
          error={page.errors.items}
          itemDescriptionOptions={page.itemDescriptionOptions}
          isReadonly={page.isReadonly}
          purchaseType={page.values.purchaseType}
          responsibilityCenters={responsibilityCenterStore.centers}
          rows={page.values.items}
          serviceDescriptionOptions={page.serviceDescriptionOptions}
          onAccountingRowsChange={page.updateAccountingEntries}
          onRowsChange={page.updateItems}
        />
      </TransactionSection>

      <PurchaseRequestTotalsSummary currency={page.values.currency} rows={page.values.items} />

      <TransactionSection number={6} title="Attachments, Approval & Audit" flush collapsible>
        <ModuleApprovalAuditPanel
          compact
          currentApprover="-"
          approvalLevel="-"
          approvalHistory={approvalHistory}
          auditTrail={auditTrail}
          auditTrailTotalCount={auditTrailQuery.data?.total}
          auditTrailHref={auditTrailHref}
          attachments={
            <PurchaseRequestFileAttachmentFields
              attachments={page.values.attachments}
              compact
              isReadonly={page.isReadonly}
              onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
              onOcrApply={(attachments) => page.applyOcrValues((current) => applyPurchaseRequestOcr(current, attachments, partyStore.records))}
            />
          }
        />
      </TransactionSection>

      <PurchaseRequestPreviewDrawer isOpen={page.showPreview} record={page.previewRecord} onClose={() => page.setShowPreview(false)} />
      <AppDialog
        confirmLabel={saveAsDraft ? "Save as Draft" : page.mode === "edit" ? "Update" : "Save"}
        description={saveAsDraft ? "Save this purchase request in Draft status?" : page.mode === "edit" ? "Are you sure you want to save these purchase request changes?" : "Are you sure you want to save this purchase request?"}
        iconTone="question"
        isOpen={isSaveDialogOpen}
        isPending={page.isSubmitting}
        pendingLabel="Saving..."
        title={saveAsDraft ? "Save purchase request as draft?" : page.mode === "edit" ? "Save changes?" : "Save purchase request?"}
        tone="success"
        onCancel={() => setIsSaveDialogOpen(false)}
        onConfirm={async () => {
          await page.handleSubmit(saveAsDraft);
          setIsSaveDialogOpen(false);
        }}
      />
      <AppDialog
        confirmLabel="Discard Purchase Order"
        description={`This permanently deletes unapproved Purchase Order ${pendingDiscardOrder?.transNo ?? ""} and its lines, releasing the Purchase Request lines it references. This action cannot be undone.`}
        iconTone="cancel"
        isOpen={Boolean(pendingDiscardOrder)}
        isPending={purchaseOrderStore.isMutating}
        pendingLabel="Discarding..."
        title="Discard purchase order?"
        tone="danger"
        onCancel={() => setPendingDiscardOrder(null)}
        onConfirm={() => {
          if (pendingDiscardOrder) purchaseOrderStore.deleteOrder(pendingDiscardOrder.id);
          setPendingDiscardOrder(null);
        }}
      />
      <AppDialog
        confirmLabel="Discard Draft"
        description="This permanently deletes the saved purchase request draft and its detail lines. This action cannot be undone."
        iconTone="cancel"
        isOpen={isDiscardDialogOpen}
        isPending={page.isSubmitting}
        pendingLabel="Discarding..."
        title="Discard this purchase request draft?"
        tone="danger"
        onCancel={() => setIsDiscardDialogOpen(false)}
        onConfirm={async () => {
          await page.handleDiscardDraft();
          setIsDiscardDialogOpen(false);
        }}
      />
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Vendor"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={(record) => {
          page.updateField("vceCode", record.partyCodeNo);
          page.updateField("vceName", getPartyDisplayName(record));
          page.updateField("vendorAddress", formatPartyAddress(getPurchaseRequestPartyAddress(record)));
          applySupplierDeliveryAddress(record);
          page.updateField("purchaseType", getDefaultPartyPurchaseType(record.purchaseType));
          page.updateResponsibilityCenter(
            record.defaultResponsibilityCenterId ?? "",
            record.defaultResponsibilityCenterName ?? "",
          );
          setIsPartyDrawerOpen(false);
        }}
      />
      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={updateCreatedProject}
      />
      <ResponsibilityCenterDrawer
        initialValues={responsibilityCenterInitialValues}
        isOpen={!page.isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => setIsResponsibilityCenterDrawerOpen(false)}
        onSaved={updateCreatedResponsibilityCenter}
      />
    </section>
  );
}

function PurchaseRequestNotFound() {
  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Purchase Request Not Found"
        description="The selected purchase request could not be found."
        actions={
          <Link href={PurchaseRequestHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to List
          </Link>
        }
      />
    </section>
  );
}

function PurchaseRequestFormSkeleton() {
  return (
    <section className="grid gap-5">
      <div className="h-36 animate-pulse rounded-xl bg-white shadow-sm" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="h-96 animate-pulse rounded-lg bg-white shadow-sm" />
        <div className="h-64 animate-pulse rounded-lg bg-white shadow-sm" />
      </div>
    </section>
  );
}

function buildPurchaseRequestAuditTimeline({
  events,
  isLoading,
  isError,
  hasRecord,
}: {
  events: PurchaseRequestAuditEvent[];
  isLoading: boolean;
  isError: boolean;
  hasRecord: boolean;
}): ModuleApprovalTimelineItem[] {
  if (!hasRecord) return [];
  if (isLoading) return [{ label: "Loading audit trail", active: true }];
  if (isError) return [{ label: "Audit trail unavailable", detail: "Could not load activity. Try refreshing.", rejected: true }];

  const actionLabels: Record<string, string> = {
    VIEW: "Viewed",
    CREATE: "Created",
    UPDATE: "Saved changes",
    STATUS_CHANGE: "Status changed",
    APPROVE: "Approval recorded",
    DISAPPROVE: "Disapproved",
    DELETE: "Draft deleted",
  };

  return [...events].reverse().map((event) => ({
    label: `${actionLabels[event.action] ?? event.action} · ${event.actorName}`,
    detail: event.description,
    timestamp: event.createdAt,
    completed: event.action !== "DISAPPROVE" && event.action !== "DELETE",
    rejected: event.action === "DISAPPROVE",
  }));
}

function buildPurchaseRequestApprovalTimeline({
  history,
  isLoading,
  isError,
  hasRecord,
}: {
  history?: PurchaseRequestApprovalHistory;
  isLoading: boolean;
  isError: boolean;
  hasRecord: boolean;
}): ModuleApprovalTimelineItem[] {
  if (!hasRecord) {
    return [{ label: "Request not saved", detail: "Approval history will appear after saving.", active: true }];
  }
  if (isLoading) {
    return [{ label: "Loading approval history", detail: "Checking the latest approval progress…", active: true }];
  }
  if (isError || !history) {
    return [{ label: "Approval history unavailable", detail: "Could not load the request history. Try refreshing.", rejected: true }];
  }

  const events: ModuleApprovalTimelineItem[] = [
    { label: "Request created", detail: "Purchase request was created.", timestamp: history.createdAt, completed: true },
  ];

  if (history.submittedAt) {
    events.push({ label: "Submitted for approval", detail: "Request entered the approval workflow.", timestamp: history.submittedAt, completed: true });
  } else if (history.status === "DRAFT") {
    events.push({ label: "Submit for approval", detail: "Waiting for the request to be submitted.", active: true });
  }

  const assignedApprovers = history.approvers
    .map((approver) => approver.name.trim())
    .filter(Boolean);

  if (assignedApprovers.length > 0) {
    const hasPendingApprover = history.approvers.some((approver) => {
      const status = approver.status.toUpperCase();
      return status !== PurchaseRequestApprovalStatus.Approved && status !== PurchaseRequestApprovalStatus.Disapproved && status !== PurchaseRequestApprovalStatus.Rejected && status !== PurchaseRequestApprovalStatus.ReturnedForRevision;
    });

    events.push({
      label: "Approval routing",
      detail: `${assignedApprovers.length === 1 ? "Approver" : "Approvers"}: ${assignedApprovers.join(" → ")}`,
      completed: history.status === "POSTED",
      active: history.status === PurchaseRequestApprovalStatus.ForApproval && hasPendingApprover,
    });
  }

  let activeApproverAssigned = false;
  for (const approver of history.approvers) {
    const status = approver.status.toUpperCase();
    const isApproved = status === PurchaseRequestApprovalStatus.Approved;
    const isRejected = status === PurchaseRequestApprovalStatus.Disapproved || status === PurchaseRequestApprovalStatus.Rejected;
    const isReturnedForRevision = status === PurchaseRequestApprovalStatus.ReturnedForRevision || status === "RETURN_FOR_REVISION";
    const isActive = !isApproved && !isRejected && history.status === PurchaseRequestApprovalStatus.ForApproval && !activeApproverAssigned;
    if (isActive) activeApproverAssigned = true;

    if (assignedApprovers.length > 0 && !isApproved && !isRejected && !isReturnedForRevision) continue;

    events.push({
      label: isReturnedForRevision ? `Returned for Revision · ${approver.name}` : `Approval ${approver.sequence} · ${approver.name}`,
      detail: approver.remarks?.trim() || (isReturnedForRevision ? "Returned to requester for corrections." : isApproved ? "Approved" : isRejected ? "Disapproved" : isActive ? "Awaiting this approver" : "Waiting in approval queue"),
      timestamp: approver.approvedAt,
      completed: isApproved,
      rejected: isRejected || isReturnedForRevision,
      active: isActive,
    });
  }

  if (history.status === PurchaseRequestApprovalStatus.ForApproval && history.approvers.length === 0) {
    events.push({ label: "Approval routing", detail: "Waiting for an approver to be assigned.", active: true });
  } else if (history.status === "POSTED") {
    events.push({
      label: "Approved",
      detail: "All required approvals are complete.",
      timestamp: history.postedAt ?? [...history.approvers].reverse().find((approver) => approver.approvedAt)?.approvedAt,
      completed: true,
    });
  } else if (history.status === PurchaseRequestApprovalStatus.Disapproved) {
    events.push({ label: "Disapproved", detail: "Request was disapproved.", timestamp: history.disapprovedAt, rejected: true });
  } else if (history.status === "CANCELLED") {
    events.push({ label: "Cancelled", detail: "Request was cancelled." });
  }

  return events;
}

function referenceMatches(references: string | null | undefined, candidate: string): boolean {
  const normalizedCandidate = candidate.trim().toLowerCase();
  if (!normalizedCandidate || !references) return false;

  return references.split(/[;,]/).some((reference) => {
    const normalizedReference = reference.trim().toLowerCase();
    return normalizedReference === normalizedCandidate || normalizedReference.endsWith(`:${normalizedCandidate}`);
  });
}

function createPartyOptions(
  records: PartyInformationRecord[],
  values: Pick<PurchaseRequestFormValues, "vceCode" | "vceName">,
): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = records
    .filter(
      (record) =>
        record.status === ActiveRecordStatus &&
        record.partyCodeNo.trim() &&
        record.partyTypes.some((partyType) => partyType.trim().toUpperCase() === "VENDOR"),
    )
    .map((record) => ({
      description: record.partyTypes.join(", "),
      label: record.partyCodeNo,
      name: getPartyDisplayName(record),
      selectedDetails: record.partyCodeNo,
      value: record.partyCodeNo,
    }));

  if (values.vceCode && !options.some((option) => option.value === values.vceCode)) {
    options.unshift({
      description: "Current party (not a vendor)",
      disabled: true,
      label: values.vceCode,
      name: values.vceName || values.vceCode,
      selectedDetails: values.vceCode,
      value: values.vceCode,
    });
  }

  return options;
}

function getPurchaseRequestPartyAddress(record: PartyInformationRecord) {
  return (
    record.addresses.find((address) => address.isDelivery) ??
    record.addresses.find((address) => address.isBilling) ??
    record.addresses.find((address) => address.isDefault) ??
    record.address
  );
}

/** Supplier's maintained delivery address, otherwise its main address. */
function getPurchaseRequestDeliveryAddress(record: PartyInformationRecord) {
  return record.addresses.find((address) => address.isDelivery) ?? record.address;
}

function createRequestorOptions(
  records: PartyInformationRecord[],
  values: Pick<PurchaseRequestFormValues, "requestorPartyId" | "requestorCode" | "requestorName">,
): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = records
    .filter(
      (record) =>
        record.status === ActiveRecordStatus &&
        record.id.trim() &&
        record.partyTypes.some((partyType) => partyType.trim().toUpperCase() === "EMPLOYEE"),
    )
    .map((record) => ({
      label: record.partyCodeNo,
      name: getPartyDisplayName(record),
      selectedDetails: record.partyCodeNo,
      value: record.id,
    }));
  const currentValue = values.requestorPartyId || values.requestorName;

  // Keep a saved or default Requestor visible even when it is not in the employee list.
  if (currentValue && !options.some((option) => option.value === currentValue)) {
    options.unshift({
      disabled: true,
      label: values.requestorCode || values.requestorName,
      name: values.requestorName || values.requestorCode,
      selectedDetails: values.requestorCode || undefined,
      value: currentValue,
    });
  }

  return options;
}

function formatPartyAddress(address?: PartyAddress | null) {
  if (!address) {
    return "";
  }

  return [address.addressLine1, address.addressLine2, address.barangay, address.cityMunicipality, address.province, address.region]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

function createHeaderResponsibilityCenterOptions({
  currentCenterId,
  currentCenterName,
  records,
}: {
  currentCenterId?: string;
  currentCenterName?: string;
  records: ResponsibilityCenter[];
}): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = records
    .filter((record) => record.status === ActiveRecordStatus && record.code.trim())
    .map((record) => ({
      description: `${record.category} · ${record.financialType}`,
      label: record.code,
      name: record.name,
      selectedDetails: record.code,
      value: record.id,
    }));

  if (currentCenterId && !options.some((option) => option.value === currentCenterId)) {
    options.unshift({
      description: "Current Responsibility Center",
      label: currentCenterName || currentCenterId,
      name: currentCenterName || currentCenterId,
      selectedDetails: currentCenterId,
      value: currentCenterId,
    });
  } else if (!currentCenterId && currentCenterName?.trim()) {
    const matched = options.find(
      (option) => option.name.trim().toLowerCase() === currentCenterName.trim().toLowerCase(),
    );
    if (!matched) {
      options.unshift({
        description: "Current Responsibility Center",
        label: currentCenterName,
        name: currentCenterName,
        selectedDetails: currentCenterName,
        value: currentCenterName,
      });
    }
  }

  return options;
}
