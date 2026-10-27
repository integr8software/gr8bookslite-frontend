"use client";

import { useQuery } from "@tanstack/react-query";
import { GetCurrentBillingSubscription } from "@gr8books/frontend/platform/services/billing/BillingApi";
import { BillingQueryKeys } from "@gr8books/frontend/platform/services/billing/BillingQueryKeys";

type UseCurrentBillingSubscriptionQueryParams = {
  accessToken: string | null;
};

export function useCurrentBillingSubscriptionQuery({
  accessToken,
}: UseCurrentBillingSubscriptionQueryParams) {
  return useQuery({
    queryKey: BillingQueryKeys.currentSubscription(),
    queryFn: async () => GetCurrentBillingSubscription(),
    enabled: Boolean(accessToken),
  });
}
