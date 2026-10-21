"use client";

import { useQuery } from "@tanstack/react-query";
import type { BillingPlanScope } from "@gr8books/platform/types/billing/BillingTypes";
import { GetBillingSubscriptionSetup } from "@gr8books/platform/services/billing/BillingApi";
import { BillingQueryKeys } from "@gr8books/platform/services/billing/BillingQueryKeys";
import { CreateSessionQueryOptions } from "@gr8books/shared/services/query/QueryProfiles";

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
