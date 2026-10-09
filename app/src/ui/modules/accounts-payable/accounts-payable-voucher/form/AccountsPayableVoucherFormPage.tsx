"use client";

import {
  AccountsPayableVoucherModuleCode,
  AccountsPayableVoucherPurchaseTransactionType,
} from "@/app/src/constants/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { calculateAccountsPayableVoucherDueDate } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import { createProjectNameLookupOptions } from "@/app/src/data/modules/project-maintenance/ProjectMaintenanceLookupData";
import { useEffect, useMemo, useState, type ChangeEventHandler, type ReactNode } from "react";
import { CalendarClock } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import {
  useAccountsPayableVoucherPartyOptions,
  useAccountsPayableVoucherPayableAccountOptions,
  useAccountsPayableVoucherResponsibilityCenterOptions,
  useAccountsPayableVoucherTermOptions,
} from "@/app/src/hooks/modules/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { useAccountsPayableVoucherFormPage } from "@/app/src/hooks/modules/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucherFormPage";
import { useTermsMaintenanceStore } from "@/app/src/hooks/modules/financial-maintenance/terms-maintenance/useTermsMaintenance";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useProjectMaintenanceLookup } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { useModuleFieldVisibility } from "@/app/src/hooks/shared/field-management/useCurrentModuleFieldManagement";
import { useTaxes } from "@/app/src/hooks/shared/tax/useTaxOptions";
import type { AccountsPayableVoucherLookupParty } from "@/app/src/types/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { TermsMaintenance } from "@/app/src/types/modules/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import type { ProjectMaintenance } from "@/app/src/types/modules/project-maintenance/ProjectMaintenanceTypes";
import {
  applyAccountingEntryPartyTaxDefaults,
  applyExpenseLinePartyTaxDefaults,
} from "@/app/src/ui/modules/accounts-payable/accounts-payable-voucher/entries/AccountsPayableVoucherDataEntryTableHelpers";
import {
  AccountsPayableVoucherDataEntryTables,
  type AccountsPayableVoucherPartyAddTarget,
} from "@/app/src/ui/modules/accounts-payable/accounts-payable-voucher/entries/AccountsPayableVoucherDataEntryTables";
import { AccountsPayableVoucherHeaderPage } from "@/app/src/ui/modules/accounts-payable/accounts-payable-voucher/form/AccountsPayableVoucherHeaderPage";
import { AccountsPayableVoucherNotFound } from "@/app/src/ui/modules/accounts-payable/accounts-payable-voucher/overview/AccountsPayableVoucherNotFound";
import { AccountsPayableVoucherReportPreview } from "@/app/src/ui/modules/accounts-payable/accounts-payable-voucher/reports/AccountsPayableVoucherReportPreview";
import { TermsMaintenanceQuickAddDialog } from "@/app/src/ui/modules/financial-maintenance/terms-maintenance/TermsMaintenanceQuickAddDialog";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@/app/src/ui/shared/advanced-dropdown/ChartAccountDropdown";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { ModuleFieldRequiredMark } from "@/app/src/ui/shared/field-management/ModuleFieldRequiredMark";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { ModuleReferenceTable, type ModuleReferenceRow } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@/app/src/ui/shared/module/transaction-layout/ModuleTransactionTracker";
import { showApprovalRequiredToast } from "@/app/src/ui/shared/module/transaction-layout/ApprovalRequiredToast";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { TransactionFileAttachmentFields } from "@/app/src/ui/shared/transaction-setup/TransactionFileAttachmentFields";
import { applyAccountsPayableVoucherOcr } from "@/app/src/services/ocr/mappers/AccountsPayableVoucherOcrMapper";
import { useTransactionAuditTrail } from "@/app/src/hooks/shared/audit-logs/useTransactionAuditTrail";
import { WorkspaceAuditLogsHref } from "@/app/src/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { AccountsPayableVoucherHref } from "@/app/src/constants/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { PurchaseOrderHref } from "@/app/src/constants/modules/purchasing/purchase-order/PurchaseOrderConstants";
import { PurchaseRequestHref } from "@/app/src/constants/modules/purchasing/purchase-request/PurchaseRequestConstants";
import { DisbursementVoucherAddLink } from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getDisbursementVoucherViewLink } from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { useDisbursementVoucherStore } from "@/app/src/hooks/modules/cash-disbursement/disbursement-voucher/useDisbursementVoucher";
import { formatTransactionDisplayDate } from "@/app/src/utils/date.util";
import { TransactionDateInput } from "@/app/src/ui/shared/transaction-setup/TransactionFormFields";
import { PurchaseOrderPaymentScheduleModal } from "@/app/src/ui/modules/purchasing/purchase-order/form/PurchaseOrderPaymentScheduleModal";
import type { PurchaseOrderTermScheduleContext } from "@/app/src/data/modules/purchasing/purchase-order/PurchaseOrderData";

const fieldClassName =
  "app-data-entry-field h-11 min-w-0 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const readOnlyFieldClassName = `${fieldClassName} !bg-darknavy/5 text-darknavy/60`;
