"use client";

import { useQuery } from "@tanstack/react-query";
import { GetBillingPaymentMethods } from "@/app/src/platform/billing/services/BillingApi";
import { BillingQueryKeys } from "@/app/src/platform/billing/services/BillingQueryKeys";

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
