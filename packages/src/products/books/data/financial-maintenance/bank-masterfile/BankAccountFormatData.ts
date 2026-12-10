import {
  BankAccountFormats,
  BankOtherDashGroupSize,
  BankOtherMaxDigits,
  type BankAccountFormat,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/bank-masterfile/BankAccountFormatConstants";

function normalizeBankName(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/** Known format for a bank name or alias; undefined for "Other" and unknown names. */
export function findBankAccountFormat(bankName?: string | null): BankAccountFormat | undefined {
  const normalizedName = normalizeBankName(bankName ?? "");
  if (!normalizedName) return undefined;
  return BankAccountFormats.find((format) =>
    [format.name, ...format.aliases].some((name) => normalizeBankName(name) === normalizedName),
  );
}

export function getBankAccountDigits(value?: string | null): string {
  return (value ?? "").replace(/\D/g, "");
}

export function getBankAccountMaxDigits(format?: BankAccountFormat): number {
  return format?.digits ?? BankOtherMaxDigits;
}

/** Dash groups: the bank's own groups, or groups of 4 for "Other" and unknown banks. */
export function getBankAccountGroups(format?: BankAccountFormat): readonly number[] {
  if (format) return format.groups;
  const groupCount = Math.ceil(BankOtherMaxDigits / BankOtherDashGroupSize);
  return Array.from({ length: groupCount }, () => BankOtherDashGroupSize);
}

/** Input maxLength: digits plus one character per dash when dashes are on. */
export function getBankAccountMaxLength(format: BankAccountFormat | undefined, withDashes: boolean): number {
  const maxDigits = getBankAccountMaxDigits(format);
  return withDashes ? maxDigits + getBankAccountGroups(format).length - 1 : maxDigits;
}

/** Dash pattern shown as a placeholder, e.g. "1234-5678-90". */
export function getBankAccountPattern(format?: BankAccountFormat): string {
  if (!format) return "";
  const sample = "1234567890".repeat(3).slice(0, format.digits);
  return formatBankAccountNumber(sample, format, true);
}

/**
 * Keeps digits only, caps them at the bank's digit count, and inserts dashes by
 * the bank's groups (groups of 4 for "Other") when `withDashes` is on. Works on partly typed numbers.
 */
export function formatBankAccountNumber(
  value: string,
  format: BankAccountFormat | undefined,
  withDashes: boolean,
): string {
  const digits = getBankAccountDigits(value).slice(0, getBankAccountMaxDigits(format));
  if (!withDashes) return digits;

  const segments: string[] = [];
  let index = 0;
  for (const size of getBankAccountGroups(format)) {
    if (index >= digits.length) break;
    segments.push(digits.slice(index, index + size));
    index += size;
  }
  return segments.join("-");
}
