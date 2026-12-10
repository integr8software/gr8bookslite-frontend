import type { CreatePcfRfCountSheetDto, PcfRfCountSheetResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import {
  PcfRfCountSheetEditableStatuses,
  PcfRfCountSheetFallbackDenominations,
  PcfRfCountSheetMaxQuantity,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type {
  PcfRfCountSheetCheckItem,
  PcfRfCountSheetDenominationItem,
  PcfRfCountSheetFormValues,
  PcfRfCountSheetFundType,
  PcfRfCountSheetPrintData,
  PcfRfCountSheetRecord,
  PcfRfCountSheetSaveStatus,
  PcfRfCountSheetStatus,
  PcfRfCountSheetTotals,
  PcfRfCountSheetVoucherItem,
  PcfRfDenominationKind,
} from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";

type DenominationReference = { value: number; kind: PcfRfDenominationKind; label: string };

const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const todayInManila = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
// The count is taken now; an earlier default cutoff would leave out today's vouchers and checks.
const nowInManila = () => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());

export function isPcfRfFundType(value: unknown): value is PcfRfCountSheetFundType {
  return value === "PETTY_CASH" || value === "REVOLVING_FUND";
}

const KnownStatuses: readonly PcfRfCountSheetStatus[] = ["DRAFT", "FOR_APPROVAL", "APPROVED", "DISAPPROVED", "CANCELLED"];

/** Statuses arrive as API codes; anything unknown is treated as a draft so the sheet stays reachable. */
export function toPcfRfCountSheetStatus(value: unknown): PcfRfCountSheetStatus {
  return KnownStatuses.includes(value as PcfRfCountSheetStatus) ? (value as PcfRfCountSheetStatus) : "DRAFT";
}

export function isPcfRfCountSheetEditable(status: PcfRfCountSheetStatus) {
  return PcfRfCountSheetEditableStatuses.includes(status);
}

/** Attachment metadata as saved on the sheet; the browser File object is never sent. */
function toSavedAttachments(attachments: TransactionAttachment[]) {
  return attachments.map(({ file: _file, ...attachment }) => attachment);
}

export function formatDenominationLabel(value: number, kind: PcfRfDenominationKind | null) {
  if (value < 1) return `${Math.round(value * 100)} centavo${Math.round(value * 100) === 1 ? "" : "s"}`;
  const amount = value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return kind ? `PHP ${amount}` : amount;
}

/** List-page totals, e.g. "PHP 1,234.00". */
export function formatPcfRfCountSheetTotal(value: number) {
  return `PHP ${formatAmount(value)}`;
}

/** Digits only, no leading zeros, capped. Empty input means zero. */
/** Whole number of pieces, or null when the input has anything but digits (e.g. "-1", "1.5"): it is rejected, never reinterpreted. */
export function parsePcfRfQuantity(input: string): number | null {
  const trimmed = input.trim();
  if (!/^\d*$/.test(trimmed)) return null;
  const digits = trimmed.slice(0, String(PcfRfCountSheetMaxQuantity).length);
  const quantity = digits ? Number.parseInt(digits, 10) : 0;
  return Math.min(quantity, PcfRfCountSheetMaxQuantity);
}

export function createDenominationItem(reference: DenominationReference, quantity = 0): PcfRfCountSheetDenominationItem {
  return {
    denomination: reference.value,
    kind: reference.kind,
    label: reference.label || formatDenominationLabel(reference.value, reference.kind),
    quantity,
    amount: roundMoney(reference.value * quantity),
  };
}

/**
 * Builds the denomination rows: every active reference denomination (bills, then coins), with saved quantities kept.
 * Saved rows whose denomination is no longer in the reference are kept so an old count still adds up.
 */
export function mergeDenominationRows(references: DenominationReference[], saved: PcfRfCountSheetDenominationItem[]): PcfRfCountSheetDenominationItem[] {
  const source = references.length ? references : PcfRfCountSheetFallbackDenominations;
  const key = (value: number, kind: PcfRfDenominationKind | null) => `${kind ?? "ANY"}:${value.toFixed(2)}`;
  const remaining = new Map(saved.map((row) => [key(row.denomination, row.kind), row]));
  const rows = source.map((reference) => {
    const match = remaining.get(key(reference.value, reference.kind)) ?? remaining.get(key(reference.value, null));
    if (match) remaining.delete(key(match.denomination, match.kind));
    return createDenominationItem(reference, match?.quantity ?? 0);
  });
  for (const legacy of remaining.values()) {
    rows.push({ ...legacy, label: legacy.label || formatDenominationLabel(legacy.denomination, legacy.kind) });
  }
  return rows;
}

export function updateDenominationQuantity(rows: PcfRfCountSheetDenominationItem[], index: number, quantity: number) {
  return rows.map((row, rowIndex) => (rowIndex === index ? { ...row, quantity, amount: roundMoney(row.denomination * quantity) } : row));
}

/**
 * Imprest reconciliation (decision 2026-11-28): cash on hand + released vouchers not yet replenished + released checks
 * on hand = fund accounted for; over/(short) = accounted for - (authorized + prior posted settlements). Unreleased checks are shown, never added.
 */
export function computePcfRfCountSheetTotals(input: {
  denominations: PcfRfCountSheetDenominationItem[];
  unreleasedChecks: number;
  outstandingVouchers: number;
  checksOnHand: number;
  settlementAdjustmentAmount?: number;
  authorizedFundAmount: number;
}): PcfRfCountSheetTotals {
  const totalCashOnHand = roundMoney(input.denominations.reduce((sum, row) => sum + row.amount, 0));
  const totalFundAccountedFor = roundMoney(totalCashOnHand + input.outstandingVouchers + input.checksOnHand);
  const overShortAmount = roundMoney(totalFundAccountedFor - input.authorizedFundAmount - (input.settlementAdjustmentAmount ?? 0));
  return {
    totalCashOnHand,
    totalUnreleasedChecks: roundMoney(input.unreleasedChecks),
    totalOutstandingPcvs: roundMoney(input.outstandingVouchers),
    totalEligibleItems: roundMoney(input.checksOnHand),
    totalFundAccountedFor,
    settlementAdjustmentAmount: roundMoney(input.settlementAdjustmentAmount ?? 0),
    authorizedFundAmount: roundMoney(input.authorizedFundAmount),
    overShortAmount,
    countResult: overShortAmount === 0 ? "BALANCED" : overShortAmount < 0 ? "SHORTAGE" : "OVERAGE",
  };
}

/**
 * Fluctuating physical position (decision 2026-12-01): expected cash = reconciliation basis - outstanding vouchers, so
 * cash + checks on hand - expected cash equals the stored over/(short). One variance, two presentations.
 */
export function getPcfRfExpectedCash(totals: Pick<PcfRfCountSheetTotals, "authorizedFundAmount" | "settlementAdjustmentAmount" | "totalOutstandingPcvs">) {
  return roundMoney(totals.authorizedFundAmount + (totals.settlementAdjustmentAmount ?? 0) - totals.totalOutstandingPcvs);
}

export function sumPcfRfAmounts(rows: { amount: number }[]) {
  return roundMoney(rows.reduce((sum, row) => sum + row.amount, 0));
}

/** A new sheet: the custodian defaults to the logged-in user's employee, and the authorized amount is entered by the user. */
export function createDefaultPcfRfCountSheetValues(fundType: PcfRfCountSheetFundType): PcfRfCountSheetFormValues {
  return {
    sheetNo: "",
    countDate: todayInManila(),
    countTime: nowInManila(),
    fundType,
    fundId: "",
    fundCode: "",
    fundName: "",
    countPurpose: "REGULAR",
    incomingCustodianPartyId: "",
    incomingCustodianName: "",
    onHandCheckKeys: [],
    custodianPartyId: "",
    custodianCodeSnapshot: "",
    custodianNameSnapshot: "",
    responsibilityCenterId: "",
    responsibilityCenterCode: "",
    responsibilityCenterName: "",
    remarks: "",
    attachments: [],
    settlementAdjustmentAmount: 0,
    authorizedFundAmount: 0,
    status: "OPEN",
    denominations: mergeDenominationRows([], []),
  };
}

/** Time inputs need 24-hour HH:mm; older sheets may hold "2:00 PM". */
export function toTimeInputValue(value: string) {
  const text = value.trim().toUpperCase();
  const twelveHour = /^(\d{1,2}):([0-5]\d)\s*(AM|PM)$/.exec(text);
  if (twelveHour) {
    const hour = Number(twelveHour[1]);
    if (hour >= 1 && hour <= 12) return `${String((hour % 12) + (twelveHour[3] === "PM" ? 12 : 0)).padStart(2, "0")}:${twelveHour[2]}`;
  }
  const twentyFourHour = /^(\d{1,2}):([0-5]\d)$/.exec(text);
  return twentyFourHour && Number(twentyFourHour[1]) <= 23 ? `${twentyFourHour[1].padStart(2, "0")}:${twentyFourHour[2]}` : "";
}

/** "14:05" -> "2:05 PM" for reports and lists. Text that is not a time is shown as is. */
export function formatPcfRfCountTime(value: string) {
  const time = toTimeInputValue(value);
  if (!time) return value;
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

export function createPcfRfCountSheetFormValues(record: PcfRfCountSheetRecord): PcfRfCountSheetFormValues {
  return {
    id: record.id,
    sheetNo: record.sheetNo,
    countDate: record.countDate,
    countTime: record.countTime,
    fundType: record.fundType,
    fundId: record.fundId ?? "",
    fundCode: record.fundCode ?? "",
    fundName: record.fundName ?? "",
    countPurpose: record.countPurpose,
    incomingCustodianPartyId: record.incomingCustodianPartyId ?? "",
    incomingCustodianName: record.incomingCustodianName ?? "",
    onHandCheckKeys: record.checks.filter((check) => check.isOnHand && check.key).map((check) => check.key!),
    custodianPartyId: record.custodianPartyId ?? "",
    custodianCodeSnapshot: record.custodianCodeSnapshot ?? "",
    custodianNameSnapshot: record.custodianNameSnapshot,
    responsibilityCenterId: record.responsibilityCenterId ?? "",
    responsibilityCenterCode: record.responsibilityCenterCode ?? "",
    responsibilityCenterName: record.responsibilityCenterName ?? "",
    remarks: record.remarks,
    attachments: record.attachments,
    settlementAdjustmentAmount: record.settlementAdjustmentAmount ?? 0,
    authorizedFundAmount: record.authorizedFundAmount,
    status: record.status,
    denominations: record.denominations,
  };
}

export function createPcfRfCountSheetPrintData(record: PcfRfCountSheetRecord): PcfRfCountSheetPrintData {
  const { attachments: _attachments, ...values } = createPcfRfCountSheetFormValues(record);
  return {
    ...values,
    status: record.status,
    totalCashOnHand: record.totalCashOnHand,
    totalUnreleasedChecks: record.totalUnreleasedChecks,
    totalOutstandingPcvs: record.totalOutstandingPcvs,
    totalEligibleItems: record.totalEligibleItems,
    totalFundAccountedFor: record.totalFundAccountedFor,
    overShortAmount: record.overShortAmount,
    countResult: record.countResult ?? (record.overShortAmount === 0 ? "BALANCED" : record.overShortAmount < 0 ? "SHORTAGE" : "OVERAGE"),
    checks: record.checks,
    vouchers: record.vouchers,
    preparedBy: record.createdBy ?? null,
    preparedAt: record.createdAt ?? null,
    approvedBy: record.approvedBy ?? null,
    approvedAt: record.approvedAt ?? null,
  };
}

/**
 * The server resolves the custodian and responsibility center snapshots and recomputes every total.
 * A new sheet is numbered and saved under the active branch; without one the server uses the first active unit.
 */
export function createPcfRfCountSheetPayload(
  values: PcfRfCountSheetFormValues,
  status: PcfRfCountSheetSaveStatus,
  branchUnitId?: number | null,
): CreatePcfRfCountSheetDto {
  return {
    ...(branchUnitId ? { branchUnitId } : {}),
    fundType: values.fundType,
    sheetNo: values.sheetNo || undefined,
    countDate: values.countDate,
    countTime: values.countTime,
    // The custodian, responsibility center and authorized amount come from the fund on the server.
    fundId: values.fundId,
    countPurpose: values.countPurpose,
    incomingCustodianPartyId: values.countPurpose === "TURNOVER" ? values.incomingCustodianPartyId || null : null,
    onHandCheckKeys: values.onHandCheckKeys,
    onHandChecksConfirmed: Boolean(values.onHandChecksConfirmed),
    remarks: values.remarks,
    attachments: toSavedAttachments(values.attachments),
    status,
    // Amounts are recomputed by the server; unreleased checks and outstanding vouchers are pulled there.
    denominations: values.denominations.map(({ denomination, kind, quantity }) => ({ denomination, quantity, ...(kind ? { kind } : {}) })),
  };
}

export function mapPcfRfCountSheetRecord(dto: PcfRfCountSheetResponseDto): PcfRfCountSheetRecord {
  const checks: PcfRfCountSheetCheckItem[] = dto.checks.map((check) => ({
    id: check.id ?? null,
    dvId: check.dvId ?? null,
    dvNo: check.dvNo ?? null,
    checkDate: check.checkDate ?? null,
    bankName: check.bankName,
    checkNo: check.checkNo,
    payee: check.payee,
    bankPayee: check.bankPayee,
    amount: check.amount,
    key: check.dvId ? `${check.dvId}:${check.checkNo.trim().toUpperCase()}` : undefined,
    status: (check.checkStatus as PcfRfCountSheetCheckItem["status"]) ?? null,
    isOnHand: check.isOnHand,
  }));
  const vouchers: PcfRfCountSheetVoucherItem[] = dto.vouchers.map((voucher) => ({
    id: voucher.id ?? null,
    sourceModule: voucher.sourceModule,
    sourceId: voucher.sourceId ?? null,
    voucherNo: voucher.voucherNo,
    date: voucher.date ?? null,
    payee: voucher.payee,
    particulars: voucher.particulars,
    amount: voucher.amount,
  }));
  return {
    id: dto.id,
    sheetNo: dto.sheetNo,
    temporarySheetNo: dto.temporarySheetNo ?? null,
    countDate: dto.countDate,
    countTime: dto.countTime,
    fundType: dto.fundType,
    fundId: dto.fundId ?? null,
    fundCode: dto.fundCode ?? null,
    fundName: dto.fundName ?? null,
    currencyCode: dto.currencyCode ?? null,
    countedAt: dto.countedAt ?? null,
    totalEligibleItems: dto.totalEligibleItems,
    totalFundAccountedFor: dto.totalFundAccountedFor,
    countResult: dto.countResult ?? null,
    countPurpose: dto.countPurpose,
    incomingCustodianPartyId: dto.incomingCustodianPartyId ?? null,
    incomingCustodianName: dto.incomingCustodianName ?? null,
    settlementStatus: dto.settlementStatus,
    settledAmount: dto.settledAmount,
    settlementDocuments: dto.settlementDocuments,
    restoredAmount: dto.restoredAmount,
    retainedAmount: dto.retainedAmount,
    remainingExcessAmount: dto.remainingExcessAmount,
    retainedAt: dto.retainedAt ?? null,
    retainedBy: dto.retainedBy ?? null,
    retentionRemarks: dto.retentionRemarks ?? null,
    custodianPartyId: dto.custodianPartyId ?? null,
    custodianCodeSnapshot: dto.custodianCodeSnapshot ?? null,
    custodianNameSnapshot: dto.custodianNameSnapshot,
    responsibilityCenterId: dto.responsibilityCenterId ?? null,
    responsibilityCenterCode: dto.responsibilityCenterCode ?? null,
    responsibilityCenterName: dto.responsibilityCenterName ?? null,
    remarks: dto.remarks,
    attachments: (dto.attachments ?? []) as TransactionAttachment[],
    totalCashOnHand: dto.totalCashOnHand,
    totalUnreleasedChecks: dto.totalUnreleasedChecks,
    totalCashAndChecks: dto.totalCashAndChecks,
    totalOutstandingPcvs: dto.totalOutstandingPcvs,
    actualPettyCashOnHand: dto.actualPettyCashOnHand,
    settlementAdjustmentAmount: dto.settlementAdjustmentAmount ?? 0,
    authorizedFundAmount: dto.authorizedFundAmount,
    overShortAmount: dto.overShortAmount,
    status: toPcfRfCountSheetStatus(dto.status),
    createdByUserId: dto.createdByUserId ?? null,
    updatedByUserId: dto.updatedByUserId ?? null,
    createdBy: dto.createdBy ?? null,
    updatedBy: dto.updatedBy ?? null,
    approvedByUserId: dto.approvedByUserId ?? null,
    approvedBy: dto.approvedBy ?? null,
    approvedAt: dto.approvedAt ?? null,
    disapprovedAt: dto.disapprovedAt ?? null,
    cancelledAt: dto.cancelledAt ?? null,
    denominations: dto.denominations.map((row) => ({
      id: row.id,
      denomination: row.denomination,
      kind: row.kind ?? null,
      label: formatDenominationLabel(row.denomination, row.kind ?? null),
      quantity: row.quantity,
      amount: row.amount,
    })),
    checks,
    vouchers,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt ?? null,
  };
}

const OldReleasedCheckDays = 30;

/**
 * Warning for a released check about to be counted on hand (decision 2026-12-02): an old release or one already
 * reported on hand by an earlier count was likely encashed without being marked Cleared. Warning only.
 */
export function getPcfRfCheckOnHandWarning(check: PcfRfCountSheetCheckItem, countDate?: string): string | null {
  if (check.status !== "RELEASED") return null;
  if (check.priorOnHandCount) return `Already reported on hand in ${check.priorOnHandCount} earlier count${check.priorOnHandCount > 1 ? "s" : ""}: was it encashed?`;
  if (!check.releasedAt || !countDate) return null;
  const days = Math.floor((new Date(`${countDate}T23:59:59+08:00`).getTime() - new Date(check.releasedAt).getTime()) / 86_400_000);
  return days > OldReleasedCheckDays ? `Released ${days} days ago: confirm it is not encashed.` : null;
}
