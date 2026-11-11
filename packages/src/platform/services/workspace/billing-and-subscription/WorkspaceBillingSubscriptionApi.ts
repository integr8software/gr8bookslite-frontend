import { mapWorkspaceBillingSubscriptionsResponse } from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingSubscriptionData";
import { workspaceBillingSubscriptionsControllerFindAllV1 } from "@gr8books/frontend/shared/generated/api/workspace-billing-subscriptions/workspace-billing-subscriptions";

export async function GetWorkspaceBillingSubscriptions() {
	const response = await workspaceBillingSubscriptionsControllerFindAllV1();

	return mapWorkspaceBillingSubscriptionsResponse(response);
}
