import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundOptions";

const AnyFundStatus: ("PENDING" | "ACTIVE" | "SUSPENDED" | "FOR_CLOSURE" | "CLOSED")[] = ["PENDING", "ACTIVE", "SUSPENDED", "FOR_CLOSURE", "CLOSED"];

/**
 * True when a receipt linked to a count sheet debits the fund account: an overage recognition or a shortage recovery.
 * Its debit account is then fixed. An excess return debits the cash or bank account receiving it, which the user picks
 * (decision 2026-12-02). While the funds load, the account stays fixed so a copied fund debit is never replaced.
 */
export function useFundDebitSettlement(pcfRfCountSheetId: string | null | undefined, settlementAccountCode: string | undefined) {
  const { funds, isLoading } = useFundOptions({ statuses: AnyFundStatus }, Boolean(pcfRfCountSheetId));
  if (!pcfRfCountSheetId) return false;
  return isLoading || funds.some((fund) => fund.fundAccount.code === (settlementAccountCode ?? "").trim());
}
