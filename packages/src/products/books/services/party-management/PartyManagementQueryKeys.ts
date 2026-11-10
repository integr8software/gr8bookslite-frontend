import { QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import type { PartyManagementListQuery } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";

export const PartyManagementQueryKeys = {
  all: () => ["party-management", "party-information"] as const,
  list: (query: PartyManagementListQuery, recordsVersion: string) =>
    [...PartyManagementQueryKeys.all(), "list", query, recordsVersion] as const,
  records: () => [...PartyManagementQueryKeys.all(), "records"] as const,
  accountingOptions: () => [...PartyManagementQueryKeys.all(), "accounting-options"] as const,
  customerOptions: (consumer: string) => [...PartyManagementQueryKeys.all(), "options", "customer", consumer] as const,
  employeeOptions: (consumer: string) => [...PartyManagementQueryKeys.all(), "options", "employee", consumer] as const,
  cashVoucherPartyOptions: () => ["cash-voucher", "party-options"] as const,
  cashAdvancePartyOptions: () => [...CashAdvanceQueryKeys.all, "party-options"] as const,
  lookups: (query?: unknown) => [...PartyManagementQueryKeys.all(), QueryLookupScope, query ?? "all"] as const,
};
