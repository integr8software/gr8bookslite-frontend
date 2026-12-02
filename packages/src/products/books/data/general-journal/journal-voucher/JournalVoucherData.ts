import type {
  JournalVoucherFormValues,
  JournalVoucherAuditEvent,
  JournalVoucherPaymentSourceUsage,
  JournalVoucherLine,
  JournalVoucherLookupTax,
  JournalVoucherLookupAccount,
  JournalVoucherLookupParty,
  JournalVoucherLookupResponsibilityCenter,
  JournalVoucherMaintenanceType,
  JournalVoucherRecord,
  JournalVoucherSourceDetail,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import { calculateAtcTreatmentAmounts } from "@gr8books/frontend/shared/data/tax/TaxData";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import type { ApprovalTransactionHistoryEvent } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import type { ModuleApprovalTimelineItem } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType, JournalVoucherEwtTaxType, JournalVoucherCwtTaxType } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";

export function createJournalVoucherPaymentReferenceRows(
  details: JournalVoucherSourceDetail[],
  payment?: { kind: "CV" | "DV"; no: string } | null,
): ModuleReferenceRow[] {
  const rows = new Map<string, ModuleReferenceRow>();
  for (const detail of details) {
    if (detail.source !== "CV" && detail.source !== "DV") continue;
    const referenceNo = /TMP-/i.test(detail.voucherNo)
      ? payment?.kind === detail.source ? payment.no : ""
      : detail.voucherNo;
    if (!referenceNo.trim() || /TMP-/i.test(referenceNo)) continue;
    rows.set(`${detail.source}:${referenceNo}`, {
      moduleRefNo: referenceNo,
      sourceModule: detail.source === "CV" ? "Cash Voucher" : "Disbursement Voucher",
    });
  }
  return [...rows.values()];
}

export function getJournalVoucherPartyTaxTypes(source: string, party?: Pick<JournalVoucherLookupParty, "partyTypes">): { vat: string[]; atc: string[] } {
  const types = party?.partyTypes.map((type) => type.trim().toUpperCase()) ?? [];
  const vendor = types.includes("VENDOR");
  const customer = types.includes("CUSTOMER");
  if (vendor && (!customer || source === "DISBURSEMENT")) return { vat: [JournalVoucherInputVatTaxType], atc: [JournalVoucherEwtTaxType, "FWT"] };
  if (customer && (!vendor || source === "SERVICE" || source === "COLLECTION")) return { vat: [JournalVoucherOutputVatTaxType], atc: [JournalVoucherCwtTaxType] };
  return { vat: [], atc: [] };
}

export function isJournalVoucherPaymentSourceAvailable(
  source: "CV" | "DV",
  voucher: { id: string; voucherNo: string; amount?: number | string; sourceModule?: string | null },
  usages: JournalVoucherPaymentSourceUsage[],
  currentVoucherId?: string,
) {
  if (voucher.sourceModule !== "EMPLOYEE_ADVANCE") return true;
  return getJournalVoucherPaymentSourceBalance(source, voucher, usages, currentVoucherId) > 0;
}

export function getJournalVoucherPaymentSourceBalance(
  source: "CV" | "DV",
  voucher: { id: string; voucherNo: string; amount?: number | string },
  usages: JournalVoucherPaymentSourceUsage[],
  currentVoucherId?: string,
) {
  const matching = usages.filter((usage) => usage.id !== currentVoucherId && (
    (source === "CV" ? usage.cvId : usage.dvId) === voucher.id ||
    usage.sources.some((reference) => reference.source === source && reference.voucherNo.trim().toLowerCase() === voucher.voucherNo.trim().toLowerCase())
  ));
  if (matching.some((usage) => usage.status !== "POSTED")) return 0;
  const sourceAvailability = matching.find((usage) => usage.id === `source:${source}:${voucher.id}`);
  return Math.max(0, Math.min(Number(voucher.amount ?? 0), sourceAvailability?.availableAmount ?? 0));
}

