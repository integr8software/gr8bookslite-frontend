import type { AddOnPurpose } from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";

export const AddOnBillingQueryKeys = {
	all: ["add-on-quote"] as const,
	availability: ["usage-add-on-availability"] as const,
	quote: (companyId: string | number, purpose: AddOnPurpose) => [...AddOnBillingQueryKeys.all, companyId, purpose] as const,
};
