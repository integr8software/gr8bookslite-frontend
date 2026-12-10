/**
 * Document referencing standard (decision 2026-11-26): a Cash or Disbursement Voucher line links the source it
 * copies through one typed id. The voucher's Copy From module is derived by the backend (`sourceModule`); the
 * line Ref ID (`refId` / API `referenceNo`) is display text only and is never parsed into a link.
 */
export const PaymentVoucherSourceModules = [
  "ACCOUNTS_PAYABLE_VOUCHER",
  "REQUEST_FOR_PAYMENT",
  "EMPLOYEE_ADVANCE",
  "CASH_ADVANCE_REIMBURSEMENT",
  "ADVANCES_TO_SUPPLIERS",
  "PETTY_CASH_REPLENISHMENT",
  "REVOLVING_FUND_REPLENISHMENT",
  "JOURNAL_VOUCHER",
  "FUND",
] as const;

export type PaymentVoucherSourceModule = (typeof PaymentVoucherSourceModules)[number];

export const PaymentVoucherSourceModuleLabels: Record<PaymentVoucherSourceModule, string> = {
  ACCOUNTS_PAYABLE_VOUCHER: "Accounts Payable Voucher",
  REQUEST_FOR_PAYMENT: "Request for Payment",
  EMPLOYEE_ADVANCE: "Employee Advance",
  CASH_ADVANCE_REIMBURSEMENT: "Cash Advance Reimbursement",
  ADVANCES_TO_SUPPLIERS: "Advances to Suppliers",
  PETTY_CASH_REPLENISHMENT: "Petty Cash Replenishment",
  REVOLVING_FUND_REPLENISHMENT: "Revolving Fund Replenishment",
  JOURNAL_VOUCHER: "Journal Voucher",
  FUND: "Fund Establishment / Increase",
};

/** Typed source ids of one voucher line. At most one is set. */
export type PaymentVoucherLineSource = {
  accountsPayableVoucherId?: string;
  requestForPaymentDetailId?: string;
  cashAdvanceId?: string;
  advancesToSupplierId?: string;
  pettyCashReplenishmentId?: string;
  revolvingFundReplenishmentId?: string;
  journalEntryDetailId?: string;
};

export const PaymentVoucherLineSourceKeys = [
  "accountsPayableVoucherId",
  "requestForPaymentDetailId",
  "cashAdvanceId",
  "advancesToSupplierId",
  "pettyCashReplenishmentId",
  "revolvingFundReplenishmentId",
  "journalEntryDetailId",
] as const satisfies ReadonlyArray<keyof PaymentVoucherLineSource>;

export function getPaymentVoucherSourceModuleLabel(module: PaymentVoucherSourceModule | "" | null | undefined): string {
  return module ? PaymentVoucherSourceModuleLabels[module] : "";
}

export function isPaymentVoucherSourceModule(value: unknown): value is PaymentVoucherSourceModule {
  return typeof value === "string" && (PaymentVoucherSourceModules as readonly string[]).includes(value);
}

/** Reads the typed source ids from an API line (missing or null ids are dropped). */
export function readPaymentVoucherLineSource(line: Partial<Record<keyof PaymentVoucherLineSource, string | null | undefined>>): PaymentVoucherLineSource | undefined {
  const source: PaymentVoucherLineSource = {};
  for (const key of PaymentVoucherLineSourceKeys) {
    const value = line[key];
    if (value) source[key] = String(value);
  }
  return Object.keys(source).length > 0 ? source : undefined;
}

/** API request fields for a line's source: every key is sent so a cleared link is saved as null. */
export function toPaymentVoucherLineSourcePayload(source: PaymentVoucherLineSource | undefined): Record<keyof PaymentVoucherLineSource, string | null> {
  return Object.fromEntries(PaymentVoucherLineSourceKeys.map((key) => [key, source?.[key] ?? null])) as Record<keyof PaymentVoucherLineSource, string | null>;
}

/** Stable key for "already copied" checks, e.g. `pettyCashReplenishmentId:12`. */
export function getPaymentVoucherLineSourceKey(source: PaymentVoucherLineSource | undefined): string | undefined {
  const key = PaymentVoucherLineSourceKeys.find((candidate) => source?.[candidate]);
  return key ? `${key}:${source![key]}` : undefined;
}