export function buildJournalVoucherAuditTimeline({ events, isLoading, isError, hasRecord }: {
  events: JournalVoucherAuditEvent[];
  isLoading: boolean;
  isError: boolean;
  hasRecord: boolean;
}): ModuleApprovalTimelineItem[] {
  if (!hasRecord) return [{ label: "Not saved", detail: "Audit events will appear after this voucher is saved." }];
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

export function buildJournalVoucherApprovalTimeline({ record, transaction, events = [], isLoading, isError }: {
  record?: JournalVoucherRecord;
  transaction?: ApprovalTransactionApiRecord;
  events?: ApprovalTransactionHistoryEvent[];
  isLoading: boolean;
  isError: boolean;
}): ModuleApprovalTimelineItem[] {
  if (!record) return [];
  if (isLoading) return [{ label: "Loading approval history", detail: "Checking the latest approval progress…", active: true }];
  if (isError) return [{ label: "Approval history unavailable", detail: "Could not load approval activity. Try refreshing.", rejected: true }];

  const timeline: ModuleApprovalTimelineItem[] = [{
    label: "Voucher created", detail: record.createdBy || "Journal voucher was created.", timestamp: record.createdAt, completed: true,
  }];
  const submittedAt = record.submittedAt || transaction?.requestedAt;
  if (submittedAt) timeline.push({ label: "Submitted for approval", detail: record.submittedBy ?? undefined, timestamp: submittedAt, completed: true });
  for (const event of events) {
    const rejected = /disapprov|reject/i.test(event.action);
    timeline.push({
      label: event.label,
      detail: `${event.actor}${event.remarks ? ` · ${event.remarks}` : ""}`,
      timestamp: event.createdAt,
      rejected,
      completed: !rejected,
    });
  }
  // Keep the pending routing visible after an earlier approver has acted.
  for (const approver of [...(transaction?.approvers ?? [])].sort((first, second) => first.sequence - second.sequence)) {
    const approved = approver.status.toLowerCase() === "approved";
    const rejected = /disapprov|reject/i.test(approver.status);
    if (events.length && (approved || rejected)) continue;
    timeline.push({
      label: `Approval ${approver.sequence} · ${approver.name}`,
      detail: approver.remarks || approver.status,
      timestamp: approver.approvedAt,
      active: record.status === "For Approval" && approver.userId === transaction?.currentApproverId,
      completed: approved,
      rejected,
    });
  }
  if (record.status === "Posted") timeline.push({ label: "Posted", detail: record.postedBy || "Voucher is posted.", timestamp: record.postedAt, completed: true });
  else if (record.status === "Cancelled") timeline.push({ label: "Cancelled", detail: record.cancelledBy ?? undefined, timestamp: record.cancelledAt });
  else if (record.status === "Disapproved" && !events.some((event) => /disapprov|reject/i.test(event.action))) {
    timeline.push({ label: "Disapproved", detail: record.disapprovedBy ?? undefined, timestamp: record.disapprovedAt, rejected: true });
  } else if (record.status === "Draft") timeline.push({ label: "Submit for approval", detail: "Waiting for the voucher to be submitted.", active: true });
  else if (record.status === "For Approval" && !transaction?.approvers.length) {
    timeline.push({ label: "Approval routing", detail: "Waiting for an approver to be assigned.", active: true });
  }
  return timeline;
}

export function resolveJournalVoucherTaxCode(taxCodes: JournalVoucherLookupTax[], value: string | undefined, taxTypes: string[]) {
  const key = value?.trim();
  if (!key) return undefined;
  const eligible = taxCodes.filter(tax => taxTypes.includes(tax.taxType.trim().toUpperCase()));
  const identity = eligible.find(tax => [tax.sourceKey, tax.id].some(alias => alias?.trim() === key));
  if (identity) return identity;
  const normalize = (alias: string | null | undefined) => {
    const text = alias?.trim().replace(/\s+/g, " ").toUpperCase() ?? "";
    return /^[A-Z]{1,3}\s*\d+(?:\.\d+)?$/.test(text) ? text.replace(/\s/g, "") : text;
  };
  const matches = eligible.filter(tax => [tax.sourceKey, tax.taxCode, tax.officialAtcCode, tax.atc, tax.taxAlias, tax.taxDescription].some(alias => normalize(alias) === normalize(key)));
  return matches.length === 1 ? matches[0] : undefined;
}

export const JournalVoucherNoWithholding = { atcTreatment: "None", atc: "", atcPercent: 0, atcAmount: 0 } as const;

export function normalizeJournalVoucherPartyTaxes(
  detail: JournalVoucherSourceDetail,
  taxCodes: JournalVoucherLookupTax[],
  party?: Pick<JournalVoucherLookupParty, "partyTypes" | "defaultPurchaseInputVatTaxSourceKey" | "defaultPurchaseEwtTaxSourceKey" | "defaultPurchaseFwtTaxSourceKey" | "defaultSalesOutputVatTaxSourceKey" | "defaultSalesCwtTaxSourceKey" | "defaultTaxTreatment">,
  applyDefaults = false,
  allowWithholding = true,
) {
  const allowed = getJournalVoucherPartyTaxTypes(detail.maintenanceTypeSource, party);
  const purchase = allowed.vat.includes(JournalVoucherInputVatTaxType);
  const vatValue = applyDefaults ? purchase ? party?.defaultPurchaseInputVatTaxSourceKey : party?.defaultSalesOutputVatTaxSourceKey : detail.vatType;
  const findSelected = (value: string | undefined, types: string[]) => resolveJournalVoucherTaxCode(
    taxCodes.filter(tax => tax.status?.trim().toUpperCase() !== "INACTIVE"), value, types,
  );
  const vat = findSelected(vatValue, allowed.vat);
  const vatFields = {
    vatType: vat ? vat.sourceKey || vat.id || vat.taxCode : "",
    vatPercent: Number(vat?.taxRate ?? 0),
  };
  if (!allowWithholding) return { ...vatFields, ...JournalVoucherNoWithholding };

  const atcValue = applyDefaults ? purchase ? party?.defaultPurchaseEwtTaxSourceKey || party?.defaultPurchaseFwtTaxSourceKey : party?.defaultSalesCwtTaxSourceKey : detail.atc;
  const atc = findSelected(atcValue, allowed.atc);
  const defaultTreatment = (purchase ? party?.defaultTaxTreatment : undefined) ?? "Inclusive";

  return {
    ...vatFields,
    atc: atc ? atc.sourceKey || atc.id || atc.taxCode : "",
    atcPercent: Number(atc?.taxRate ?? 0),
    ...(applyDefaults ? { atcTreatment: detail.partyName?.trim() ? defaultTreatment : "None" } : {}),
  };
}

export function resolveJournalVoucherCopiedDisbursementType(
  entry: { id?: string; name?: string; accountCode?: string; accountTitle?: string },
  maintenanceTypes: JournalVoucherMaintenanceType[],
) {
  const name = entry.name?.trim().toLowerCase();
  const accountCode = entry.accountCode?.trim();
  const accountTitle = entry.accountTitle?.trim().toLowerCase();
  const accountMatches = accountCode
    ? maintenanceTypes.filter((type) => type.source === "DISBURSEMENT" && type.accountCode === accountCode &&
      (!accountTitle || type.accountTitle.trim().toLowerCase() === accountTitle))
    : [];
  const nameMatches = name ? maintenanceTypes.filter((type) => type.name.trim().toLowerCase() === name) : [];
  return maintenanceTypes.find((type) => type.source === "DISBURSEMENT" && entry.id && type.id === entry.id)
    ?? (accountMatches.length === 1 ? accountMatches[0] : undefined)
    ?? (nameMatches.length === 1 ? nameMatches[0] : undefined);
}

export function getJournalVoucherCopiedResponsibilityCenter(
  entry: { responsibilityCenter?: string | null; responsibilityCenterId?: string | null },
  projectValues: Array<string | null | undefined>,
  centers: JournalVoucherLookupResponsibilityCenter[],
) {
  const value = entry.responsibilityCenter?.trim() ?? "";
  const normalizedValue = value.toLowerCase();
  const center = centers.find((candidate) => entry.responsibilityCenterId
    ? candidate.id === entry.responsibilityCenterId
    : value && [candidate.code, candidate.name].some((identity) => identity.trim().toLowerCase() === normalizedValue));
  if (center) return center.name;
  if (entry.responsibilityCenterId) return value;
  return projectValues.some((project) => project?.trim().toLowerCase() === normalizedValue) ? "" : value;
}

export const JournalVoucherGeneratedInputVatLineIdPrefix = "jv-line-generated-input-vat-";
export const JournalVoucherGeneratedOutputVatLineIdPrefix = "jv-line-generated-output-vat-";
export const JournalVoucherGeneratedEwtLineIdPrefix = "jv-line-generated-ewt-";
export const JournalVoucherGeneratedCwtLineIdPrefix = "jv-line-generated-cwt-";
export const JournalVoucherGeneratedTaxLineIdPrefixes = [
  JournalVoucherGeneratedInputVatLineIdPrefix,
  JournalVoucherGeneratedOutputVatLineIdPrefix,
  JournalVoucherGeneratedEwtLineIdPrefix,
  JournalVoucherGeneratedCwtLineIdPrefix,
] as const;

export function createJournalVoucherInitialFormValues(): JournalVoucherFormValues {
  return {
    transactionNo: "",
    attachments: [],
    documentDate: todayDateValue(),
    remarks: "",
    projectCode: "",
    projectName: "",
    currencyType: "PHP",
    currencyRate: 1,
    status: "For Approval",
    lines: [createJournalVoucherLine(1)],
    sourceDetails: [createJournalVoucherDetail()],
  };
}

export function createJournalVoucherDetail(overrides: Partial<JournalVoucherSourceDetail> = {}): JournalVoucherSourceDetail {
  return {
    id: `jv-detail-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    source: "JV",
    voucherNo: "",
    maintenanceTypeId: "",
    maintenanceTypeSource: "",
    maintenanceTypeName: "",
    accountCode: "",
    accountTitle: "",
    particulars: "",
    partyName: "",
    grossAmount: 0,
    netOfVat: 0,
    vatAmount: 0,
    atcTreatment: "Inclusive",
    atcAmount: 0,
    netPayableAmount: 0,
    debit: 0,
    credit: 0,
    ...overrides,
  };
}

/** The amount the user entered: the net payable under Gross Up, otherwise the gross amount. */
export function getJournalVoucherEnteredAmount(detail: Pick<JournalVoucherSourceDetail, "atcTreatment" | "grossAmount" | "netPayableAmount">) {
  return Number((detail.atcTreatment === "Gross Up" ? detail.netPayableAmount ?? detail.grossAmount : detail.grossAmount) ?? 0);
}

export function calculateJournalVoucherDetailAmounts(detail: JournalVoucherSourceDetail, enteredAmountValue = Number(detail.grossAmount ?? 0)) {
  const enteredAmount = Math.round(enteredAmountValue * 100) / 100;
  const vatPercent = Number(detail.vatPercent ?? 0);
  const atcPercent = Number(detail.atcPercent ?? 0);
  const treatment: AtcTreatment = detail.atcTreatment === "Inclusive" || detail.atcTreatment === "Gross Up"
    ? detail.atcTreatment : "None";
  const { grossAmount, atcAmount, payableAmount } = calculateAtcTreatmentAmounts(
    enteredAmount, atcPercent, vatPercent === 12 ? vatPercent : 0, treatment,
  );
  const vatAmount = Math.round((vatPercent === 12
    ? (grossAmount / 1.12) * 0.12
    : grossAmount * vatPercent / 100) * 100) / 100;

  return {
    grossAmount,
    vatAmount,
    netOfVat: Math.round((grossAmount - vatAmount) * 100) / 100,
    atcAmount,
    netPayableAmount: payableAmount,
  };
}

export function removeJournalVoucherDetailWithholding(detail: JournalVoucherSourceDetail): JournalVoucherSourceDetail {
  const next = { ...detail, ...JournalVoucherNoWithholding };
  // Copied rows carry the source release amount. Recalculate only expenses with old withholding.
  if (detail.source !== "JV" || (!detail.atcAmount && detail.atcTreatment !== "Gross Up")) return next;

  const enteredAmount = Number((detail.atcTreatment === "Gross Up" ? detail.netPayableAmount : detail.grossAmount) ?? detail.grossAmount ?? 0);
  return { ...next, ...calculateJournalVoucherDetailAmounts(next, enteredAmount) };
}

export function createJournalVoucherLine(lineNumber: number, overrides: Partial<JournalVoucherLine> = {}): JournalVoucherLine {
  return {
    id: `jv-line-${Date.now()}-${lineNumber}-${Math.random().toString(36).slice(2, 7)}`,
    lineNumber,
    accountCode: "",
    accountTitle: "",
    particulars: "",
    partyCode: "",
    partyName: "",
    responsibilityCenter: "",
    refNo: "",
    vatType: "",
    atcCode: "",
    debit: 0,
    credit: 0,
    ...overrides,
  };
}

export function isJournalVoucherGeneratedTaxLine(lineOrId: Pick<JournalVoucherLine, "id"> | string) {
  const id = typeof lineOrId === "string" ? lineOrId : lineOrId.id;

  return JournalVoucherGeneratedTaxLineIdPrefixes.some((prefix) => id.startsWith(prefix));
}

export function createJournalVoucherFormValues(record?: JournalVoucherRecord): JournalVoucherFormValues {
  if (!record) {
    return createJournalVoucherInitialFormValues();
  }

  const remarks = record.remarks.trim();

  return {
    pcfRfCountSheetId: record.pcfRfCountSheetId,
    transactionNo: record.transactionNo,
    attachments: record.attachments ?? [],
    documentDate: record.documentDate,
    remarks,
    projectCode: record.projectCode ?? "",
    projectName: record.projectName ?? "",
    currencyType: record.currencyType,
    currencyRate: record.currencyRate,
    status: record.status,
    sourceDetails: record.sourceDetails?.length
      ? record.sourceDetails.map((detail) => ({ ...detail, particulars: getParticularsWithRemarksFallback(detail.particulars, remarks) }))
      : [createJournalVoucherDetail({ particulars: remarks })],
    lines: record.lines.map((line) => ({
      ...line,
      particulars: getParticularsWithRemarksFallback(line.particulars, remarks),
    })),
  };
}

export function syncJournalVoucherInheritedParticulars(values: JournalVoucherFormValues, previousRemarks: string, nextRemarks: string) {
  return {
    ...values,
    lines: values.lines.map((line) =>
      shouldParticularsFollowRemarks(line.particulars, previousRemarks) ? { ...line, particulars: nextRemarks } : line,
    ),
    sourceDetails: values.sourceDetails.map((detail) =>
      shouldParticularsFollowRemarks(detail.particulars, previousRemarks) ? { ...detail, particulars: nextRemarks } : detail,
    ),
  };
}

function shouldParticularsFollowRemarks(value: string, previousRemarks: string) {
  const particulars = value.trim();
  const inheritedParticulars = previousRemarks.trim();

  return particulars === "" || (inheritedParticulars !== "" && particulars === inheritedParticulars);
}

export function createJournalVoucherFromForm(values: JournalVoucherFormValues): JournalVoucherRecord {
  const now = new Date().toISOString();
  const normalizedValues = normalizeJournalVoucherFormValues(values);

  return {
    id: `jv-${Date.now()}`,
    ...normalizedValues,
    createdAt: now,
    updatedAt: now,
  };
}

export function updateJournalVoucherFromForm(record: JournalVoucherRecord, values: JournalVoucherFormValues): JournalVoucherRecord {
  const normalizedValues = normalizeJournalVoucherFormValues(values);

  return {
    ...record,
    ...normalizedValues,
    updatedAt: new Date().toISOString(),
  };
}

export function renumberJournalVoucherLines(lines: JournalVoucherLine[]) {
  return lines.map((line, index) => ({
    ...line,
    lineNumber: index + 1,
  }));
}

export function getJournalVoucherTotals(
  lines: JournalVoucherLine[],
  persistedTotals?: Pick<JournalVoucherRecord, "totalDebit" | "totalCredit">,
) {
  const totalDebit =
    Math.round((lines.length > 0 ? lines.reduce((sum, line) => sum + Number(line.debit || 0), 0) : Number(persistedTotals?.totalDebit ?? 0)) * 100) / 100;
  const totalCredit =
    Math.round((lines.length > 0 ? lines.reduce((sum, line) => sum + Number(line.credit || 0), 0) : Number(persistedTotals?.totalCredit ?? 0)) * 100) / 100;
  const variance = Math.round((totalDebit - totalCredit) * 100) / 100;

  return {
    totalCredit,
    totalDebit,
    variance,
    isBalanced: lines.length > 0 && totalDebit > 0 && totalCredit > 0 && Math.abs(variance) < 0.001,
  };
}

export function getJournalVoucherDetailTotals(details: JournalVoucherSourceDetail[], taxCodes: JournalVoucherLookupTax[]) {
  const vatTotals = new Map<string, number>();
  const withholdingTotals = new Map<string, number>();
  let grossAmount = 0;
  let netOfVat = 0;
  let netDisbursement = 0;

  const taxTypeFor = (value: string | undefined) => {
    const selected = value?.trim().toLowerCase();
    if (!selected) return undefined;
    const exact = taxCodes.find((tax) => [tax.sourceKey, tax.id].some((key) => key?.trim().toLowerCase() === selected));
    if (exact) return exact.taxType.trim().toUpperCase();
    const matchingTypes = new Set(taxCodes
      .filter((tax) => [tax.taxCode, tax.taxAlias, tax.officialAtcCode].some((key) => key?.trim().toLowerCase() === selected))
      .map((tax) => tax.taxType.trim().toUpperCase()));
    return matchingTypes.size === 1 ? [...matchingTypes][0] : undefined;
  };

  for (const detail of details) {
    grossAmount += Number(detail.grossAmount ?? 0);
    netOfVat += Number(detail.netOfVat ?? (Number(detail.grossAmount ?? 0) - Number(detail.vatAmount ?? 0)));
    netDisbursement += Number(detail.netPayableAmount ?? 0);

    const vatAmount = Number(detail.vatAmount ?? 0);
    if (detail.vatType || vatAmount) {
      const type = taxTypeFor(detail.vatType);
      const label = type === "INPUT VAT" ? "Input Value Added Tax" : type === "OUTPUT VAT" ? "Output Value Added Tax" : "Value Added Tax";
      vatTotals.set(label, (vatTotals.get(label) ?? 0) + vatAmount);
    }

    const withholdingAmount = Number(detail.atcAmount ?? 0);
    if (withholdingAmount || ((detail.atcTreatment === "Inclusive" || detail.atcTreatment === "Gross Up") && detail.atc)) {
      const type = taxTypeFor(detail.atc) ?? "WT";
      withholdingTotals.set(type, (withholdingTotals.get(type) ?? 0) + withholdingAmount);
    }
  }

  const taxLabels: Record<string, string> = {
    CWT: "Less: Creditable Withholding Tax",
    EWT: "Less: Expanded Withholding Tax",
    FWT: "Less: Final Withholding Tax",
  };
  const taxOrder = ["Input Value Added Tax", "Output Value Added Tax", "Value Added Tax", "Less: Creditable Withholding Tax", "Less: Expanded Withholding Tax", "Less: Final Withholding Tax", "Less: Withholding Tax"];
  const roundAmount = (amount: number) => Math.round(amount * 100) / 100;
  return {
    grossAmount: roundAmount(grossAmount),
    netOfVat: roundAmount(netOfVat),
    netDisbursement: roundAmount(netDisbursement),
    taxRows: [
      ...vatTotals.entries().map(([label, amount]) => ({ label, amount: roundAmount(amount) })),
      ...withholdingTotals.entries().map(([type, amount]) => ({ label: taxLabels[type] ?? "Less: Withholding Tax", amount: roundAmount(amount) })),
    ].filter((row) => row.amount !== 0)
      .sort((a, b) => taxOrder.indexOf(a.label) - taxOrder.indexOf(b.label)),
  };
}

export function formatJournalVoucherAmount(value: number) {
  return new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function normalizeJournalVoucherFormValues(values: JournalVoucherFormValues): JournalVoucherFormValues {
  const remarks = values.remarks.trim();

  return {
    ...values,
    transactionNo: values.transactionNo.trim(),
    remarks,
    currencyType: values.currencyType.trim(),
    sourceDetails: values.sourceDetails
      .filter((detail) => detail.source !== "JV" || Boolean(detail.partyName?.trim() || detail.maintenanceTypeName.trim() || detail.particulars.trim() || Number(detail.grossAmount)))
      .map((detail) => ({ ...detail, particulars: getParticularsWithRemarksFallback(detail.particulars, remarks) })),
    lines: renumberJournalVoucherLines(
      values.lines.map((line) => ({
        ...line,
        accountCode: line.accountCode.trim(),
        accountTitle: line.accountTitle.trim(),
        atcCode: line.atcCode.trim(),
        particulars: getParticularsWithRemarksFallback(line.particulars, remarks),
        partyCode: line.partyCode.trim(),
        partyName: line.partyName.trim(),
        refNo: line.refNo.trim(),
        responsibilityCenter: line.responsibilityCenter.trim(),
        vatType: line.vatType.trim(),
      })),
    ),
  };
}

function getParticularsWithRemarksFallback(particulars: string | null | undefined, remarks: string) {
  const normalizedParticulars = particulars?.trim() ?? "";

  return normalizedParticulars || remarks;
}

export const JournalVoucherEmployeePayableLineId = "jv-line-employee-payable";

export function isJournalVoucherCopiedAdvanceLine(line: JournalVoucherLine, details: JournalVoucherSourceDetail[]) {
  return Number(line.debit) === 0 && details.some((detail) =>
    (detail.source === "CV" || detail.source === "DV") && Number(detail.debit) > 0 &&
    detail.accountCode === line.accountCode && line.refNo === `${detail.source}:${detail.voucherNo}`,
  );
}

const roundJournalVoucherLiquidationAmount = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;

export function getJournalVoucherLiquidationPreview(details: JournalVoucherSourceDetail[], taxCodes: JournalVoucherLookupTax[]) {
  const employees = new Map<string, { partyCode: string; partyName: string; advance: number }>();
  const expenses = details.filter((detail) => detail.source === "JV" && Number(detail.grossAmount) !== 0);
  for (const detail of details) {
    if ((detail.source !== "CV" && detail.source !== "DV") || Number(detail.debit) <= 0) continue;
    const partyCode = detail.partyCode ?? "";
    const key = partyCode || detail.partyName || "";
    const employee = employees.get(key) ?? { partyCode, partyName: detail.partyName || partyCode, advance: 0 };
    employee.advance = roundJournalVoucherLiquidationAmount(employee.advance + Number(detail.debit));
    employees.set(key, employee);
  }
  const requiresEmployeeAssignment = employees.size > 1 && expenses.some((detail) => !detail.partyCode || !employees.has(detail.partyCode));
  const balances = requiresEmployeeAssignment || expenses.length === 0 ? [] : [...employees.values()].map((employee) => {
    const employeeExpenses = employees.size === 1 ? expenses : expenses.filter((detail) => detail.partyCode === employee.partyCode);
    const netExpenses = getJournalVoucherDetailTotals(employeeExpenses, taxCodes).netDisbursement;
    const difference = roundJournalVoucherLiquidationAmount(employee.advance - netExpenses);
    return { ...employee, netExpenses, refund: Math.max(0, difference), reimbursement: Math.max(0, -difference) };
  });
  // Keep each employee's return and reimbursement separate, even when the CA total is exact.
  return {
    requiresEmployeeAssignment,
    employees: balances,
    refund: roundJournalVoucherLiquidationAmount(balances.reduce((sum, employee) => sum + employee.refund, 0)),
    reimbursement: roundJournalVoucherLiquidationAmount(balances.reduce((sum, employee) => sum + employee.reimbursement, 0)),
  };
}

export function reconcileJournalVoucherAdvance(
  lines: JournalVoucherLine[],
  advances: JournalVoucherLine[],
  payableAccount?: Pick<JournalVoucherLookupAccount, "accountCode" | "accountTitle">,
) {
  const advanceIds = new Set(advances.map((advance) => advance.id));
  const expenses = lines.filter((line) => !advanceIds.has(line.id) && !line.id.startsWith(JournalVoucherEmployeePayableLineId));
  // Existing tax generation determines the actual amount paid by the employee.
  // Input VAT increases debits; withholding liabilities reduce advance clearing.
  const netExpenses = roundJournalVoucherLiquidationAmount(expenses.reduce((sum, line) => sum + Number(line.debit) - Number(line.credit), 0));
  // Clear only the net expenses funded by the advance; withholding is credited separately.
  let remaining = Math.max(0, netExpenses);
  const clearingLines = advances.map((advance) => {
    const cleared = roundJournalVoucherLiquidationAmount(Math.min(remaining, Number(advance.credit)));
    remaining = roundJournalVoucherLiquidationAmount(remaining - cleared);
    return { ...advance, debit: 0, credit: cleared };
  });
  const payable = remaining;
  return [
    ...expenses,
    ...(payable > 0 ? [{
      ...advances[0],
      id: JournalVoucherEmployeePayableLineId,
      accountCode: payableAccount?.accountCode ?? "",
      accountTitle: payableAccount?.accountTitle ?? "Employee Payable (configure on the employee or in Cash Advance Settings)",
      // Rebuild this derived line from expenses when reopening, even after database IDs change.
      refNo: "",
      debit: 0,
      credit: payable,
    }] : []),
    ...clearingLines.filter((line) => line.credit > 0),
  ];
}

export function getCashAdvanceReference(referenceText: string) {
  return (
    referenceText
      .split(/[;,]/)
      .map((reference) => reference.trim())
      .find((reference) => /^CA:/i.test(reference))
      ?.split(":")
      .slice(1)
      .join(":")
      .trim() ?? ""
  );
}
