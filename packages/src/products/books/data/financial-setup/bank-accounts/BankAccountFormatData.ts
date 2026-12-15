import {
  BankAccountFormats,
  BankOtherDashGroupSize,
  BankOtherMaxDigits,
  type BankAccountFormat,
} from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountFormatConstants";

function normalizeBankName(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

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

export function getBankAccountGroups(format?: BankAccountFormat): readonly number[] {
  if (format) return format.groups;
  const groupCount = Math.ceil(BankOtherMaxDigits / BankOtherDashGroupSize);
  return Array.from({ length: groupCount }, () => BankOtherDashGroupSize);
}

export function getBankAccountMaxLength(format: BankAccountFormat | undefined, withDashes: boolean): number {
  const maxDigits = getBankAccountMaxDigits(format);
  return withDashes ? maxDigits + getBankAccountGroups(format).length - 1 : maxDigits;
}

export function getBankAccountPattern(format?: BankAccountFormat): string {
  if (!format) return "";
  const sample = "1234567890".repeat(3).slice(0, format.digits);
  return formatBankAccountNumber(sample, format, true);
}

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
