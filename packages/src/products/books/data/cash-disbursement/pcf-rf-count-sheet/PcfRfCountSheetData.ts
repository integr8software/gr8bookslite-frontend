import type {
  CreatePcfRfCountSheetDto,
  PcfRfCountSheetResponseDto,
  PcfRfFundResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  PcfRfCountSheetDefaultCountTime,
  PcfRfCountSheetEditableStatuses,
  PcfRfCountSheetFallbackDenominations,
  PcfRfCountSheetMaxQuantity,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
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
  PcfRfFund,
} from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";

type DenominationReference = { value: number; kind: PcfRfDenominationKind; label: string };

const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const todayInManila = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());

export function isPcfRfFundType(value: unknown): value is PcfRfCountSheetFundType {
  return value === "PETTY_CASH" || value === "REVOLVING_FUND";
}

const KnownStatuses: readonly PcfRfCountSheetStatus[] = ["DRAFT", "FOR_APPROVAL", "SAVED", "DISAPPROVED", "CANCELLED"];

/** Statuses arrive as API codes; anything unknown is treated as a draft so the sheet stays reachable. */
export function toPcfRfCountSheetStatus(value: unknown): PcfRfCountSheetStatus {
  return KnownStatuses.includes(value as PcfRfCountSheetStatus) ? (value as PcfRfCountSheetStatus) : "DRAFT";
}

export function isPcfRfCountSheetEditable(status: PcfRfCountSheetStatus) {
  return PcfRfCountSheetEditableStatuses.includes(status);
}

export function mapPcfRfFund(dto: PcfRfFundResponseDto): PcfRfFund {
  return {
    id: dto.id,
    fundType: dto.fundType,
    fundCode: dto.fundCode,
    fundName: dto.fundName,
    custodianPartyId: dto.custodianPartyId ?? null,
    custodianName: dto.custodianName,
    authorizedAmount: dto.authorizedAmount,
    location: dto.location,
    branchUnitId: dto.branchUnitId ?? null,
    isActive: dto.isActive,
    remarks: dto.remarks,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt ?? null,
  };
}

/** Copies the fund's snapshot fields onto the form. The custodian and location follow the fund unless the fund has none. */
export function applyPcfRfFund(values: PcfRfCountSheetFormValues, fund: PcfRfFund): PcfRfCountSheetFormValues {
  return {
    ...values,
    fundId: fund.id,
    fundCode: fund.fundCode,
    pettyCashFundName: fund.fundName,
    authorizedFundAmount: fund.authorizedAmount,
    location: fund.location || values.location,
    ...(fund.custodianPartyId ? { custodianPartyId: fund.custodianPartyId, custodianName: fund.custodianName } : {}),
  };
}

export function formatDenominationLabel(value: number, kind: PcfRfDenominationKind | null) {
  if (value < 1) return `${Math.round(value * 100)} centavo${Math.round(value * 100) === 1 ? "" : "s"}`;
  const amount = value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return kind ? `PHP ${amount}` : amount;
}

/** Digits only, no leading zeros, capped. Empty input means zero. */
export function parsePcfRfQuantity(input: string): number {
  const digits = input.replace(/\D/g, "").slice(0, String(PcfRfCountSheetMaxQuantity).length);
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

/** Actual fund on hand = cash + unreleased checks - outstanding vouchers; over/(short) = actual - authorized fund. */
export function computePcfRfCountSheetTotals(input: {
  denominations: PcfRfCountSheetDenominationItem[];
  unreleasedChecks: number;
  outstandingVouchers: number;
  authorizedFundAmount: number;
}): PcfRfCountSheetTotals {
  const totalCashOnHand = roundMoney(input.denominations.reduce((sum, row) => sum + row.amount, 0));
  const totalCashAndChecks = roundMoney(totalCashOnHand + input.unreleasedChecks);
  const actualPettyCashOnHand = roundMoney(totalCashAndChecks - input.outstandingVouchers);
  return {
    totalCashOnHand,
    totalUnreleasedChecks: roundMoney(input.unreleasedChecks),
    totalCashAndChecks,
    totalOutstandingPcvs: roundMoney(input.outstandingVouchers),
    actualPettyCashOnHand,
    overShortAmount: roundMoney(actualPettyCashOnHand - input.authorizedFundAmount),
  };
}

export function sumPcfRfAmounts(rows: { amount: number }[]) {
  return roundMoney(rows.reduce((sum, row) => sum + row.amount, 0));
}

/** A new sheet starts without a fund: code, name, authorized amount and the custodian default come from the selected fund. */
export function createDefaultPcfRfCountSheetValues(fundType: PcfRfCountSheetFundType): PcfRfCountSheetFormValues {
  return {
    sheetNo: "",
    countDate: todayInManila(),
    countTime: PcfRfCountSheetDefaultCountTime,
    fundType,
    fundId: "",
    pettyCashFundName: "",
    fundCode: "",
    custodianPartyId: "",
    custodianName: "",
    countedBy: "Accounting Department",
    location: "",
    remarks: "",
    authorizedFundAmount: 0,
    status: "DRAFT",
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
    pettyCashFundName: record.pettyCashFundName,
    fundCode: record.fundCode,
    custodianPartyId: record.custodianPartyId ?? "",
    custodianName: record.custodianName,
    countedBy: record.countedBy,
    location: record.location,
    remarks: record.remarks,
    authorizedFundAmount: record.authorizedFundAmount,
    status: record.status,
    denominations: record.denominations,
  };
}

export function createPcfRfCountSheetPrintData(record: PcfRfCountSheetRecord): PcfRfCountSheetPrintData {
  return {
    ...createPcfRfCountSheetFormValues(record),
    status: record.status,
    totalCashOnHand: record.totalCashOnHand,
    totalUnreleasedChecks: record.totalUnreleasedChecks,
    totalCashAndChecks: record.totalCashAndChecks,
    totalOutstandingPcvs: record.totalOutstandingPcvs,
    actualPettyCashOnHand: record.actualPettyCashOnHand,
    overShortAmount: record.overShortAmount,
    checks: record.checks,
    vouchers: record.vouchers,
    preparedBy: record.createdBy ?? null,
    preparedAt: record.createdAt ?? null,
    approvedBy: record.approvedBy ?? null,
    approvedAt: record.approvedAt ?? null,
  };
}

/** Fund code, name and authorized amount are not sent: the server snapshots them from the selected fund. */
export function createPcfRfCountSheetPayload(values: PcfRfCountSheetFormValues, status: PcfRfCountSheetSaveStatus): CreatePcfRfCountSheetDto {
  return {
    fundType: values.fundType,
    sheetNo: values.sheetNo || undefined,
    countDate: values.countDate,
    countTime: values.countTime,
    fundId: values.fundId,
    ...(values.custodianPartyId ? { custodianPartyId: values.custodianPartyId } : {}),
    countedBy: values.countedBy,
    location: values.location,
    remarks: values.remarks,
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
    pettyCashFundName: dto.pettyCashFundName,
    fundCode: dto.fundCode,
    custodianPartyId: dto.custodianPartyId ?? null,
    custodianName: dto.custodianName,
    countedBy: dto.countedBy,
    location: dto.location,
    remarks: dto.remarks,
    totalCashOnHand: dto.totalCashOnHand,
    totalUnreleasedChecks: dto.totalUnreleasedChecks,
    totalCashAndChecks: dto.totalCashAndChecks,
    totalOutstandingPcvs: dto.totalOutstandingPcvs,
    actualPettyCashOnHand: dto.actualPettyCashOnHand,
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
