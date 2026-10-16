"use client";

import { useQuery } from "@tanstack/react-query";
import type { BillingPlanScope } from "@/app/src/platform/billing/types/BillingTypes";
import { GetBillingPlans } from "@/app/src/platform/billing/services/BillingApi";
import { BillingQueryKeys } from "@/app/src/platform/billing/services/BillingQueryKeys";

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
