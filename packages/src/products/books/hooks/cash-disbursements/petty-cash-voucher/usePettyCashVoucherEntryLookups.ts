import { useDisbursementLineLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursements/petty-cash-voucher/useDisbursementLineLookups";
import type { PettyCashVoucherEntryLookupsOptions } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";

export function usePettyCashVoucherEntryLookups(options: PettyCashVoucherEntryLookupsOptions) {
  return useDisbursementLineLookups(options);
}
