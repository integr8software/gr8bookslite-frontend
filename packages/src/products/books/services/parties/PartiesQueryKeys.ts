import { QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import type { PartiesListQuery } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";

export const PartiesQueryKeys = {
  all: () => ["parties", "party-information"] as const,
  list: (query: PartiesListQuery, recordsVersion: string) =>
    [...PartiesQueryKeys.all(), "list", query, recordsVersion] as const,
  records: () => [...PartiesQueryKeys.all(), "records"] as const,
  accountingOptions: () => [...PartiesQueryKeys.all(), "accounting-options"] as const,
  customerOptions: (consumer: string) => [...PartiesQueryKeys.all(), "options", "customer", consumer] as const,
  employeeOptions: (consumer: string) => [...PartiesQueryKeys.all(), "options", "employee", consumer] as const,
  cashVoucherPartyOptions: () => ["cash-voucher", "party-options"] as const,
  cashAdvancePartyOptions: () => [...CashAdvanceQueryKeys.all, "party-options"] as const,
  lookups: (query?: unknown) => [...PartiesQueryKeys.all(), QueryLookupScope, query ?? "all"] as const,
};
