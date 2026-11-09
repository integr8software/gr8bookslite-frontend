import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

/** Keep gross amount as the source for VAT, withholding, and journal entries. */
export function grossReceiptFromTotalReceived(totalReceived: string, cwtPercent: string): string {
  const received = Math.max(parseMoneyNumberInput(totalReceived), 0);
  const withholdingRate = parseMoneyNumberInput(cwtPercent) / 100;
  const gross = withholdingRate >= 1
    ? received
    : Math.round((received / (1 - withholdingRate)) * 100) / 100;

  return gross.toFixed(4);
}
