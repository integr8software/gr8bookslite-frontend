import {
	mapWorkspaceBillingCompanyAccount,
	mapWorkspaceBillingSubscriptionsResponse,
} from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingSubscriptionData";
import type {
	UpdateWorkspaceBillingPaymentMethodDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
	workspaceBillingSubscriptionsControllerCancelSubscriptionV1,
	workspaceBillingSubscriptionsControllerFindAllV1,
	workspaceBillingSubscriptionsControllerReactivateSubscriptionV1,
	workspaceBillingSubscriptionsControllerRenewSubscriptionV1,
	workspaceBillingSubscriptionsControllerUnlinkPaymentMethodV1,
	workspaceBillingSubscriptionsControllerUpdatePaymentMethodV1,
} from "@gr8books/frontend/shared/generated/api/workspace-billing-subscriptions/workspace-billing-subscriptions";

export async function GetWorkspaceBillingSubscriptions() {
	const response = await workspaceBillingSubscriptionsControllerFindAllV1();

	return mapWorkspaceBillingSubscriptionsResponse(response);
}

export async function UpdateWorkspaceBillingPaymentMethod(
	companyId: number,
	payload: UpdateWorkspaceBillingPaymentMethodDto,
) {
	const response = await workspaceBillingSubscriptionsControllerUpdatePaymentMethodV1(companyId, payload);

	return mapWorkspaceBillingCompanyAccount(response);
}

export async function UnlinkWorkspaceBillingPaymentMethod(companyId: number) {
	const response = await workspaceBillingSubscriptionsControllerUnlinkPaymentMethodV1(companyId);

	return mapWorkspaceBillingCompanyAccount(response);
}

export async function RenewWorkspaceBillingSubscription(companyId: number) {
	const response = await workspaceBillingSubscriptionsControllerRenewSubscriptionV1(companyId);

	return mapWorkspaceBillingCompanyAccount(response);
}

export async function CancelWorkspaceBillingSubscription(companyId: number) {
	const response = await workspaceBillingSubscriptionsControllerCancelSubscriptionV1(companyId);

	return mapWorkspaceBillingCompanyAccount(response);
}

export async function ReactivateWorkspaceBillingSubscription(companyId: number) {
	const response = await workspaceBillingSubscriptionsControllerReactivateSubscriptionV1(companyId);

	return mapWorkspaceBillingCompanyAccount(response);
}
