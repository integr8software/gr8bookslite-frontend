import type { WorkspaceBillingAddOnCancellationKind } from "@gr8books/frontend/platform/types/workspace/billing-and-subscription/WorkspaceBillingSubscriptionTypes";

/** `formattedEndDate` is the already-formatted add-on end date, or null when the billing date is unknown. */
export function buildWorkspaceBillingAddOnCancelDescription(name: string, formattedEndDate: string | null) {
	return `Cancel ${name}? It stays active until ${formattedEndDate ?? "the end of this billing cycle"} and won't be billed at renewal. No refund is issued — use Return & Refund for that.`;
}

export function getWorkspaceBillingAddOnKey(kind: WorkspaceBillingAddOnCancellationKind, id: number) {
	return `${kind}:${id}`;
}
