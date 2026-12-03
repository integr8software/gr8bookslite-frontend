import type { WorkspaceBillingAddOnCancellationKind } from "@gr8books/frontend/platform/types/workspace/billing-and-subscription/WorkspaceBillingSubscriptionTypes";

/**
 * `formattedEndDate` is the already-formatted next renewal due date, or null when unknown. Removal happens when the next
 * period starts, which is earlier than the due date if the renewal is paid early, so the copy promises the renewal, not the date.
 */
export function buildWorkspaceBillingAddOnCancelDescription(name: string, formattedEndDate: string | null) {
	const until = formattedEndDate ? `your next renewal (due ${formattedEndDate})` : "your next renewal";
	return `Cancel ${name}? It stays active until ${until} and won't be billed at renewal. No refund is issued — use Return & Refund for that.`;
}

export function getWorkspaceBillingAddOnKey(kind: WorkspaceBillingAddOnCancellationKind, id: number) {
	return `${kind}:${id}`;
}
