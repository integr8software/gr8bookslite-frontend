import { QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import type { PaymentTypeListParams } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";

export const PaymentTypeQueryKeys = {
  all: () => ["paymentType"] as const,
  paymentTypes: (params?: PaymentTypeListParams) =>
    [...PaymentTypeQueryKeys.all(), "paymentTypes", params ?? {}] as const,
  lookups: (query?: unknown) => [...PaymentTypeQueryKeys.all(), QueryLookupScope, query ?? "all"] as const,
};
