import { getFundVoucherAccountingTitle } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsData";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundOptions";
import type { FundClassification } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsTypes";

export function useFundVoucherAccountingTitle({
  classification,
  fundId,
  isEditable,
  record,
}: {
  classification: FundClassification;
  fundId: string;
  isEditable: boolean;
  record?: { fundAccountingMethod?: string | null; releaseJournal?: { jeno: string; status: string } | null } | null;
}) {
  const { funds } = useFundOptions({ classification }, isEditable && Boolean(fundId));
  const selectedMethod = isEditable ? funds.find((fund) => fund.id === fundId)?.accountingMethod : undefined;
  return getFundVoucherAccountingTitle(selectedMethod ?? record?.fundAccountingMethod, record?.releaseJournal);
}

const AnyFundStatus = ["PENDING", "ACTIVE", "SUSPENDED", "FOR_CLOSURE", "CLOSED"] as const;

export function useVoucherFund(classification: FundClassification, fundId: string) {
  const { funds } = useFundOptions({ classification, statuses: [...AnyFundStatus] }, Boolean(fundId));
  return funds.find((fund) => fund.id === fundId);
}

export function useFundCreditAccount(classification: FundClassification, fundId: string) {
  return useVoucherFund(classification, fundId)?.fundAccount;
}