const textareaClassName =
  "app-data-entry-field min-h-24 min-w-0 w-full resize-y rounded-lg border border-darknavy/10 bg-white px-3 py-3 text-sm font-medium leading-6 text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const errorClassName = "mt-1.5 block text-xs font-semibold text-coralpink";
const AttachedDropdownClassName = "";
const RemarksMaxLength = 500;
const PurchaseTaxCodeQuery = {
  transactionType: AccountsPayableVoucherPurchaseTransactionType,
} as const;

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
} from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherFormData";

export function AccountsPayableVoucherFormPage() {
  const page = useAccountsPayableVoucherFormPage();
  const router = useRouter();
  const audit = useTransactionAuditTrail("Accounts Payable Voucher", page.existingRecord?.id);
  const disbursementVouchers = useDisbursementVoucherStore((state) => state.vouchers);
  const partyStore = usePartyManagementStore();
  const termsMaintenanceStore = useTermsMaintenanceStore();
  const partyOptionsQuery = useAccountsPayableVoucherPartyOptions();
  const payableAccountOptionsQuery = useAccountsPayableVoucherPayableAccountOptions();
  const projectOptionsQuery = useProjectMaintenanceLookup();
  const responsibilityCenterOptionsQuery = useAccountsPayableVoucherResponsibilityCenterOptions();
  const termOptionsQuery = useAccountsPayableVoucherTermOptions();
  const taxCodesQuery = useTaxes(PurchaseTaxCodeQuery);
  const [partyAddTarget, setPartyAddTarget] = useState<"header" | AccountsPayableVoucherPartyAddTarget | null>(null);
  const linkedDisbursementVoucher = disbursementVouchers.find(
    (voucher) =>
      voucher.id === page.workflowDvId ||
      (Boolean(page.existingRecord?.transactionNo) &&
        voucher.referenceModule.toLowerCase().includes("accounts payable voucher") &&
        (referenceMatches(voucher.voucherReferenceNo, page.existingRecord!.transactionNo) ||
          referenceMatches(voucher.invoiceReferenceNo, page.existingRecord!.transactionNo))),
  );
  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === AccountsPayableVoucherModuleCode) return;
    if (step.code === "DV" && !page.workflowPurchaseOrderId) {
      toast.error("Copy from a Purchase Order before proceeding to a Disbursement Voucher.");
      return;
    }

    if (step.code === "DV" && page.values.status !== "Posted") {
      const savedApv = page.isReadonly
        ? page.existingRecord
          ? { id: page.existingRecord.id, transactionNo: page.existingRecord.transactionNo }
          : undefined
        : await page.saveForWorkflow();
      if (!savedApv) return;
      const disbursementVoucherQuery = new URLSearchParams({
        sourceApvId: savedApv.id,
        sourceApvNo: savedApv.transactionNo,
      });
      if (page.workflowPurchaseOrderId) disbursementVoucherQuery.set("sourcePurchaseOrderId", page.workflowPurchaseOrderId);
      if (page.workflowPurchaseOrderNo) disbursementVoucherQuery.set("sourcePurchaseOrderNo", page.workflowPurchaseOrderNo);
      if (page.workflowPurchaseRequestId) disbursementVoucherQuery.set("sourcePurchaseRequestId", page.workflowPurchaseRequestId);
      if (page.workflowPurchaseRequestNo) disbursementVoucherQuery.set("sourcePurchaseRequestNo", page.workflowPurchaseRequestNo);
      const disbursementVoucherHref = `${DisbursementVoucherAddLink}?${disbursementVoucherQuery.toString()}`;
      showApprovalRequiredToast({
        moduleCode: AccountsPayableVoucherModuleCode,
        moduleLabel: "AP Voucher",
        documentNo: savedApv.transactionNo,
        referenceId: savedApv.id,
        returnTo: disbursementVoucherHref,
        navigate: router.push,
      });
      return;
    }

    if (page.isReadonly) {
      if (step.href) {
        const target = new URL(step.href, window.location.origin);
        target.searchParams.set("workflowApvNo", page.values.transactionNo);
        if (page.existingRecord?.id) target.searchParams.set("workflowApvId", page.existingRecord.id);
        if (page.workflowDvId) target.searchParams.set("workflowDvId", page.workflowDvId);
        if (page.workflowDvNo) target.searchParams.set("workflowDvNo", page.workflowDvNo);
        if (page.workflowPurchaseOrderNo) target.searchParams.set("workflowPurchaseOrderNo", page.workflowPurchaseOrderNo);
        if (page.workflowPurchaseRequestNo) target.searchParams.set("workflowPurchaseRequestNo", page.workflowPurchaseRequestNo);
        router.push(`${target.pathname}${target.search}`);
      }
      return;
    }

    if (step.code === "DV") {
      const savedApv = await page.saveForWorkflow();
      if (!savedApv) return;
      const query = new URLSearchParams({ sourceApvId: savedApv.id, sourceApvNo: savedApv.transactionNo });
      if (page.workflowPurchaseOrderId) query.set("sourcePurchaseOrderId", page.workflowPurchaseOrderId);
      if (page.workflowPurchaseOrderNo) query.set("sourcePurchaseOrderNo", page.workflowPurchaseOrderNo);
      if (page.workflowPurchaseRequestId) query.set("sourcePurchaseRequestId", page.workflowPurchaseRequestId);
      if (page.workflowPurchaseRequestNo) query.set("sourcePurchaseRequestNo", page.workflowPurchaseRequestNo);
      router.push(`${DisbursementVoucherAddLink}?${query.toString()}`);
      return;
    }

    if (step.href) {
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
  }
  const [isProjectNameDialogOpen, setIsProjectNameDialogOpen] = useState(false);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isTermsDialogOpen, setIsTermsDialogOpen] = useState(false);
  const [isPaymentScheduleOpen, setIsPaymentScheduleOpen] = useState(false);
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const partyRecords = useMemo(() => partyOptionsQuery.data ?? [], [partyOptionsQuery.data]);
  const projectRecords = useMemo(() => projectOptionsQuery.data ?? [], [projectOptionsQuery.data]);
  const responsibilityCenters = useMemo(
    () => responsibilityCenterOptionsQuery.data ?? [],
    [responsibilityCenterOptionsQuery.data],
  );
  const termRecords = useMemo(() => termOptionsQuery.data ?? [], [termOptionsQuery.data]);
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
    () =>
      createCostCenterOptions(
        responsibilityCenters,
        page.values.responsibilityCenterId ?? "",
        page.values.responsibilityCenter,
      ),
    [page.values.responsibilityCenter, page.values.responsibilityCenterId, responsibilityCenters],
  );
  const referenceRows = useMemo<ModuleReferenceRow[]>(() => {
    const references = new Set<string>();
    page.values.referenceNo
      ?.split(/[;,]/)
      .map((value) => value.trim())
      .filter(Boolean)
      .forEach((value) => references.add(value));
    page.values.expenseLines.forEach((line) => {
      if (line.referenceNo?.trim()) references.add(line.referenceNo.trim());
    });
    const rows = Array.from(references).map((referenceNo) => {
      const normalizedReference = referenceNo.replace(/^PO\s*:/i, "").trim().toLowerCase();
      const purchaseOrder = page.purchaseOrderCopyRecords.find(
        (record) =>
          record.source === "Purchase Order" &&
          [record.sourceNo, record.id.split(":").at(-1) ?? record.id].some((candidate) => candidate.trim().toLowerCase() === normalizedReference),
      );

      return {
        moduleRefNo: referenceNo,
        sourceModule: purchaseOrder?.source ?? "Linked transaction",
        referenceDate: purchaseOrder?.documentDate ? formatTransactionDisplayDate(purchaseOrder.documentDate) : "-",
        onView: purchaseOrder ? () => router.push(`${PurchaseOrderHref}/view/${purchaseOrder.id}`) : undefined,
      };
    });

    if (linkedDisbursementVoucher && !rows.some((row) => row.moduleRefNo === linkedDisbursementVoucher.voucherNo)) {
      rows.push({
        moduleRefNo: linkedDisbursementVoucher.voucherNo,
        sourceModule: "Disbursement Voucher",
        referenceDate: formatTransactionDisplayDate(linkedDisbursementVoucher.voucherDate),
        onView: () => router.push(getDisbursementVoucherViewLink(linkedDisbursementVoucher.id)),
      });
    }

    return rows;
  }, [linkedDisbursementVoucher, page.purchaseOrderCopyRecords, page.values.expenseLines, page.values.referenceNo, router]);

  useEffect(() => {
    if (page.mode !== "add") return;

    const selectedCenter = responsibilityCenters.find(
      (center) => center.id === page.values.responsibilityCenterId &&
        center.status.toUpperCase() === "ACTIVE" &&
        center.financialType === "COST_CENTER",
    );

    if (!selectedCenter) {
      const activeCenter = responsibilityCenters.find(
        (center) => center.status.toUpperCase() === "ACTIVE" && center.financialType === "COST_CENTER",
      );
      if (activeCenter) {
        page.updateHeaderField("responsibilityCenterId", activeCenter.id);
        page.updateHeaderField("responsibilityCenter", activeCenter.name);
      } else {
        page.updateHeaderField("responsibilityCenterId", undefined);
        page.updateHeaderField("responsibilityCenter", "");
      }
    }
  }, [page.mode, page.values.responsibilityCenterId, responsibilityCenters]);

  useEffect(() => {
    if (page.mode !== "add") return;

    if (!page.values.projectName && projectRecords.length > 0) {
      const activeProject = projectRecords.find((p) => p.status !== "Inactive") ?? projectRecords[0];
      if (activeProject) {
        page.updateHeaderField("projectCode", activeProject.projectCode || activeProject.projectName);
        page.updateHeaderField("projectName", activeProject.projectName);
      }
    }
  }, [page.mode, page.values.projectName, projectRecords]);
  if (page.needsRecord && page.isRecordLoading) {
    return (
      <section className="grid min-h-[22rem] place-items-center rounded-md border border-darknavy/10 bg-white p-8 text-center shadow-sm shadow-darknavy/5">
        <p className="text-sm font-semibold text-darknavy/65">Loading accounts payable voucher...</p>
      </section>
    );
  }

  if (page.needsRecord && !page.existingRecord) {
    return <AccountsPayableVoucherNotFound />;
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
        "dueDate",
        calculateAccountsPayableVoucherDueDate(page.values.documentDate, mapLookupTermToMaintenanceTerm(term)),
      );
    }
  }

  function handleCreateParty(record: PartyInformationRecord) {
    const lookupParty = mapPartyRecordToLookupParty(record);

    void partyOptionsQuery.refetch();

    if (partyAddTarget === "header" || partyAddTarget === null) {
      selectParty(lookupParty);
    } else if (partyAddTarget.kind === "expense") {
      page.updateExpenseLine(partyAddTarget.id, "partyCode", lookupParty.partyCodeNo);
      page.updateExpenseLine(partyAddTarget.id, "partyName", lookupParty.name);
      applyExpenseLinePartyTaxDefaults(page, partyAddTarget.id, lookupParty, taxCodes);
    } else {
      page.updateAccountingEntry(partyAddTarget.id, "partyCode", lookupParty.partyCodeNo);
      page.updateAccountingEntry(partyAddTarget.id, "partyName", lookupParty.name);
      applyAccountingEntryPartyTaxDefaults(page, partyAddTarget.id, lookupParty, taxCodes);
    }

    setPartyAddTarget(null);
  }

  function handleCreateProject(project: ProjectMaintenance) {
    page.updateHeaderField("projectCode", project.projectCode);
    page.updateHeaderField("projectName", project.projectName);
    setIsProjectNameDialogOpen(false);
  }

  function handleCreateTerm(term: TermsMaintenance) {
    page.updateHeaderField("termId", term.id);
    page.updateHeaderField("terms", term.name);
    page.updateHeaderField("dueDate", calculateAccountsPayableVoucherDueDate(page.values.supplierInvoiceDate || page.values.documentDate, term));
    setIsTermsDialogOpen(false);
  }

  function applyPartyPurchaseTaxDefaults(
    record: AccountsPayableVoucherLookupParty | null,
    previousPartyCode: string,
    nextPartyCode: string,
  ) {
    if (!record) {
      return;
    }

    const defaults = getPartyPurchaseTaxDefaults(record, taxCodes);
    const shouldApplyInputVat = !record.defaultPurchaseInputVatTaxSourceKey || defaults.inputVatCode;
    const shouldApplyEwt = !record.defaultPurchaseEwtTaxSourceKey || defaults.ewtCode;

    if (!shouldApplyInputVat && !shouldApplyEwt) {
      return;
    }

    page.values.expenseLines
      .filter((line) => shouldApplyPartyDefaultsToLineParty(line.partyCode, previousPartyCode, nextPartyCode))
      .forEach((line) => {
        if (shouldApplyInputVat) {
          page.updateExpenseLine(line.id, "vat", defaults.inputVatCode);
          page.updateExpenseLine(line.id, "vatPercent", defaults.inputVatPercent);
        }

        if (shouldApplyEwt) {
          page.updateExpenseLine(line.id, "ewt", defaults.ewtCode);
          page.updateExpenseLine(line.id, "ewtPercent", defaults.ewtPercent);
        }
      });

    page.values.accountingEntries
      .filter((entry) => shouldApplyPartyDefaultsToLineParty(entry.partyCode, previousPartyCode, nextPartyCode))
      .forEach((entry) => {
        if (shouldApplyInputVat) {
          page.updateAccountingEntry(entry.id, "vatType", defaults.inputVatCode);
        }

        if (shouldApplyEwt) {
          page.updateAccountingEntry(entry.id, "atcCode", defaults.ewtCode);
        }
      });
  }

  function selectTerm(termId: string) {
    const term = termRecords.find((currentTerm) => currentTerm.id === termId);

    page.updateHeaderField("termId", termId);
    page.updateHeaderField("terms", term?.name ?? "");
    page.updateHeaderField(
      "dueDate",
      calculateAccountsPayableVoucherDueDate(page.values.supplierInvoiceDate || page.values.documentDate, mapLookupTermToMaintenanceTerm(term)),
    );
  }

  function updateDocumentDate(documentDate: string) {
    const term = termRecords.find((currentTerm) => currentTerm.id === page.values.termId);

    page.updateHeaderField("documentDate", documentDate);
    page.updateHeaderField("dueDate", calculateAccountsPayableVoucherDueDate(page.values.supplierInvoiceDate || documentDate, mapLookupTermToMaintenanceTerm(term)));
  }

  function updateSupplierInvoiceDate(supplierInvoiceDate: string) {
    const term = termRecords.find((currentTerm) => currentTerm.id === page.values.termId);
    page.updateHeaderField("supplierInvoiceDate", supplierInvoiceDate);
    page.updateHeaderField(
      "dueDate",
      calculateAccountsPayableVoucherDueDate(supplierInvoiceDate || page.values.documentDate, mapLookupTermToMaintenanceTerm(term)),
    );
  }

  function selectProject(projectName: string) {
    const project = projectOptions.find((option) => option.value === projectName);

    page.updateHeaderField("projectName", projectName);
    page.updateHeaderField("projectCode", projectName ? (project?.label ?? page.values.projectCode) : "");
  }

  function selectCostCenter(responsibilityCenterId: string) {
    const center = responsibilityCenters.find((option) => option.id === responsibilityCenterId);

    page.updateHeaderField("responsibilityCenterId", responsibilityCenterId || undefined);
    page.updateHeaderField("responsibilityCenter", center?.name ?? "");
  }

  return (
    <>
      <form onSubmit={page.handleSubmit} className="grid gap-5">
        <AccountsPayableVoucherHeaderPage page={page} onPreview={() => setIsReportPreviewOpen(true)} />

        <ModuleTransactionTracker
          currentStep={AccountsPayableVoucherModuleCode}
          onStepClick={handleTrackerStepClick}
          steps={[
            {
              code: "PR",
              label: "Purchase Request",
              documentNo: page.workflowPurchaseRequestNo,
              href: page.workflowPurchaseRequestId
                ? `${PurchaseRequestHref}/view/${page.workflowPurchaseRequestId}`
                : undefined,
            },
            {
              code: "PO",
              label: "Purchase Order",
              documentNo: page.workflowPurchaseOrderNo,
              href: page.workflowPurchaseOrderId
                ? `${PurchaseOrderHref}/view/${page.workflowPurchaseOrderId}`
                : undefined,
            },
            {
              code: AccountsPayableVoucherModuleCode,
              label: "AP Voucher",
              documentNo: page.values.transactionNo,
              href: page.existingRecord?.id
                ? `${AccountsPayableVoucherHref}/view/${page.existingRecord.id}`
                : undefined,
            },
            {
              code: "DV",
              label: "Disbursement Voucher",
              documentNo: linkedDisbursementVoucher?.voucherNo || page.workflowDvNo || undefined,
              href: linkedDisbursementVoucher
                ? getDisbursementVoucherViewLink(linkedDisbursementVoucher.id)
                : page.isReadonly
                  ? undefined
                  : page.existingRecord?.id
                    ? `${DisbursementVoucherAddLink}?sourceApvId=${encodeURIComponent(page.existingRecord.id)}`
                    : undefined,
            },
          ]}
        />

        <div className="grid gap-4 xl:grid-cols-2">
          <ModuleSection number={1} title="Supplier Information" collapsible>
            <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5">
              <FieldShell
                controlId="accounts-payable-voucher-party"
                label="Party Name"
                error={page.errors.partyName || page.errors.partyCode}
                isRequired
              >
                <div className="min-w-0">
                  <AppAdvancedDropdown
                    id="accounts-payable-voucher-party"
                    className={AttachedDropdownClassName}
                    value={page.values.partyCode}
                    readOnly={page.isReadonly}
                    addAction={
                      !page.isReadonly && partyStore.permissions.canCreate
                        ? {
                            label: "Add Party Name",
                            onClick: () => setPartyAddTarget("header"),
                          }
                        : undefined
                    }
                    options={partyOptions}
                    placeholder="Select Party Name"
                    searchPlaceholder="Search Party Name"
                    emptyMessage={getPartyDropdownEmptyMessage(partyOptionsQuery)}
                    showSelectedDetails
                    onOpen={() => {
                      void partyOptionsQuery.refetch();
                    }}
                    onChange={(value) => {
                      const code = String(value);
                      const party = partyRecords.find((record) => record.partyCodeNo === code);
                      const option = partyOptions.find((currentOption) => currentOption.value === code);

                      selectParty(party ?? null, option?.name ?? "");
                    }}
                  />
                </div>
              </FieldShell>

              <TextField
                label="Address"
                name="address"
                value={page.values.address}
                error={page.errors.address}
                disabled={page.isReadonly}
                onChange={page.handleInputChange}
              />

              <TextField
                label="Contact Person"
                name="contactPerson"
                value={page.values.contactPerson}
                error={page.errors.contactPerson}
                disabled={page.isReadonly}
                onChange={page.handleInputChange}
              />

              <TextField
                label="Contact No"
                name="contactNo"
                value={page.values.contactNo}
                error={page.errors.contactNo}
                disabled={page.isReadonly}
                onChange={page.handleInputChange}
              />

              <TextareaField
                label="Remarks"
                name="remarks"
                value={page.values.remarks}
                error={page.errors.remarks}
                disabled={page.isReadonly}
                maxLength={RemarksMaxLength}
                onChange={page.handleInputChange}
              />
            </div>
          </ModuleSection>

          <ModuleSection number={2} title="Invoice Information" collapsible>
            <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5 md:grid-cols-2">
            <div className="grid min-w-0 content-start gap-2.5">
              <FieldShell
                controlId="accounts-payable-voucher-terms"
                label="Terms of Payment"
                error={page.errors.terms || page.errors.termId}
                isRequired
              >
                <AppAdvancedDropdown
                  id="accounts-payable-voucher-terms"
                  value={
                    page.values.termId ||
                    termOptions.find((opt) => opt.name.trim().toLowerCase() === page.values.terms.trim().toLowerCase())?.value ||
                    ""
                  }
                  readOnly={page.isReadonly}
                  addAction={
                    !page.isReadonly && termsMaintenanceStore.permissions.canCreate
                      ? {
                          label: "Add Terms",
                          onClick: () => setIsTermsDialogOpen(true),
                        }
                      : undefined
                  }
                  options={termOptions}
                  placeholder="Select Terms of Payment"
                  searchPlaceholder="Search Terms of Payment"
                  emptyMessage={getTermDropdownEmptyMessage(termOptionsQuery)}
                  showSelectedDetails
                  onChange={(value) => selectTerm(String(value))}
                />
              </FieldShell>

              <FieldShell controlId="accounts-payable-voucher-dueDate" label="Due Date" error={page.errors.dueDate}>
                <TransactionDateInput
                  id="accounts-payable-voucher-dueDate"
                  label="Due Date"
                  value={page.values.dueDate}
                  readOnly
                  disabled={page.isReadonly}
                  onChange={() => undefined}
                  className={readOnlyFieldClassName}
                />
              </FieldShell>

              <FieldShell controlId="accounts-payable-voucher-payment-schedule" label="Payment Schedule">
                <button
                  id="accounts-payable-voucher-payment-schedule"
                  type="button"
                  onClick={() => setIsPaymentScheduleOpen(true)}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-darknavy/15 bg-white px-3 text-sm font-semibold text-darknavy shadow-sm transition hover:border-skyblue hover:bg-skyblue/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <CalendarClock className="h-4 w-4 text-skyblue" />
                  <span>{page.values.paymentSchedules.length ? `View Schedule (${page.values.paymentSchedules.length})` : "Payment Schedule"}</span>
                </button>
              </FieldShell>

              <FieldShell controlId="accounts-payable-voucher-currency" label="Currency" error={page.errors.currency} isRequired>
                <AppAdvancedDropdown
                  id="accounts-payable-voucher-currency"
                  className="w-full min-w-0"
                  value={page.values.currency}
                  readOnly={page.isReadonly}
                  isClearable={false}
                  options={page.currencyOptions}
                  placeholder="Currency"
                  searchPlaceholder="Search currency"
                  onChange={(value) => page.updateCurrency(String(value))}
                />
              </FieldShell>

              <FieldShell controlId="accounts-payable-voucher-exchange-rate" label="Exchange Rate" error={page.errors.exchangeRate}>
                <input
                  id="accounts-payable-voucher-exchange-rate"
                  className={fieldClassName}
                  disabled={page.isReadonly || page.isExchangeRateLoading}
                  min="0"
                  name="exchangeRate"
                  onChange={page.handleInputChange}
                  step="0.000001"
                  type="number"
                  value={String(page.values.exchangeRate)}
                />
              </FieldShell>

              <FieldShell
                controlId="accounts-payable-voucher-credit-account"
                label="Default Payable Account"
                error={page.errors.creditAccountTitle || page.errors.creditAccountCode}
                isRequired
              >
                <ChartAccountDropdown
                  id="accounts-payable-voucher-credit-account"
                  accounts={defaultPayableAccounts}
                  value={page.values.creditAccountTitle || page.values.creditAccountCode}
                  valueField="id"
                  readOnly={page.isReadonly || payableAccountOptionsQuery.isLoading}
                  isClearable
                  ariaInvalid={Boolean(page.errors.creditAccountTitle || page.errors.creditAccountCode)}
                  emptyMessage="No default payable accounts found."
                  placeholder="Select payable account"
                  searchPlaceholder="Search payable account"
                  showSelectedDetails
                  onChange={() => undefined}
                  onSelectAccount={(account) => {
                    page.updateHeaderField("creditAccountCode", account?.accountNumber ?? "");
                    page.updateHeaderField("creditAccountTitle", account?.accountName ?? "");
                    page.updateHeaderField("creditAccountId", account?.id);
                  }}
                />
              </FieldShell>
            </div>

            <div className="grid min-w-0 content-start gap-2.5">
              <TextField
                label="APV No."
                name="transactionNo"
                value={page.values.transactionNo}
                error={page.errors.transactionNo}
                disabled
                isRequired
                onChange={page.handleInputChange}
              />
              <FieldShell controlId="accounts-payable-voucher-documentDate" label="APV Date" error={page.errors.documentDate} isRequired>
                <TransactionDateInput
                  id="accounts-payable-voucher-documentDate"
                  label="APV Date"
                  value={page.values.documentDate}
                  disabled={page.isReadonly}
                  readOnly={page.isReadonly}
                  onChange={updateDocumentDate}
                  className={fieldClassName}
                />
              </FieldShell>
              <TextField
                label="Supplier Invoice No."
                name="supplierInvoiceNo"
                value={page.values.supplierInvoiceNo}
                error={page.errors.supplierInvoiceNo}
                disabled={page.isReadonly}
                onChange={page.handleInputChange}
              />
              <FieldShell
                controlId="accounts-payable-voucher-supplierInvoiceDate"
                label="Supplier Invoice Date"
                error={page.errors.supplierInvoiceDate}
              >
                <TransactionDateInput
                  id="accounts-payable-voucher-supplierInvoiceDate"
                  label="Supplier Invoice Date"
                  value={page.values.supplierInvoiceDate}
                  disabled={page.isReadonly}
                  readOnly={page.isReadonly}
                  onChange={updateSupplierInvoiceDate}
                  className={fieldClassName}
                />
              </FieldShell>
              <FieldShell controlId="accounts-payable-voucher-projectName" label="Project Name" error={page.errors.projectName}>
                <AppAdvancedDropdown
                  id="accounts-payable-voucher-projectName"
                  className={AttachedDropdownClassName}
                  value={page.values.projectName}
                  readOnly={page.isReadonly}
                  addAction={
                    !page.isReadonly
                      ? {
                          label: "Add Project Name",
                          onClick: () => setIsProjectNameDialogOpen(true),
                        }
                      : undefined
                  }
                  options={projectOptions}
                  placeholder="Select Project Name"
                  searchPlaceholder="Search Project Name"
                  emptyMessage={getProjectDropdownEmptyMessage(projectOptionsQuery)}
                  onChange={(value) => selectProject(String(value))}
                />
              </FieldShell>
              <FieldShell
                controlId="accounts-payable-voucher-cost-center"
                label="Cost Center"
                error={page.errors.responsibilityCenter}
              >
                <AppAdvancedDropdown
                  id="accounts-payable-voucher-cost-center"
                  className={AttachedDropdownClassName}
                  value={page.values.responsibilityCenterId ?? ""}
                  readOnly={page.isReadonly || responsibilityCenterOptionsQuery.isLoading}
                  options={costCenterOptions}
                  placeholder="Select Cost Center"
                  searchPlaceholder="Search Cost Center"
                  emptyMessage="No active cost centers found."
                  onChange={(value) => selectCostCenter(String(value))}
                />
              </FieldShell>
              <TextField
                label="Status"
                name="status"
                value={page.values.status}
                error={page.errors.status}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
              />
            </div>
            </div>
          </ModuleSection>
        </div>

        <ModuleReferenceTable rows={referenceRows} number={3} collapsible />

        <AccountsPayableVoucherDataEntryTables
          canAddPartyName={partyStore.permissions.canCreate}
          onAddPartyName={setPartyAddTarget}
          page={page}
        />

        <ModuleSection number={6} title="Attachments, Approval & Audit" flush collapsible>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
            currentApprover={page.values.status === "For Approval" ? "Pending approver" : "-"}
            approvalLevel="Level 1 - Department Head"
            remarks={page.values.remarks}
            onRemarksChange={(remarks) => page.updateHeaderField("remarks", remarks)}
            approvalHistory={[
              {
                label: "Voucher created",
                detail: "Accounts payable voucher was created.",
                completed: true,
              },
              {
                label: page.values.status === "Draft" ? "Submit for approval" : "Submitted for approval",
                detail: page.values.status === "Draft" ? "Waiting for submission." : "Voucher entered the approval workflow.",
                completed: page.values.status !== "Draft",
                active: page.values.status === "Draft",
              },
              {
                label: page.values.status === "Posted" ? "Approved" : page.values.status === "Disapproved" ? "Disapproved" : page.values.status === "Cancelled" ? "Cancelled" : "Approval routing",
                detail: page.values.status === "For Approval" ? "Level 1 - Department Head is reviewing." : `Current transaction status: ${page.values.status}.`,
                completed: page.values.status === "Posted",
                rejected: page.values.status === "Disapproved",
                active: page.values.status === "For Approval",
              },
            ]}
            auditTrail={audit.timeline}
            auditTrailTotalCount={audit.total}
            auditTrailHref={auditTrailHref}
            attachments={
              <TransactionFileAttachmentFields
                attachments={page.values.attachments ?? []}
                compact
                inputId="accounts-payable-voucher-file-attachments"
                inputName="accountsPayableVoucherAttachments"
                isReadonly={page.isReadonly}
                uploadTitle="Attach Accounts Payable Voucher Files"
                enableOcr={true}
                moduleCode={AccountsPayableVoucherModuleCode}
                onAttachmentsChange={(attachments) => page.updateHeaderField("attachments", attachments)}
                onOcrApply={(attachments) => {
                  page.applyOcrValues((current) =>
                    applyAccountsPayableVoucherOcr(current, attachments, partyRecords),
                  );
                }}
              />
            }
          />
        </ModuleSection>
      </form>

      <PurchaseOrderPaymentScheduleModal
        availableTerms={scheduleTerms}
        currencyCode={page.values.currency}
        isOpen={isPaymentScheduleOpen}
        isReadonly={page.isReadonly}
        poDate={page.values.supplierInvoiceDate || page.values.documentDate}
        schedules={page.values.paymentSchedules ?? []}
        termId={page.values.termId}
        termsOfPayment={page.values.terms}
        totalAmount={page.expenseTotals.totalAmountDue}
        totalAmountLabel="Net Payable"
        onClose={() => setIsPaymentScheduleOpen(false)}
        onSave={(paymentSchedules) => page.updateHeaderField("paymentSchedules", paymentSchedules)}
      />

      <AppDialog
        isOpen={page.isSaveDialogOpen}
        isPending={page.isMutating}
        title="Save accounts payable voucher?"
        description="Are you sure you want to save?"
        confirmLabel="Save"
        iconTone="save"
        tone="default"
        onCancel={page.handleCancelSaveVoucher}
        onConfirm={page.handleConfirmSaveVoucher}
      />

      <AppDialog
        isOpen={page.isCancelDialogOpen}
        isPending={page.isMutating}
        title="Cancel accounts payable voucher?"
        description={`This will change ${page.existingRecord?.transactionNo ?? "the selected accounts payable voucher"} status to Cancelled.`}
        confirmLabel="Cancel Accounts Payable Voucher"
        tone="danger"
        onCancel={() => page.setIsCancelDialogOpen(false)}
        onConfirm={page.handleConfirmCancelVoucher}
      />

      <AccountsPayableVoucherReportPreview
        isOpen={isReportPreviewOpen}
        values={page.values}
        onClose={() => setIsReportPreviewOpen(false)}
      />

      <PartyManagementDrawer
        isOpen={!page.isReadonly && partyAddTarget !== null}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        title="Add Party Name"
        onAddRecord={partyStore.addRecord}
        onClose={() => setPartyAddTarget(null)}
        onCreateParty={handleCreateParty}
      />

      <TermsMaintenanceQuickAddDialog
        isOpen={!page.isReadonly && isTermsDialogOpen}
        onClose={() => setIsTermsDialogOpen(false)}
        onSaved={handleCreateTerm}
      />

      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectNameDialogOpen}
        mode="add"
        onClose={() => setIsProjectNameDialogOpen(false)}
        onSaved={handleCreateProject}
      />
    </>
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

