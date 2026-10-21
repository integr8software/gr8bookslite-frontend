"use client";

import { useQuery } from "@tanstack/react-query";
import type { BillingPlanScope } from "@gr8books/platform/types/billing/BillingTypes";
import { GetBillingPlans } from "@gr8books/platform/services/billing/BillingApi";
import { BillingQueryKeys } from "@gr8books/platform/services/billing/BillingQueryKeys";

type UseBillingPlansQueryParams = {
  accessToken: string | null;
  scope?: BillingPlanScope;
};

export function useBillingPlansQuery({
  accessToken,
  scope,
}: UseBillingPlansQueryParams) {
  return useQuery({
    queryKey: BillingQueryKeys.plans(scope),
    queryFn: async () => GetBillingPlans(scope),
    enabled: Boolean(accessToken),
  });
}
