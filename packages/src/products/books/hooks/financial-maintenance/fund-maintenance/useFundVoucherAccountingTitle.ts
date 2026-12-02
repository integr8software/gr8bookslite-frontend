import { getFundVoucherAccountingTitle } from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundMaintenanceData";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundOptions";
import type { FundClassification } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";

/**
 * Accounting section title of a PCV/RF. While editing, the selected fund decides the method (the fund can change);
 * a saved voucher in view mode uses the method and journal the server returned.
 */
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

/** A voucher's fund in any status, so a saved voucher still finds it. */
export function useVoucherFund(classification: FundClassification, fundId: string) {
  const { funds } = useFundOptions({ classification, statuses: [...AnyFundStatus] }, Boolean(fundId));
  return funds.find((fund) => fund.id === fundId);
}

/** The fund account a PCV/RF credits (the backend posts the release to it). */
export function useFundCreditAccount(classification: FundClassification, fundId: string) {
  return useVoucherFund(classification, fundId)?.fundAccount;
}
