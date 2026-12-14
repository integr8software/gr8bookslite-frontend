import type { QueryClient } from "@tanstack/react-query";
import { BillingQueryKeys } from "@gr8books/frontend/platform/services/billing/BillingQueryKeys";
import type { AddOnPurpose } from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";

export const AddOnBillingQueryKeys = {
	all: ["add-on-quote"] as const,
	availability: ["usage-add-on-availability"] as const,
	quote: (companyId: string | number, purpose: AddOnPurpose) => [...AddOnBillingQueryKeys.all, companyId, purpose] as const,
};

/**
 * Refreshes billing data that changes when a paid user/branch is created (quotes, unused payments,
 * add-on availability, subscription usage), so the next add works without a page reload.
 */
export function InvalidateAddOnBillingQueries(queryClient: QueryClient) {
	void queryClient.invalidateQueries({ queryKey: AddOnBillingQueryKeys.all });
	void queryClient.invalidateQueries({ queryKey: AddOnBillingQueryKeys.availability });
	void queryClient.invalidateQueries({ queryKey: BillingQueryKeys.all });
}
