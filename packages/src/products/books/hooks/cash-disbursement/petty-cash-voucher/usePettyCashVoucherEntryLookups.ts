import { useDisbursementLineLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/useDisbursementLineLookups";
import type { PettyCashVoucherEntryLookupsOptions } from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";

export function usePettyCashVoucherEntryLookups(options: PettyCashVoucherEntryLookupsOptions) {
  return useDisbursementLineLookups(options);
}
