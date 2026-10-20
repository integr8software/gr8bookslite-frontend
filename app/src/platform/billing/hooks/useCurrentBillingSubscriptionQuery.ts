"use client";

import { useQuery } from "@tanstack/react-query";
import { GetCurrentBillingSubscription } from "@/app/src/platform/billing/services/BillingApi";
import { BillingQueryKeys } from "@/app/src/platform/billing/services/BillingQueryKeys";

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
