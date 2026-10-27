"use client";

import { useQuery } from "@tanstack/react-query";
import { GetBillingPaymentMethods } from "@gr8books/frontend/platform/services/billing/BillingApi";
import { BillingQueryKeys } from "@gr8books/frontend/platform/services/billing/BillingQueryKeys";

type UseBillingPaymentMethodsQueryParams = {
	accessToken: string | null;
};

export function useBillingPaymentMethodsQuery({
	accessToken,
}: UseBillingPaymentMethodsQueryParams) {
	return useQuery({
		queryKey: BillingQueryKeys.paymentMethods(),
		queryFn: async () => GetBillingPaymentMethods(),
		enabled: Boolean(accessToken),
	});
}
