"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  AccountsPayableVoucherModuleCode,
  AccountsPayableVoucherPurchaseTransactionType,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import {
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import {
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { PurchaseOrderHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { PurchaseRequestHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { calculateAccountsPayableVoucherDueDate } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import {
  createLookupTermOptions,
  createCostCenterOptions,
  createPartyOptions,
  createTermOptions,
  findPayableAccount,
  formatPartyAddress,
  getPartyDropdownEmptyMessage,
  getPartyPurchaseTaxDefaults,
  getProjectDropdownEmptyMessage,
  getTermDropdownEmptyMessage,
  isIndividualParty,
  mapLookupTermToMaintenanceTerm,
  mapPartyRecordToLookupParty,
  mergePayableAccountOptions,
  shouldApplyPartyDefaultsToLineParty,
} from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherFormData";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceLookupData";
import {
  useAccountsPayableVoucherPartyOptions,
  useAccountsPayableVoucherPayableAccountOptions,
  useAccountsPayableVoucherResponsibilityCenterOptions,
  useAccountsPayableVoucherTermOptions,
} from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { useAccountsPayableVoucherFormPage } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucherFormPage";
import { useDisbursementVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucher";
import { useCashVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucher";
import { useLinkedRequestForPayment } from "@gr8books/frontend/products/books/hooks/cash-disbursements/request-for-payment/useLinkedRequestForPayment";
import {
  getRequestForPaymentViewLink,
  RequestForPaymentAddLink,
  RequestForPaymentModuleCode,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import { usePaymentTermsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/usePaymentTerms";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { isPurchaseOrderLinkedToRequest } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestCopyFromData";
import { usePurchaseOrderStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrder";
import { usePurchaseRequestStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequest";
import { useTransactionAuditTrail } from "@gr8books/frontend/shared/hooks/audit-logs/useTransactionAuditTrail";
import { useRecordApprovalTimeline } from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";
import { useTaxes } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import type { PurchaseOrderTermScheduleContext } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type { AccountsPayableVoucherPartyAddTarget } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherDataEntryTableTypes";
import type { AccountsPayableVoucherLookupParty } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { PaymentTerms } from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import type { ProjectMaintenance } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useWorkflowSaveConfirmation } from "@gr8books/frontend/products/books/hooks/approval-management/useWorkflowSaveConfirmation";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

const PurchaseTaxCodeQuery = {
  transactionType: AccountsPayableVoucherPurchaseTransactionType,
} as const;
const dueDateField = "dueDate" as const;

export function useAccountsPayableVoucherFormController() {
  const page = useAccountsPayableVoucherFormPage();
  const router = useRouter();
  const audit = useTransactionAuditTrail("Accounts Payable Voucher", page.existingRecord?.id);
  const approval = useRecordApprovalTimeline("APV", page.existingRecord);
  const disbursementVouchers = useDisbursementVoucherStore((state) => state.vouchers);
  const cashVouchers = useCashVoucherStore((state) => state.vouchers);
  const purchaseRequests = usePurchaseRequestStore((state) => state.requests);
  const purchaseOrders = usePurchaseOrderStore((state) => state.orders);
  const partyStore = usePartiesStore();
  const paymentTermsStore = usePaymentTermsStore();
  const partyOptionsQuery = useAccountsPayableVoucherPartyOptions();
  const payableAccountOptionsQuery = useAccountsPayableVoucherPayableAccountOptions();
  const projectOptionsQuery = useProjectMaintenanceLookup();
  const responsibilityCenterOptionsQuery = useAccountsPayableVoucherResponsibilityCenterOptions();
  const termOptionsQuery = useAccountsPayableVoucherTermOptions();
  const taxCodesQuery = useTaxes(PurchaseTaxCodeQuery);
  const [partyAddTarget, setPartyAddTarget] = useState<"header" | AccountsPayableVoucherPartyAddTarget | null>(null);
  const [isProjectNameDialogOpen, setIsProjectNameDialogOpen] = useState(false);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isTermsDialogOpen, setIsTermsDialogOpen] = useState(false);
  const [isPaymentScheduleOpen, setIsPaymentScheduleOpen] = useState(false);

  const linkedDisbursementVoucher = page.workflowDvId
    ? disbursementVouchers.find((voucher) => voucher.id === page.workflowDvId)
    : disbursementVouchers.find(
      (voucher) =>
        Boolean(page.existingRecord?.transactionNo) &&
        voucher.sourceModule === "ACCOUNTS_PAYABLE_VOUCHER" &&
        (referenceMatches(voucher.voucherReferenceNo, page.existingRecord!.transactionNo) ||
          referenceMatches(voucher.invoiceReferenceNo, page.existingRecord!.transactionNo)),
    );
  const linkedCashVoucher = linkedDisbursementVoucher || page.workflowDvId
    ? undefined
    : cashVouchers.find(
      (voucher) =>
        Boolean(page.existingRecord?.transactionNo) &&
        voucher.sourceModule === "ACCOUNTS_PAYABLE_VOUCHER" &&
        (referenceMatches(voucher.voucherReferenceNo, page.existingRecord!.transactionNo) ||
          referenceMatches(voucher.invoiceReferenceNo, page.existingRecord!.transactionNo)),
    );
  const linkedRequest = useLinkedRequestForPayment("APV", page.existingRecord?.id);
  const linkedRequestForPayment = linkedRequest.record;
  const taxCodes = taxCodesQuery.data ?? [];
  const partyRecords = partyOptionsQuery.data ?? [];
  const projectRecords = projectOptionsQuery.data ?? [];
  const responsibilityCenters = responsibilityCenterOptionsQuery.data ?? [];
  const termRecords = termOptionsQuery.data ?? [];
  const scheduleTerms = useMemo<PurchaseOrderTermScheduleContext[]>(
    () => termRecords.map((term) => ({ id: term.id, name: term.name, datemode: term.dateMode, period: term.period })),
    [termRecords],
  );
  const defaultPayableAccounts = useMemo(
    () =>
      mergePayableAccountOptions(
        payableAccountOptionsQuery.data?.accountOptions.defaultPayableAccount ?? [],
        payableAccountOptionsQuery.data?.accountOptions.employeePayableAccount ?? [],
      ),
    [payableAccountOptionsQuery.data],
  );
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => createPartyOptions(partyRecords, page.values.partyCode, page.values.partyName),
    [page.values.partyCode, page.values.partyName, partyRecords],
  );
  const projectOptions = useMemo<AppAdvancedDropdownOption[]>(
    () =>
      createProjectNameLookupOptions({
        currentProjectCode: page.values.projectCode,
        currentProjectName: page.values.projectName,
        options: projectRecords,
      }),
    [page.values.projectCode, page.values.projectName, projectRecords],
  );
  const termOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => createTermOptions(createLookupTermOptions(termRecords), page.values.termId, page.values.terms),
    [page.values.termId, page.values.terms, termRecords],
  );
  const auditTrailHref = `${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Accounts Payable Voucher")}&dateRange=all`;
  const costCenterOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => createCostCenterOptions(responsibilityCenters, page.values.responsibilityCenterId ?? "", page.values.responsibilityCenter),
    [page.values.responsibilityCenter, page.values.responsibilityCenterId, responsibilityCenters],
  );
  const referenceRows = useMemo(() => {
    const references = new Set<string>();
    const linkedPurchaseRequest = purchaseRequests.find((record) => record.id === page.workflowPurchaseRequestId);
    (page.workflowPurchaseRequestNo || linkedPurchaseRequest?.transNo || "")
      .split(/[;,]/)
      .map((value) => value.trim())
      .filter(Boolean)
      .forEach((value) => references.add(value));
    page.values.referenceNo
      ?.split(/[;,]/)
      .map((value) => value.trim())
      .filter(Boolean)
      .forEach((value) => references.add(value));
    page.values.expenseLines.forEach((line) => {
      if (line.referenceNo?.trim()) references.add(line.referenceNo.trim());
    });
    const linkedPurchaseOrder = purchaseOrders.find((order) => order.id === page.values.purchaseOrderId);
    if (linkedPurchaseOrder) references.add(linkedPurchaseOrder.transNo);
    // A Purchase Order reference also lists the Purchase Requests it was made from.
    const referencedNumbers = new Set(Array.from(references, (reference) => reference.replace(/^(?:PR|PO)\s*:/i, "").trim().toLowerCase()));
    purchaseOrders
      .filter((order) => referencedNumbers.has(order.transNo.trim().toLowerCase()))
      .forEach((order) =>
        purchaseRequests
          .filter((request) => isPurchaseOrderLinkedToRequest(order, request) && !referencedNumbers.has(request.transNo.trim().toLowerCase()))
          .forEach((request) => references.add(request.transNo)),
      );
    const rows = Array.from(references).map((referenceNo) => {
      const normalizedReference = referenceNo
        .replace(/^(?:PR|PO)\s*:/i, "")
        .trim()
        .toLowerCase();
      const purchaseRequest = purchaseRequests.find((record) => record.transNo.trim().toLowerCase() === normalizedReference);
      const isPurchaseRequest = Boolean(purchaseRequest) || /^PR/i.test(normalizedReference);
      const purchaseRequestId =
        purchaseRequest?.id ||
        (normalizedReference === (page.workflowPurchaseRequestNo || linkedPurchaseRequest?.transNo || "").trim().toLowerCase()
          ? page.workflowPurchaseRequestId
          : undefined);
      const purchaseOrder = page.purchaseOrderCopyRecords.find(
        (record) =>
          record.source === "Purchase Order" &&
          [record.sourceNo, record.id.split(":").at(-1) ?? record.id].some(
            (candidate) => candidate.trim().toLowerCase() === normalizedReference,
          ),
      );

      return {
        moduleRefNo: referenceNo,
        sourceModule: isPurchaseRequest ? "Purchase Request" : purchaseOrder?.source ?? "Linked transaction",
        referenceDate: isPurchaseRequest
          ? purchaseRequest?.prDate ? formatTransactionDisplayDate(purchaseRequest.prDate) : "-"
          : purchaseOrder?.documentDate ? formatTransactionDisplayDate(purchaseOrder.documentDate) : "-",
        href: isPurchaseRequest
          ? purchaseRequestId ? `${PurchaseRequestHref}/view/${purchaseRequestId}` : undefined
          : purchaseOrder ? `${PurchaseOrderHref}/view/${purchaseOrder.id}` : undefined,
      };
    });

    if (linkedDisbursementVoucher && !rows.some((row) => row.moduleRefNo === linkedDisbursementVoucher.voucherNo)) {
      rows.push({
        moduleRefNo: linkedDisbursementVoucher.voucherNo,
        sourceModule: "Disbursement Voucher",
        referenceDate: formatTransactionDisplayDate(linkedDisbursementVoucher.voucherDate),
        href: getDisbursementVoucherViewLink(linkedDisbursementVoucher.id),
      });
    }
    if (linkedCashVoucher && !rows.some((row) => row.moduleRefNo === linkedCashVoucher.voucherNo)) {
      rows.push({
        moduleRefNo: linkedCashVoucher.voucherNo,
        sourceModule: "Cash Voucher",
        referenceDate: formatTransactionDisplayDate(linkedCashVoucher.voucherDate),
        href: getCashVoucherViewLink(linkedCashVoucher.id),
      });
    }
    if (linkedRequestForPayment) {
      rows.push({
        moduleRefNo: linkedRequestForPayment.transactionNo,
        sourceModule: "Request for Payment",
        referenceDate: formatTransactionDisplayDate(linkedRequestForPayment.documentDate),
        href: getRequestForPaymentViewLink(linkedRequestForPayment.id),
      });
    }
    return rows;
  }, [linkedRequestForPayment, linkedCashVoucher, linkedDisbursementVoucher, page.purchaseOrderCopyRecords, page.values.expenseLines, page.values.purchaseOrderId, page.values.referenceNo, page.workflowPurchaseRequestId, page.workflowPurchaseRequestNo, purchaseOrders, purchaseRequests]);

  useEffect(() => {
    // Wait for the list: the empty fallback is a new array on each render and would rerun this effect endlessly.
    if (page.mode !== "add" || !responsibilityCenterOptionsQuery.data) return;

    const selectedCenter = responsibilityCenters.find(
      (center) =>
        center.id === page.values.responsibilityCenterId &&
        center.status.toUpperCase() === "ACTIVE" &&
        center.financialType === "COST_CENTER",
    );
    if (!selectedCenter) {
      const activeCenter = responsibilityCenters.find(
        (center) => center.status.toUpperCase() === "ACTIVE" && center.financialType === "COST_CENTER",
      );
      page.updateHeaderField("responsibilityCenterId", activeCenter?.id);
      page.updateHeaderField("responsibilityCenter", activeCenter?.name ?? "");
    }
  }, [page.mode, page.values.responsibilityCenterId, responsibilityCenterOptionsQuery.data]);

  const workflowSaveConfirmation = useWorkflowSaveConfirmation({
    moduleCode: "APV", amount: Number(page.values.amount) || 0, documentLabel: "accounts payable voucher",
  });

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === AccountsPayableVoucherModuleCode || (step.code === "PAY" && !step.href)) return;
    const hasDirectVoucher = Boolean(linkedDisbursementVoucher || linkedCashVoucher || page.workflowDvId);
    if (!hasDirectVoucher && linkedRequest.openStep(step)) return;
    // A Request for Payment, DV and CV are the choices after an APV; they share the same handoff.
    const isRequestStep = step.code === RequestForPaymentModuleCode;
    const isPaymentStep = isRequestStep || step.code === "DV" || step.code === "CV";
    const paymentAddLink = isRequestStep ? RequestForPaymentAddLink : step.code === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink;
    const paymentLabel = step.code === "CV" ? "Cash Voucher" : "Disbursement Voucher";
    // A Request for Payment copies the APV itself, so it does not need a Purchase Order.
    if (isPaymentStep && !isRequestStep && !page.workflowPurchaseOrderId) {
      toast.error(`Copy from a Purchase Order before proceeding to a ${paymentLabel}.`);
      return;
    }
    // Every branch below saves an editable APV (payment step, or a linked step with a link).
    if (!page.isReadonly && (isPaymentStep || step.href) && !page.validateForWorkflow()) return;
    if (!page.isReadonly && (isPaymentStep || step.href) && !(await workflowSaveConfirmation.confirm())) return;

    if (isPaymentStep && page.values.status !== "Posted") {
      const savedApv = page.isReadonly
        ? page.existingRecord
          ? { id: page.existingRecord.id, status: page.existingRecord.status, transactionNo: page.existingRecord.transactionNo }
          : undefined
        : await page.saveForWorkflow();
      if (!savedApv) return;
      const query = new URLSearchParams({ sourceApvId: savedApv.id, sourceApvNo: savedApv.transactionNo });
      if (page.workflowPurchaseOrderId) query.set("sourcePurchaseOrderId", page.workflowPurchaseOrderId);
      if (page.workflowPurchaseOrderNo) query.set("sourcePurchaseOrderNo", page.workflowPurchaseOrderNo);
      if (page.workflowPurchaseRequestId) query.set("sourcePurchaseRequestId", page.workflowPurchaseRequestId);
      if (page.workflowPurchaseRequestNo) query.set("sourcePurchaseRequestNo", page.workflowPurchaseRequestNo);
      // No active APV approval rule: the voucher posted on save, so continue straight to payment.
      if (savedApv.status === "Posted") {
        router.push(`${paymentAddLink}?${query.toString()}`);
        return;
      }
      showApprovalRequiredToast({
        moduleCode: AccountsPayableVoucherModuleCode,
        moduleLabel: "AP Voucher",
        documentNo: savedApv.transactionNo,
        referenceId: savedApv.id,
        returnTo: `${paymentAddLink}?${query.toString()}`,
        navigate: router.push,
      });
      return;
    }

    if (page.isReadonly) {
      if (!step.href) return;
      const target = new URL(step.href, window.location.origin);
      target.searchParams.set("workflowApvNo", page.existingRecord?.transactionNo ?? page.values.transactionNo);
      if (page.existingRecord?.id) target.searchParams.set("workflowApvId", page.existingRecord.id);
      if (isPaymentStep && page.existingRecord) {
        target.searchParams.set("sourceApvId", page.existingRecord.id);
        target.searchParams.set("sourceApvNo", page.existingRecord.transactionNo);
      }
      if (page.workflowDvId) target.searchParams.set("workflowDvId", page.workflowDvId);
      if (page.workflowDvNo) target.searchParams.set("workflowDvNo", page.workflowDvNo);
      if (page.workflowPurchaseOrderNo) target.searchParams.set("workflowPurchaseOrderNo", page.workflowPurchaseOrderNo);
      if (page.workflowPurchaseRequestNo) target.searchParams.set("workflowPurchaseRequestNo", page.workflowPurchaseRequestNo);
      router.push(`${target.pathname}${target.search}`);
      return;
    }

    if (isPaymentStep) {
      const savedApv = await page.saveForWorkflow();
      if (!savedApv) return;
      const query = new URLSearchParams({ sourceApvId: savedApv.id, sourceApvNo: savedApv.transactionNo });
      if (page.workflowPurchaseOrderId) query.set("sourcePurchaseOrderId", page.workflowPurchaseOrderId);
      if (page.workflowPurchaseOrderNo) query.set("sourcePurchaseOrderNo", page.workflowPurchaseOrderNo);
      if (page.workflowPurchaseRequestId) query.set("sourcePurchaseRequestId", page.workflowPurchaseRequestId);
      if (page.workflowPurchaseRequestNo) query.set("sourcePurchaseRequestNo", page.workflowPurchaseRequestNo);
      router.push(`${paymentAddLink}?${query.toString()}`);
      return;
    }

    if (!step.href) return;
    const savedApv = await page.saveForWorkflow();
    if (!savedApv) return;
    const target = new URL(step.href, window.location.origin);
    target.searchParams.set("workflowApvNo", savedApv.transactionNo);
    target.searchParams.set("workflowApvId", savedApv.id);
    if (page.workflowDvId) target.searchParams.set("workflowDvId", page.workflowDvId);
    if (page.workflowDvNo) target.searchParams.set("workflowDvNo", page.workflowDvNo);
    if (page.workflowPurchaseOrderNo) target.searchParams.set("workflowPurchaseOrderNo", page.workflowPurchaseOrderNo);
    if (page.workflowPurchaseRequestNo) target.searchParams.set("workflowPurchaseRequestNo", page.workflowPurchaseRequestNo);
    router.push(`${target.pathname}${target.search}`);
  }

  function selectParty(record: AccountsPayableVoucherLookupParty | null, fallbackName = "") {
    const previousPartyCode = page.values.partyCode;
    const partyCode = record?.partyCodeNo ?? "";
    const partyName = record ? record.name : fallbackName;

    page.updateHeaderField("partyCode", partyCode);
    page.updateHeaderField("partyName", partyName);
    page.updateHeaderField("partyId", record?.id);
    page.updateHeaderField("address", record ? formatPartyAddress(record) : "");
    page.updateHeaderField("contactPerson", record?.contactPerson || (isIndividualParty(record) ? partyName : ""));
    page.updateHeaderField("contactNo", record?.contactNo ?? "");
    applyPartyPurchaseTaxDefaults(record, previousPartyCode, partyCode);

    if (record?.defaultPayableAccount) {
      const account = findPayableAccount(record.defaultPayableAccount, defaultPayableAccounts);
      if (account) {
        page.updateHeaderField("creditAccountCode", account.accountNumber);
        page.updateHeaderField("creditAccountTitle", account.accountName);
        page.updateHeaderField("creditAccountId", account.id);
      }
    }
    if (record?.termId || record?.termName) {
      const term = termRecords.find((currentTerm) => currentTerm.id === record.termId);
      page.updateHeaderField("termId", record.termId);
      page.updateHeaderField("terms", record.termName);
      page.updateHeaderField(
        dueDateField,
        calculateAccountsPayableVoucherDueDate(page.values.documentDate, mapLookupTermToMaintenanceTerm(term)),
      );
    }
  }

  async function handleCreateParty(record: PartyInformationRecord) {
    const result = await partyOptionsQuery.refetch();
    const lookupParty = result.data?.find((party) => party.id === record.id) ?? mapPartyRecordToLookupParty(record);

    if (partyAddTarget === "header" || partyAddTarget === null) {
      selectParty(lookupParty);
    } else if (partyAddTarget.kind === "expense") {
      page.updateExpenseLine(partyAddTarget.id, "partyCode", lookupParty.partyCodeNo);
      page.updateExpenseLine(partyAddTarget.id, "partyName", lookupParty.name);
      applyCreatedPartyExpenseTaxDefaults(partyAddTarget.id, lookupParty);
    } else {
      page.updateAccountingEntry(partyAddTarget.id, "partyCode", lookupParty.partyCodeNo);
      page.updateAccountingEntry(partyAddTarget.id, "partyName", lookupParty.name);
      applyCreatedPartyAccountingTaxDefaults(partyAddTarget.id, lookupParty);
    }
    setPartyAddTarget(null);
  }

  function applyCreatedPartyExpenseTaxDefaults(lineId: string, party: AccountsPayableVoucherLookupParty) {
    const defaults = getPartyPurchaseTaxDefaults(party, taxCodes);
    if (!party.defaultPurchaseInputVatTaxSourceKey || defaults.inputVatCode) {
      page.updateExpenseLine(lineId, "vat", defaults.inputVatCode);
      page.updateExpenseLine(lineId, "vatPercent", defaults.inputVatPercent);
    }
    if (!party.defaultPurchaseEwtTaxSourceKey || defaults.atcCode) {
      page.updateExpenseLine(lineId, "atc", defaults.atcCode);
      page.updateExpenseLine(lineId, "atcPercent", defaults.atcPercent);
    }
  }

  function applyCreatedPartyAccountingTaxDefaults(entryId: string, party: AccountsPayableVoucherLookupParty) {
    const defaults = getPartyPurchaseTaxDefaults(party, taxCodes);
    if (!party.defaultPurchaseInputVatTaxSourceKey || defaults.inputVatCode) {
      page.updateAccountingEntry(entryId, "vatType", defaults.inputVatCode);
    }
    if (!party.defaultPurchaseEwtTaxSourceKey || defaults.atcCode) {
      page.updateAccountingEntry(entryId, "atcCode", defaults.atcCode);
    }
  }

  function handleCreateProject(project: ProjectMaintenance) {
    page.updateHeaderField("projectCode", project.projectCode);
    page.updateHeaderField("projectName", project.projectName);
    setIsProjectNameDialogOpen(false);
  }

  function handleCreateTerm(term: PaymentTerms) {
    page.updateHeaderField("termId", term.id);
    page.updateHeaderField("terms", term.name);
    page.updateHeaderField(
      dueDateField,
      calculateAccountsPayableVoucherDueDate(page.values.supplierInvoiceDate || page.values.documentDate, term),
    );
    setIsTermsDialogOpen(false);
  }

  function applyPartyPurchaseTaxDefaults(
    record: AccountsPayableVoucherLookupParty | null,
    previousPartyCode: string,
    nextPartyCode: string,
  ) {
    if (!record) return;
    const defaults = getPartyPurchaseTaxDefaults(record, taxCodes);
    const shouldApplyInputVat = !record.defaultPurchaseInputVatTaxSourceKey || defaults.inputVatCode;
    const shouldApplyEwt = !record.defaultPurchaseEwtTaxSourceKey || defaults.atcCode;
    if (!shouldApplyInputVat && !shouldApplyEwt) return;

    page.values.expenseLines
      .filter((line) => shouldApplyPartyDefaultsToLineParty(line.partyCode, previousPartyCode, nextPartyCode))
      .forEach((line) => {
        if (shouldApplyInputVat) {
          page.updateExpenseLine(line.id, "vat", defaults.inputVatCode);
          page.updateExpenseLine(line.id, "vatPercent", defaults.inputVatPercent);
        }
        if (shouldApplyEwt) {
          page.updateExpenseLine(line.id, "atc", defaults.atcCode);
          page.updateExpenseLine(line.id, "atcPercent", defaults.atcPercent);
        }
      });
    page.values.accountingEntries
      .filter((entry) => shouldApplyPartyDefaultsToLineParty(entry.partyCode, previousPartyCode, nextPartyCode))
      .forEach((entry) => {
        if (shouldApplyInputVat) page.updateAccountingEntry(entry.id, "vatType", defaults.inputVatCode);
        if (shouldApplyEwt) page.updateAccountingEntry(entry.id, "atcCode", defaults.atcCode);
      });
  }

  function selectTerm(termId: string) {
    const term = termRecords.find((currentTerm) => currentTerm.id === termId);
    page.updateHeaderField("termId", termId);
    page.updateHeaderField("terms", term?.name ?? "");
    page.updateHeaderField(
      dueDateField,
      calculateAccountsPayableVoucherDueDate(
        page.values.supplierInvoiceDate || page.values.documentDate,
        mapLookupTermToMaintenanceTerm(term),
      ),
    );
  }

  function updateDocumentDate(documentDate: string) {
    const term = termRecords.find((currentTerm) => currentTerm.id === page.values.termId);
    page.updateHeaderField("documentDate", documentDate);
    page.updateHeaderField(
      dueDateField,
      calculateAccountsPayableVoucherDueDate(page.values.supplierInvoiceDate || documentDate, mapLookupTermToMaintenanceTerm(term)),
    );
  }

  function updateSupplierInvoiceDate(supplierInvoiceDate: string) {
    const term = termRecords.find((currentTerm) => currentTerm.id === page.values.termId);
    page.updateHeaderField("supplierInvoiceDate", supplierInvoiceDate);
    page.updateHeaderField(
      dueDateField,
      calculateAccountsPayableVoucherDueDate(supplierInvoiceDate || page.values.documentDate, mapLookupTermToMaintenanceTerm(term)),
    );
  }

  function selectProject(projectName: string) {
    const project = projectOptions.find((option) => option.value === projectName);
    page.updateHeaderField("projectName", projectName);
    page.updateHeaderField("projectCode", projectName ? (project?.label ?? page.values.projectCode) : "");
  }

  // Party / Project chosen in the AI assistant: applied once the lookups that party selection depends on have loaded.
  useEffect(() => {
    const prefill = page.assistantHeaderPrefill;
    if (!prefill || partyOptionsQuery.isLoading || termOptionsQuery.isLoading || payableAccountOptionsQuery.isLoading || taxCodesQuery.isLoading) {
      return;
    }

    const partyRecord = partyRecords.find((record) => record.partyCodeNo === prefill.partyCode);
    if (partyRecord) selectParty(partyRecord);
    if (prefill.projectName) {
      page.updateHeaderField("projectName", prefill.projectName);
      page.updateHeaderField("projectCode", prefill.projectCode);
    }
    page.clearAssistantHeaderPrefill();
  });

  function selectCostCenter(responsibilityCenterId: string) {
    const center = responsibilityCenters.find((option) => option.id === responsibilityCenterId);
    page.updateHeaderField("responsibilityCenterId", responsibilityCenterId || undefined);
    page.updateHeaderField("responsibilityCenter", center?.name ?? "");
  }

  return {
    page,
    audit,
    approval,
    partyStore,
    canCreateTerms: paymentTermsStore.permissions.canCreate,
    isPayableAccountLoading: payableAccountOptionsQuery.isLoading,
    isResponsibilityCenterLoading: responsibilityCenterOptionsQuery.isLoading,
    partyAddTarget,
    setPartyAddTarget,
    linkedDisbursementVoucher,
    linkedCashVoucher,
    linkedRequestSteps: linkedRequest.steps,
    handleTrackerStepClick,
    workflowSaveDialog: workflowSaveConfirmation.dialog,
    isProjectNameDialogOpen,
    setIsProjectNameDialogOpen,
    isReportPreviewOpen,
    setIsReportPreviewOpen,
    isTermsDialogOpen,
    setIsTermsDialogOpen,
    isPaymentScheduleOpen,
    setIsPaymentScheduleOpen,
    partyRecords,
    scheduleTerms,
    defaultPayableAccounts,
    partyOptions,
    projectOptions,
    termOptions,
    auditTrailHref,
    costCenterOptions,
    referenceRows,
    partyEmptyMessage: getPartyDropdownEmptyMessage(partyOptionsQuery),
    refreshPartyOptions: () => {
      void partyOptionsQuery.refetch();
    },
    termEmptyMessage: getTermDropdownEmptyMessage(termOptionsQuery),
    projectEmptyMessage: getProjectDropdownEmptyMessage(projectOptionsQuery),
    canCreateParty: partyStore.permissions.canCreate,
    handleCreateParty,
    handleCreateProject,
    handleCreateTerm,
    selectParty,
    selectTerm,
    updateDocumentDate,
    updateSupplierInvoiceDate,
    selectProject,
    selectCostCenter,
  };
}

function referenceMatches(references: string | null | undefined, candidate: string): boolean {
  const normalizedCandidate = candidate.trim().toLowerCase();
  if (!normalizedCandidate || !references) return false;
  return references.split(/[;,]/).some((reference) => {
    const normalizedReference = reference.trim().toLowerCase();
    return normalizedReference === normalizedCandidate || normalizedReference.endsWith(`:${normalizedCandidate}`);
  });
}
