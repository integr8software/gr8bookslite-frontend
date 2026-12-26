import type { ColumnDef } from "@tanstack/react-table";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  AllApproversFilter,
  AllModulesFilter,
  AllRulesFilter,
  ApprovedStatus,
  DisapprovedStatus,
  DoneStatus,
  ReturnedForRevisionStatus,
} from "@gr8books/frontend/products/books/constants/approval-management/ApprovalTransactionConstants";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  ApprovalTransactionApiRecord,
  ApprovalTransactionApprover,
  ApprovalTransactionFilters,
  ApprovalTransactionRow,
} from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";

export function canSetCashAdvanceApprovalAmount(transaction?: ApprovalTransactionApiRecord) {
  return Boolean(transaction?.moduleScope === "CA" && transaction.canUpdateStatus);
}

const ApprovalTransactionSourceRoutes: Record<string, string> = {
  APV: MODULE_ROUTE_MAP.APV,
  B: MODULE_ROUTE_MAP.B,
  CV: MODULE_ROUTE_MAP.CV,
  DV: MODULE_ROUTE_MAP.DV,
  JV: MODULE_ROUTE_MAP.JV,
  OR: MODULE_ROUTE_MAP.OR,
  CR: MODULE_ROUTE_MAP.CR,
  BD: MODULE_ROUTE_MAP.BD,
  PDCW: MODULE_ROUTE_MAP.PDCW,
  AR: MODULE_ROUTE_MAP.AR,
  PVR: MODULE_ROUTE_MAP.PVR,
  DR: MODULE_ROUTE_MAP.DR,
  PCV: MODULE_ROUTE_MAP.PCV,
  PCR: MODULE_ROUTE_MAP.PCR,
  RF: MODULE_ROUTE_MAP.RF,
  RFR: MODULE_ROUTE_MAP.RFR,
  PRCS: MODULE_ROUTE_MAP.PRCS,
  PR: MODULE_ROUTE_MAP.PR,
  PO: MODULE_ROUTE_MAP.PO,
  SQ: MODULE_ROUTE_MAP.SQ,
  SO: MODULE_ROUTE_MAP.SO,
  SI: MODULE_ROUTE_MAP.SI,
  ATS: MODULE_ROUTE_MAP.ATS,
  CA: MODULE_ROUTE_MAP.CA,
};

export const ApprovalTransactionColumns: ColumnDef<ApprovalTransactionRow>[] = [
  { accessorKey: "referenceNo", header: "Reference", meta: { className: "min-w-[12rem]" } },
  { accessorKey: "moduleName", header: "Module", meta: { className: "min-w-[13rem]" } },
  { accessorKey: "amount", header: "Amount", meta: { className: "min-w-[10rem]" } },
  { accessorKey: "remarks", header: "Remarks", meta: { className: "min-w-[16rem]" } },
  { accessorKey: "ruleName", header: "Rule", meta: { className: "min-w-[12rem]" } },
  { accessorKey: "currentApproverName", header: "Current Approver", meta: { className: "min-w-[13rem]" } },
  { accessorKey: "approvalPath", header: "Approval Path", meta: { className: "min-w-[18rem]" } },
  { accessorKey: "statusLabel", header: "Status", meta: { className: "min-w-[11rem]" } },
  { id: "actions", header: "Actions", meta: { className: "min-w-[6rem] text-center" } },
];

export function mapApprovalTransactionRow(transaction: ApprovalTransactionApiRecord): ApprovalTransactionRow {
  const sortedApprovers = transaction.approvers.slice().sort((first, second) => first.sequence - second.sequence);
  const currentApprover = getCurrentApprover(transaction, sortedApprovers);
  const isResolved = [ApprovedStatus, DisapprovedStatus, ReturnedForRevisionStatus].includes(transaction.status);
  const isDone = isResolved || !currentApprover;

  return {
    amount: formatBackendTransactionAmount(transaction.amount),
    approvalPath: sortedApprovers.map((approver) => approver.name).join(" -> "),
    canAct: transaction.canUpdateStatus && !isDone,
    currentApproverName: currentApprover?.name ?? "Completed",
    id: transaction.id,
    moduleName: transaction.moduleName || transaction.moduleScope,
    moduleScope: transaction.moduleScope,
    referenceId: transaction.referenceId ? String(transaction.referenceId) : undefined,
    referenceNo: transaction.referenceNo,
    remarks: transaction.remarks?.trim() || "-",
    requestedAt: formatTransactionDate(transaction.requestedAt),
    ruleId: transaction.ruleId,
    ruleName: transaction.ruleName || "Approval rule",
    statusLabel: isResolved
      ? transaction.status
      : isDone
        ? DoneStatus
      : `Waiting for ${currentApprover?.name ?? transaction.blockerName ?? "approver"}`,
    transaction,
  };
}

