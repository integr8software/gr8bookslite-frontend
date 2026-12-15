import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundOptions";

const AnyFundStatus: ("PENDING" | "ACTIVE" | "SUSPENDED" | "FOR_CLOSURE" | "CLOSED")[] = ["PENDING", "ACTIVE", "SUSPENDED", "FOR_CLOSURE", "CLOSED"];

export function useFundDebitSettlement(pcfRfCountSheetId: string | null | undefined, settlementAccountCode: string | undefined) {
  const { funds, isLoading } = useFundOptions({ statuses: AnyFundStatus }, Boolean(pcfRfCountSheetId));
  if (!pcfRfCountSheetId) return false;
  return isLoading || funds.some((fund) => fund.fundAccount.code === (settlementAccountCode ?? "").trim());
}