type FieldProps = {
  disabled: boolean;
  error?: string;
  isRequired?: boolean;
  label: string;
  name: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  value: string;
  type?: string;
  min?: string;
  maxLength?: number;
  readOnly?: boolean;
  step?: string;
};

function TextField({
  disabled,
  error,
  label,
  name,
  onChange,
  value,
  type = "text",
  min,
  isRequired = false,
  readOnly = false,
  step,
}: FieldProps) {
  const controlId = `accounts-payable-voucher-${name}`;

  return (
    <FieldShell controlId={controlId} error={error} isRequired={isRequired} label={label}>
      <input
        id={controlId}
        className={readOnly ? readOnlyFieldClassName : fieldClassName}
        disabled={disabled}
        min={min}
        name={name}
        onChange={onChange}
        readOnly={readOnly}
        step={step}
        type={type}
        value={value}
      />
    </FieldShell>
  );
}

function TextareaField({
  disabled,
  error,
  label,
  maxLength,
  name,
  onChange,
  value,
}: Omit<FieldProps, "onChange"> & {
  onChange: ChangeEventHandler<HTMLTextAreaElement>;
}) {
  const controlId = `accounts-payable-voucher-${name}`;

  return (
    <FieldShell controlId={controlId} error={error} label={label}>
      <AppLimitedTextarea
        id={controlId}
        className={textareaClassName}
        disabled={disabled}
        maxLength={maxLength}
        name={name}
        onChange={onChange}
        value={value}
      />
    </FieldShell>
  );
}

function FieldShell({
  children,
  controlId,
  error,
  isRequired = false,
  label,
}: {
  children: ReactNode;
  controlId?: string;
  error?: string;
  isRequired?: boolean;
  label: string;
}) {
  const isVisible = useModuleFieldVisibility([label]);
  const labelContent = (
    <>
      {label}
      <ModuleFieldRequiredMark fallbackRequired={isRequired} label={label} />
    </>
  );

  if (!isVisible) {
    return null;
  }

  return (
    <div className="grid min-w-0 gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      {controlId ? (
        <label htmlFor={controlId} className="pt-2 text-sm font-semibold text-darknavy">
          {labelContent}
        </label>
      ) : (
        <span className="pt-2 text-sm font-semibold text-darknavy">{labelContent}</span>
      )}
      <div className="min-w-0">
        {children}
        {error ? <span className={errorClassName}>{error}</span> : null}
      </div>
    </div>
  );
}