export function createModuleOptions(
  rows: ApprovalTransactionRow[],
  modules: Array<{ code: string; name: string }>,
): AppAdvancedDropdownOption[] {
  const names = new Map(modules.map((module) => [module.code, module.name]));
  rows.forEach((row) => names.set(row.moduleScope, row.moduleName));

  return [
    { name: "All modules", value: AllModulesFilter },
    ...Array.from(names.entries())
      .sort((first, second) => first[1].localeCompare(second[1]))
      .map(([value, name]) => ({ name, value })),
  ];
}

export function createRuleOptions(rows: ApprovalTransactionRow[], moduleCode: string): AppAdvancedDropdownOption[] {
  const names = new Map<string, string>();
  rows.forEach((row) => {
    if (moduleCode === AllModulesFilter || row.moduleScope === moduleCode) {
      names.set(row.ruleId, row.ruleName);
    }
  });

  return [
    { name: "All rules", value: AllRulesFilter },
    ...Array.from(names.entries())
      .sort((first, second) => first[1].localeCompare(second[1]))
      .map(([value, name]) => ({ name, value })),
  ];
}

export function createApproverOptions(rows: ApprovalTransactionRow[], moduleCode: string, ruleId: string): AppAdvancedDropdownOption[] {
  const names = new Map<string, string>();
  rows.forEach((row) => {
    if (moduleCode !== AllModulesFilter && row.moduleScope !== moduleCode) return;
    if (ruleId !== AllRulesFilter && row.ruleId !== ruleId) return;
    row.transaction.approvers.forEach((approver) => names.set(String(approver.userId), approver.name));
  });

  return [
    { name: "All approvers", value: AllApproversFilter },
    ...Array.from(names.entries())
      .sort((first, second) => first[1].localeCompare(second[1]))
      .map(([value, name]) => ({ name, value })),
  ];
}

export function matchesTransactionFilters(row: ApprovalTransactionRow, filters: ApprovalTransactionFilters) {
  if (filters.moduleCode !== AllModulesFilter && row.moduleScope !== filters.moduleCode) return false;
  if (filters.ruleId !== AllRulesFilter && row.ruleId !== filters.ruleId) return false;
  if (
    filters.approverId !== AllApproversFilter &&
    !row.transaction.approvers.some((approver) => String(approver.userId) === filters.approverId)
  )
    return false;

  const query = filters.query.trim().toLowerCase();
  if (!query) return true;

  return [
    row.referenceNo,
    row.amount,
    row.transaction.amount,
    row.moduleName,
    row.moduleScope,
    row.remarks,
    row.ruleName,
    row.currentApproverName,
    row.approvalPath,
    row.statusLabel,
  ].some((value) => value.toLowerCase().includes(query));
}

export function getApprovalTransactionSourceHref(record: Pick<ApprovalTransactionRow, "moduleScope" | "referenceId">) {
	if (record.moduleScope === "SI") return null;

  const baseHref = ApprovalTransactionSourceRoutes[record.moduleScope];

  return baseHref && record.referenceId ? `${baseHref}/view/${record.referenceId}` : null;
}

export function formatApproverStatus(approver: ApprovalTransactionApprover) {
  if (approver.status === ApprovedStatus && approver.approvedAt) {
    return `Approved ${formatTransactionDate(approver.approvedAt)}`;
  }
  if (approver.status === DisapprovedStatus && approver.approvedAt) {
    return `Disapproved ${formatTransactionDate(approver.approvedAt)}`;
  }
  return approver.status;
}

function getCurrentApprover(transaction: ApprovalTransactionApiRecord, approvers: ApprovalTransactionApprover[]) {
  return (
    approvers.find((approver) => approver.userId === transaction.currentApproverId) ??
    approvers.find((approver) => approver.status !== ApprovedStatus) ??
    null
  );
}

function formatBackendTransactionAmount(value: string) {
  return new Intl.NumberFormat("en-PH", {
    currency: "PHP",
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
    style: "currency",
  }).format(Number(value));
}

function formatTransactionDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
