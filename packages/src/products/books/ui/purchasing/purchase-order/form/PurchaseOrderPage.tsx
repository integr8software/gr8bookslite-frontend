"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft } from "lucide-react";
import { PurchaseOrderHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { usePurchaseOrderFormPage } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrderFormPage";
import { usePurchaseOrderApprovalHistory } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrderApprovalHistory";
import type { PurchaseOrderApprovalHistory } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderApi";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { formatPurchaseTypesFromSelection } from "@gr8books/frontend/products/books/data/parties/PartyPurchaseTypeData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  formatPartyAddress,
  formatPurchaseOrderDisplayDate,
  generateDefaultPaymentSchedule,
  getPurchaseOrderPartyAddress,
  getPurchaseOrderTotals,
  hasPartyTaxInformation,
  recalculatePurchaseOrderItem,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/useTermDropdownOptions";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { getPartyDefaultEwtCode } from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import { getEwtPercentFromCode } from "@gr8books/frontend/shared/data/tax/TaxData";
import { PurchaseOrderDetailsForm } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/form/PurchaseOrderFieldContent";
import { PurchaseOrderFormHeader } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/form/PurchaseOrderPageHeader";
import { PurchaseOrderEntrySection, PurchaseOrderTotalsSummary } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/entries/PurchaseOrderEntrySection";
import { PurchaseOrderReportPreview } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/reports/PurchaseOrderReportPreview";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import {
  AccountsPayableVoucherHref,
  AccountsPayableVoucherModuleCode,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { useCashVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucher";
import { createRequestForPaymentHandoffQuery } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentSourceData";
import { useLinkedRequestForPayment } from "@gr8books/frontend/products/books/hooks/cash-disbursements/request-for-payment/useLinkedRequestForPayment";
import {
  getRequestForPaymentViewLink,
  RequestForPaymentAddLink,
  RequestForPaymentModuleCode,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import { PurchaseRequestHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import {
  PurchaseJournalHref,
  PurchaseJournalModuleCode,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import type { ModuleApprovalTimelineItem } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { PurchaseOrderFileAttachmentFields } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/action/PurchaseOrderFileAttachmentFields";
import { applyPurchaseOrderOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/PurchaseOrderOcrMapper";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { createProjectCodeLookupOptions } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceLookupData";
import { useTransactionAuditTrail } from "@gr8books/frontend/shared/hooks/audit-logs/useTransactionAuditTrail";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useAccountsPayableVoucherStore } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { useDisbursementVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucher";

export function PurchaseOrderActionPage() {
  return (
    <Suspense fallback={<PurchaseOrderFormSkeleton />}>
      <PurchaseOrderActionPageInner />
    </Suspense>
  );
}

function PurchaseOrderActionPageInner() {
  const page = usePurchaseOrderFormPage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const apvRecords = useAccountsPayableVoucherStore((state) => state.records);
  const disbursementVouchers = useDisbursementVoucherStore((state) => state.vouchers);
  const cashVouchers = useCashVoucherStore((state) => state.vouchers);
  const workflowPurchaseOrderId = page.existingOrder?.id ?? page.recordId;
  const workflowApvId = searchParams.get("workflowApvId") ?? "";
  const workflowApvNo = searchParams.get("workflowApvNo") ?? "";
  const workflowDvId = searchParams.get("workflowDvId") ?? "";
  const workflowDvNo = searchParams.get("workflowDvNo") ?? "";
  const linkedApv = apvRecords.find(
    (record) =>
      record.id === workflowApvId ||
      referenceMatches(record.referenceNo, page.values.transNo) ||
      referenceMatches(record.referenceNo, workflowPurchaseOrderId ?? "") ||
      record.expenseLines.some(
        (line) => referenceMatches(line.referenceNo, page.values.transNo) || referenceMatches(line.referenceNo, workflowPurchaseOrderId ?? ""),
      ),
  );
  const linkedApvId = workflowApvId || linkedApv?.id || "";
  const linkedApvNo = workflowApvNo || linkedApv?.transactionNo || "";
  const linkedDv = disbursementVouchers.find(
    (voucher) =>
      voucher.id === workflowDvId ||
      (Boolean(linkedApvNo) &&
        voucher.sourceModule === "ACCOUNTS_PAYABLE_VOUCHER" &&
        (referenceMatches(voucher.voucherReferenceNo, linkedApvNo) ||
          referenceMatches(voucher.invoiceReferenceNo, linkedApvNo))),
  );
  const linkedDvId = workflowDvId || linkedDv?.id || "";
  const linkedDvNo = workflowDvNo || linkedDv?.voucherNo || "";
  const linkedCv = linkedDvId || !linkedApvNo
    ? undefined
    : cashVouchers.find(
      (voucher) =>
        voucher.sourceModule === "ACCOUNTS_PAYABLE_VOUCHER" &&
        (referenceMatches(voucher.voucherReferenceNo, linkedApvNo) ||
          referenceMatches(voucher.invoiceReferenceNo, linkedApvNo)),
    );
  // Once an APV exists the request is made from it, so follow the APV's request; otherwise the order's own.
  const linkedRequest = useLinkedRequestForPayment(linkedApvId ? "APV" : "PO", linkedApvId || workflowPurchaseOrderId);
  const linkedRequestForPayment = linkedRequest.record;
  function getApvAddHref(orderId: string) {
    const query = new URLSearchParams({ sourcePurchaseOrderId: orderId, sourcePurchaseOrderNo: page.values.transNo });
    const purchaseRequestId = page.existingOrder?.purchaseRequestId ?? page.sourcePurchaseRequestId;
    if (purchaseRequestId) query.set("sourcePurchaseRequestId", purchaseRequestId);
    if (page.values.prNo) query.set("sourcePurchaseRequestNo", page.values.prNo);
    return `${AccountsPayableVoucherHref}/add?${query.toString()}`;
  }
  function getPurchaseJournalAddHref(orderId: string) {
    const query = new URLSearchParams({ sourcePurchaseOrderId: orderId, sourcePurchaseOrderNo: page.values.transNo });
    const purchaseRequestId = page.existingOrder?.purchaseRequestId ?? page.sourcePurchaseRequestId;
    if (purchaseRequestId) query.set("sourcePurchaseRequestId", purchaseRequestId);
    if (page.values.prNo) query.set("sourcePurchaseRequestNo", page.values.prNo);
    return `${PurchaseJournalHref}/add?${query.toString()}`;
  }
  function getRequestForPaymentAddHref(orderId: string) {
    return `${RequestForPaymentAddLink}?${createRequestForPaymentHandoffQuery("PO", orderId, page.values.transNo)}`;
  }
  function pushTrackerHref(href: string) {
    const target = new URL(href, window.location.origin);
    if (page.values.transNo) target.searchParams.set("workflowPurchaseOrderNo", page.values.transNo);
    if (page.values.prNo) target.searchParams.set("workflowPurchaseRequestNo", page.values.prNo);
    if (workflowPurchaseOrderId) target.searchParams.set("workflowPurchaseOrderId", workflowPurchaseOrderId);
    const purchaseRequestId = page.existingOrder?.purchaseRequestId ?? page.sourcePurchaseRequestId;
    if (purchaseRequestId) target.searchParams.set("workflowPurchaseRequestId", purchaseRequestId);
    if (linkedApvId) target.searchParams.set("workflowApvId", linkedApvId);
    if (linkedApvNo) target.searchParams.set("workflowApvNo", linkedApvNo);
    if (linkedDvId) target.searchParams.set("workflowDvId", linkedDvId);
    if (linkedDvNo) target.searchParams.set("workflowDvNo", linkedDvNo);
    router.push(`${target.pathname}${target.search}`);
  }
  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === "NEXT" || (step.code === "PAY" && !step.href)) return;
    if (!linkedDvId && !linkedCv && linkedRequest.openStep(step)) return;
    if (step.code === RequestForPaymentModuleCode && linkedApvId) {
      // The APV owns the hand-off to its Request for Payment.
      pushTrackerHref(`${AccountsPayableVoucherHref}/view/${linkedApvId}`);
      return;
    }
    if (step.code === PurchaseJournalModuleCode || step.code === RequestForPaymentModuleCode) {
      const orderId = page.isReadonly || page.values.status === "For Approval"
        ? workflowPurchaseOrderId
        : await page.handleSubmit(false);
      if (!orderId) return;
      const nextDocumentHref = step.code === RequestForPaymentModuleCode ? getRequestForPaymentAddHref(orderId) : getPurchaseJournalAddHref(orderId);
      if (page.values.status !== "Closed") {
        showApprovalRequiredToast({
          moduleCode: "PO",
          moduleLabel: "Purchase Order",
          documentNo: page.values.transNo,
          referenceId: orderId,
          returnTo: nextDocumentHref,
          navigate: router.push,
        });
        return;
      }
      router.push(nextDocumentHref);
      return;
    }
    if ((step.code === AccountsPayableVoucherModuleCode || step.code === "DV" || step.code === "CV") && page.values.status !== "Closed") {
      const orderId = page.isReadonly || page.values.status === "For Approval"
        ? workflowPurchaseOrderId
        : await page.handleSubmit(false);
      if (!orderId) return;

      const nextStep = new URL(
        linkedApvId
          ? `${AccountsPayableVoucherHref}/view/${linkedApvId}`
          : getApvAddHref(orderId),
        window.location.origin,
      );
      if (linkedApvId) nextStep.searchParams.set("workflowApvId", linkedApvId);
      if (linkedApvNo) nextStep.searchParams.set("workflowApvNo", linkedApvNo);
      if (linkedDvId) nextStep.searchParams.set("workflowDvId", linkedDvId);
      if (linkedDvNo) nextStep.searchParams.set("workflowDvNo", linkedDvNo);
      if (page.values.transNo) nextStep.searchParams.set("workflowPurchaseOrderNo", page.values.transNo);
      if (page.values.prNo) nextStep.searchParams.set("workflowPurchaseRequestNo", page.values.prNo);
      if (workflowPurchaseOrderId) nextStep.searchParams.set("workflowPurchaseOrderId", workflowPurchaseOrderId);
      const purchaseRequestId = page.existingOrder?.purchaseRequestId ?? page.sourcePurchaseRequestId;
      if (purchaseRequestId) nextStep.searchParams.set("workflowPurchaseRequestId", purchaseRequestId);

      showApprovalRequiredToast({
        moduleCode: "PO",
        moduleLabel: "Purchase Order",
        documentNo: page.values.transNo,
        referenceId: orderId,
        returnTo: `${nextStep.pathname}${nextStep.search}`,
        navigate: router.push,
      });
      return;
    }

    if (step.code === "DV" && !linkedApvId) {
      toast.error("Create an AP Voucher from this Purchase Order before proceeding to a Disbursement Voucher.");
      return;
    }

    if (step.code === "DV" && linkedDvId) {
      pushTrackerHref(getDisbursementVoucherViewLink(linkedDvId));
      return;
    }

    if (step.code === "CV" && linkedCv) {
      pushTrackerHref(getCashVoucherViewLink(linkedCv.id));
      return;
    }

    if ((step.code === "DV" || step.code === "CV") && linkedApvId) {
      pushTrackerHref(`${AccountsPayableVoucherHref}/view/${linkedApvId}`);
      return;
    }

    if (page.isReadonly) {
      if (step.href) pushTrackerHref(step.href);
      return;
    }

    if (step.code === "PO") return;

    if (step.code === "PR") {
      const purchaseRequestId = page.existingOrder?.purchaseRequestId ?? page.sourcePurchaseRequestId;
      if (!purchaseRequestId) return;
      const orderId = await page.handleSubmit(false);
      if (orderId) pushTrackerHref(`${PurchaseRequestHref}/view/${purchaseRequestId}`);
      return;
    }

    if (step.code === AccountsPayableVoucherModuleCode) {
      const orderId = await page.handleSubmit(false);
      if (orderId) {
        router.push(
          linkedApvId
            ? `${AccountsPayableVoucherHref}/view/${linkedApvId}`
            : getApvAddHref(orderId),
        );
      }
      return;
    }

    if (step.href) pushTrackerHref(step.href);
  }
  const audit = useTransactionAuditTrail("Purchase Order", page.existingOrder?.id);
  const partyStore = usePartiesStore();
  const projectOptionsQuery = useProjectMaintenanceLookup();
  const termDropdown = useTermDropdownOptions();
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const partyOptions = useMemo(
    () => createPartyOptions(partyStore.records, page.values),
    [page.values, partyStore.records],
  );
  const projectOptions = useMemo(
    () => createProjectCodeLookupOptions({
      currentProjectCode: page.values.projectCode,
      currentProjectName: page.values.projectName,
      options: projectOptionsQuery.data ?? [],
    }),
    [page.values.projectCode, page.values.projectName, projectOptionsQuery.data],
  );
  const referenceRows = useMemo(() => {
    const linkedPurchaseRequestNo = page.existingOrder?.prNo || page.values.prNo;
    const references = [
      ...(linkedPurchaseRequestNo ? linkedPurchaseRequestNo.split(/[;,]/) : []),
      ...page.values.items.flatMap((item) => [item.linePrNo, item.canvassNo]),
    ].map((reference) => reference.trim()).filter(Boolean);
    const uniqueReferences = [...new Set(references)];
    const approvedPurchaseRequestNos = new Set(
      uniqueReferences
        .filter((reference) => !/TMP-/i.test(reference) && /^PR/i.test(reference))
        .map((reference) => reference.toLowerCase()),
    );
    const visibleReferences = uniqueReferences.filter((reference) => {
      if (!/^PR.*TMP-/i.test(reference)) return true;
      if (linkedPurchaseRequestNo && !/TMP-/i.test(linkedPurchaseRequestNo)) return false;
      const permanentReference = reference.replace(/TMP-/i, "").toLowerCase();
      return !approvedPurchaseRequestNos.has(permanentReference);
    });

    const rows = visibleReferences.map((reference) => {
      const isPurchaseRequest = /^PR/i.test(reference);
      const sourceRequest = isPurchaseRequest
        ? page.purchaseRequests.find((request) => request.transNo.trim().toLowerCase() === reference.toLowerCase())
        : undefined;
      return {
        moduleRefNo: reference,
        sourceModule: isPurchaseRequest ? "Purchase Request" : "Canvass Form",
        referenceDate: sourceRequest ? formatPurchaseOrderDisplayDate(sourceRequest.prDate) : "-",
        onView: sourceRequest ? () => router.push(`${PurchaseRequestHref}/view/${sourceRequest.id}`) : undefined,
      };
    });

    if (linkedApv && !rows.some((row) => row.sourceModule === "Accounts Payable Voucher")) {
      rows.push({
        moduleRefNo: linkedApv.transactionNo,
        sourceModule: "Accounts Payable Voucher",
        referenceDate: formatPurchaseOrderDisplayDate(linkedApv.documentDate),
        onView: () => router.push(`${AccountsPayableVoucherHref}/view/${linkedApv.id}`),
      });
    }
    if (linkedDv && !rows.some((row) => row.sourceModule === "Disbursement Voucher")) {
      rows.push({
        moduleRefNo: linkedDv.voucherNo,
        sourceModule: "Disbursement Voucher",
        referenceDate: formatPurchaseOrderDisplayDate(linkedDv.voucherDate),
        onView: () => router.push(getDisbursementVoucherViewLink(linkedDv.id)),
      });
    }

    if (linkedRequestForPayment) {
      rows.push({
        moduleRefNo: linkedRequestForPayment.transactionNo,
        sourceModule: "Request for Payment",
        referenceDate: formatPurchaseOrderDisplayDate(linkedRequestForPayment.documentDate),
        onView: () => router.push(getRequestForPaymentViewLink(linkedRequestForPayment.id)),
      });
    }

    return rows;
  }, [linkedRequestForPayment, linkedApv, linkedDv, page.purchaseRequests, page.values.items, page.values.prNo, router]);
  const approvalHistoryQuery = usePurchaseOrderApprovalHistory(page.existingOrder?.id, page.mode !== "add");
  const approvalHistory = useMemo(
    () => buildPurchaseOrderApprovalTimeline({
      history: approvalHistoryQuery.data,
      isLoading: approvalHistoryQuery.isLoading,
      isError: approvalHistoryQuery.isError,
      hasRecord: Boolean(page.existingOrder?.id),
    }),
    [approvalHistoryQuery.data, approvalHistoryQuery.isError, approvalHistoryQuery.isLoading, page.existingOrder?.id],
  );
  const auditTrailHref = `${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Purchase Order")}&dateRange=all`;

  if (page.needsRecord && !page.existingOrder && !page.isRecordLoading) {
    return <PurchaseOrderNotFound />;
  }

  return (
    <section className="grid gap-5">
      <PurchaseOrderFormHeader
        copyFromRecords={page.copyFromRecords}
        isSaving={page.isSubmitting}
        mode={page.mode}
        recordId={page.recordId}
        values={page.values}
        onCopyFromSource={page.copyFromSourceRecords}
        onPreview={() => page.setShowPreview(true)}
        onSave={() => { void page.handleSubmit(); }}
      />

      <ModuleTransactionTracker
        currentStep="PO"
        onStepClick={handleTrackerStepClick}
        steps={[
          {
            code: "PR",
            label: "Purchase Request",
            documentNo: page.existingOrder?.prNo ?? page.values.prNo,
            href: page.existingOrder?.purchaseRequestId || page.sourcePurchaseRequestId
              ? `${PurchaseRequestHref}/view/${page.existingOrder?.purchaseRequestId ?? page.sourcePurchaseRequestId}`
              : undefined,
          },
          {
            code: "PO",
            label: "Purchase Order",
            documentNo: page.values.transNo,
            href: page.existingOrder?.id ? `${PurchaseOrderHref}/view/${page.existingOrder.id}` : undefined,
          },
          ...(linkedApvId
            ? [
                {
                  code: AccountsPayableVoucherModuleCode,
                  label: "AP Voucher",
                  documentNo: linkedApvNo || undefined,
                  href: `${AccountsPayableVoucherHref}/view/${linkedApvId}`,
                },
                ...(linkedDvId
                  ? [
                      {
                        code: "DV",
                        label: "Disbursement Voucher",
                        documentNo: linkedDvNo || undefined,
                        href: getDisbursementVoucherViewLink(linkedDvId),
                      },
                    ]
                  : linkedCv
                    ? [
                        {
                          code: "CV",
                          label: "Cash Voucher",
                          documentNo: linkedCv.voucherNo,
                          href: getCashVoucherViewLink(linkedCv.id),
                        },
                      ]
                    : linkedRequest.steps.length
                      ? linkedRequest.steps
                      : [
                          {
                            code: "PAY",
                            label: "Next step",
                            documentNo: "Choose document",
                            choices: [
                              { code: RequestForPaymentModuleCode, label: "Request for Payment" },
                              { code: "DV", label: "Disbursement Voucher" },
                              { code: "CV", label: "Cash Voucher" },
                            ],
                          },
                        ]),
              ]
            : linkedRequest.steps.length
            ? linkedRequest.steps
            : [
                {
                  code: "NEXT",
                  label: "Next step",
                  documentNo: "Choose document",
                  choices: [
                    {
                      code: AccountsPayableVoucherModuleCode,
                      label: "AP Voucher",
                      href: workflowPurchaseOrderId ? getApvAddHref(workflowPurchaseOrderId) : undefined,
                    },
                    {
                      code: PurchaseJournalModuleCode,
                      label: "Purchase Journal",
                      href: workflowPurchaseOrderId ? getPurchaseJournalAddHref(workflowPurchaseOrderId) : undefined,
                    },
                    {
                      code: RequestForPaymentModuleCode,
                      label: "Request for Payment",
                      href: workflowPurchaseOrderId ? getRequestForPaymentAddHref(workflowPurchaseOrderId) : undefined,
                    },
                  ],
                },
              ]),
        ]}
      />

      <PurchaseOrderDetailsForm
            isReadonly={page.isReadonly}
            isTransactionNumberReadonly={page.isTransactionNumberReadonly}
            partyOptions={partyOptions}
            projectOptions={projectOptions}
            values={page.values}
            onSelectParty={(partyCode) => {
              const party = partyStore.records.find((record) => record.partyCodeNo === partyCode);
              const termName = party?.termName ?? "";
              const termId = party?.termId ?? "";

              page.updateField("partyId", party?.id ?? "");
              page.updateField("vceCode", party?.partyCodeNo ?? "");
              page.updateField("vceName", party ? getPartyDisplayName(party) : "");
              page.updateField("address", party ? formatPartyAddress(getPurchaseOrderPartyAddress(party)) : "");
              page.updateField("contactPerson", party?.contactPerson ?? "");
              page.updateField("emailAddress", party?.email ?? "");
              page.updateField("contactNo", party?.contactNo ?? "");
              page.updateField("termId", termId);
              page.updateField("termsOfPayment", termName);
              if (party?.purchaseType && !page.values.copyFromSource) {
                page.updateField("purchaseType", formatPurchaseTypesFromSelection(party.purchaseType));
              }

              const partyAtcCode = party?.atcCode || getPartyDefaultEwtCode(party, taxCodes) || "";
              const partyEwtRate = partyAtcCode ? getEwtPercentFromCode(partyAtcCode, taxCodes) : 0;
              const partyEwtStr = partyAtcCode && partyEwtRate ? `${partyEwtRate}%` : "";

              // Check if party has tax information recorded (Input VAT, EWT, WVAT, FWT, or ATC Code)
              const hasPartyTaxInfo = Boolean(
                hasPartyTaxInformation(party) || partyAtcCode || partyEwtStr,
              );

              // If party has tax info, default to VAT Inc and VATable: True; only off if none recorded
              const nextVatMode: "VAT Inc" | "VAT Ex" = hasPartyTaxInfo ? "VAT Inc" : "VAT Ex";
              const nextVatInclusiveStr = nextVatMode === "VAT Inc" ? "True" : "False";

              page.updateField("vatInclusiveMode", nextVatMode);

              const updatedItems = page.values.items.map((item) => {
                const itemAtcCode = item.atcCode || partyAtcCode;
                const itemEwt = item.ewt || partyEwtStr;
                const isVatable = Boolean(hasPartyTaxInfo || itemAtcCode || itemEwt);

                return recalculatePurchaseOrderItem({
                  ...item,
                  vatable: isVatable ? "True" : "False",
                  vatInclusive: nextVatInclusiveStr,
                  atcCode: itemAtcCode,
                  ewt: itemEwt,
                });
              });
              page.updateItems(updatedItems);

              if (termId || termName) {
                const nextSchedules = generateDefaultPaymentSchedule(
                  page.values.documentDate,
                  termId || termName,
                  getPurchaseOrderTotals({ items: updatedItems }).grossAmount,
                  termDropdown.terms,
                );
                page.updateField("paymentSchedules", nextSchedules);
              }
            }}
            onSelectProject={(projectCode) => {
              if (page.isReadonly || page.values.copyFromSource) return;

              const selectedProject = (projectOptionsQuery.data ?? []).find(
                (project) => (project.projectCode || project.projectName).toLowerCase() === projectCode.toLowerCase(),
              );
              page.updateField("projectResponsibilityCenterId", selectedProject?.id ?? "");
              page.updateField("projectCode", selectedProject?.projectCode || projectCode);
              page.updateField("projectName", selectedProject?.projectName ?? "");
            }}
            onUpdateField={page.updateField}
            onUpdateVatInclusiveMode={(nextMode) => {
              const nextVatIncStr = nextMode === "VAT Inc" ? "True" : "False";
              const updatedItems = page.values.items.map((item) =>
                recalculatePurchaseOrderItem({
                  ...item,
                  vatInclusive: nextVatIncStr,
                }),
              );
              page.updateItems(updatedItems);
            }}
          />

      <ModuleReferenceTable rows={referenceRows} number={3} collapsible />

      <TransactionSection number={4} title="Purchase Order Details" flush collapsible className="overflow-hidden">
          <PurchaseOrderEntrySection
            tab="details"
            accountingRows={page.values.accountingEntries}
            error={page.errors.items}
            itemDescriptionOptions={page.itemDescriptionOptions}
            isReadonly={page.isReadonly}
            purchaseType={page.values.purchaseType}
            vatInclusiveMode={page.values.vatInclusiveMode ?? "VAT Inc"}
            copyFromSource={page.values.copyFromSource}
            currentOrderId={page.existingOrder?.id ?? page.recordId}
            orders={page.orders}
            purchaseRequests={page.purchaseRequests}
            rows={page.values.items}
            serviceDescriptionOptions={page.serviceDescriptionOptions}
            onAccountingRowsChange={page.updateAccountingEntries}
            onRowsChange={page.updateItems}
          />
      </TransactionSection>

      <PurchaseOrderTotalsSummary currency={page.values.currency} rows={page.values.items} />

      <TransactionSection number={5} title="Attachments, Approval & Audit" flush collapsible>
        <ModuleApprovalAuditPanel
          compact
          approvalHistory={approvalHistory}
          auditTrail={audit.timeline}
          auditTrailTotalCount={audit.total}
          auditTrailHref={auditTrailHref}
          attachments={
            <PurchaseOrderFileAttachmentFields
              attachments={page.values.attachments}
              compact
              isReadonly={page.isReadonly}
              onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
              onOcrApply={(attachments) => page.applyOcrValues((current) => applyPurchaseOrderOcr(current, attachments, partyStore.records))}
            />
          }
        />
      </TransactionSection>
      <PurchaseOrderReportPreview isOpen={page.showPreview} record={page.previewRecord} onClose={() => page.setShowPreview(false)} />
    </section>
  );
}

function referenceMatches(references: string | null | undefined, candidate: string): boolean {
  const normalizedCandidate = candidate.trim().toLowerCase();
  if (!normalizedCandidate || !references) return false;

  return references.split(/[;,]/).some((reference) => {
    const normalizedReference = reference.trim().toLowerCase();
    return normalizedReference === normalizedCandidate || normalizedReference.endsWith(`:${normalizedCandidate}`);
  });
}

function buildPurchaseOrderApprovalTimeline({
  history,
  isLoading,
  isError,
  hasRecord,
}: {
  history?: PurchaseOrderApprovalHistory;
  isLoading: boolean;
  isError: boolean;
  hasRecord: boolean;
}): ModuleApprovalTimelineItem[] {
  if (!hasRecord) return [{ label: "Not saved yet", detail: "Approval activity will appear after saving.", active: true }];
  if (isLoading) return [{ label: "Loading approval history", detail: "Checking the latest approval progress…", active: true }];
  if (isError || !history) return [{ label: "Approval history unavailable", detail: "Could not load approval details. Try refreshing.", rejected: true }];

  const events: ModuleApprovalTimelineItem[] = [
    { label: "Purchase Order created", detail: "Purchase order was created.", timestamp: history.createdAt, completed: true },
  ];
  if (history.submittedAt) {
    events.push({ label: "Submitted for approval", detail: "Approval workflow started.", timestamp: history.submittedAt, completed: true });
  } else if (history.status === "DRAFT") {
    events.push({ label: "Draft", detail: "Purchase order is saved as a draft.", active: true });
  }

  history.approvers.forEach((approver) => {
    const status = approver.status.toUpperCase();
    const isApproved = status === "APPROVED";
    const isRejected = status === "DISAPPROVED" || status === "REJECTED";
    const isPending = !isApproved && !isRejected;
    const comment = approver.remarks?.trim();
    const detail = [isApproved ? "Approved" : isRejected ? "Disapproved" : "Waiting for approval", comment ? `Comment: ${comment}` : ""]
      .filter(Boolean)
      .join(" · ");
    events.push({
      label: `Approver ${approver.sequence} · ${approver.name}`,
      detail,
      timestamp: approver.approvedAt,
      completed: isApproved,
      rejected: isRejected,
      active: isPending && history.status === "FOR_APPROVAL",
    });
  });

  if (history.status === "FOR_APPROVAL" && history.approvers.length === 0) {
    events.push({ label: "Approval routing", detail: "Waiting for an approver to be assigned.", active: true });
  } else if (history.status === "POSTED") {
    events.push({ label: "Approved", detail: "All required approvals are complete.", timestamp: history.postedAt, completed: true });
  } else if (history.status === "DISAPPROVED") {
    events.push({ label: "Disapproved", detail: "Purchase order was disapproved.", timestamp: history.disapprovedAt, rejected: true });
  } else if (history.status === "CANCELLED") {
    events.push({ label: "Cancelled", detail: "Purchase order was cancelled." });
  }
  return events;
}

function createPartyOptions(
  records: PartyInformationRecord[],
  values: { vceCode: string; vceName: string },
): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = records
    .filter(
      (record) =>
        record.status === "Active" &&
        record.partyCodeNo.trim() !== "" &&
        record.partyTypes.some((partyType) => partyType.trim().toUpperCase() === "VENDOR"),
    )
    .map((record) => ({
      description: record.partyTypes.join(", "),
      label: record.partyCodeNo,
      name: getPartyDisplayName(record),
      selectedDetails: record.partyCodeNo,
      value: record.partyCodeNo,
    }));
  const selectedValue = values.vceCode;

  if (selectedValue && !options.some((option) => option.value === selectedValue)) {
    options.unshift({
      description: "Current party",
      disabled: true,
      label: values.vceCode,
      name: values.vceName || values.vceCode,
      selectedDetails: values.vceCode,
      value: selectedValue,
    });
  }

  return options;
}


function PurchaseOrderNotFound() {
  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Purchase Order Not Found"
        description="The selected purchase order could not be found."
        actions={
          <Link href={PurchaseOrderHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to List
          </Link>
        }
      />
    </section>
  );
}

function PurchaseOrderFormSkeleton() {
  return (
    <section className="grid gap-5">
      <div className="h-36 animate-pulse rounded-xl bg-white shadow-sm" />
      <div className="h-96 animate-pulse rounded-lg bg-white shadow-sm" />
    </section>
  );
}
