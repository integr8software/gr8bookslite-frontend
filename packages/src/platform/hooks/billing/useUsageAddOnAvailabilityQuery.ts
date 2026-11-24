"use client";

import { useQuery } from "@tanstack/react-query";
import { GetUsageAddOnAvailability } from "@gr8books/frontend/platform/services/billing/AddOnBillingApi";
import { AddOnBillingQueryKeys } from "@gr8books/frontend/platform/services/billing/AddOnBillingQueryKeys";

/** Add Branch / Add User stay disabled until this loads and the matching add-on is active; the API enforces it too. */
export function useUsageAddOnAvailabilityQuery() {
	const query = useQuery({
		queryKey: AddOnBillingQueryKeys.availability,
		queryFn: GetUsageAddOnAvailability,
	});

	return {
		canAddBranch: query.data?.branch ?? false,
		canAddUser: query.data?.user ?? false,
	};
}
