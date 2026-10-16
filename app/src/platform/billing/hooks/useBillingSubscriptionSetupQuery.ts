"use client";

import { useQuery } from "@tanstack/react-query";
import type { BillingPlanScope } from "@/app/src/platform/billing/types/BillingTypes";
import { GetBillingSubscriptionSetup } from "@/app/src/platform/billing/services/BillingApi";
import { BillingQueryKeys } from "@/app/src/platform/billing/services/BillingQueryKeys";
import { CreateSessionQueryOptions } from "@/app/src/shared/services/query/QueryProfiles";

type UseBillingSubscriptionSetupQueryParams = {
  accessToken: string | null;
  scope?: BillingPlanScope;
};

export function useBillingSubscriptionSetupQuery({
  accessToken,
  scope,
}: UseBillingSubscriptionSetupQueryParams) {
  return useQuery({
    ...CreateSessionQueryOptions(
      BillingQueryKeys.subscriptionSetup(scope),
      async () => GetBillingSubscriptionSetup(scope),
    ),
    enabled: Boolean(accessToken),
  });
}
