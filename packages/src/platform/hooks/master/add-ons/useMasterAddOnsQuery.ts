"use client";

import { useQuery } from "@tanstack/react-query";
import { getMasterAddOns } from "@gr8books/frontend/platform/services/master/add-ons/MasterAddOnApi";
import { MasterAddOnQueryKeys } from "@gr8books/frontend/platform/services/master/add-ons/MasterAddOnQueryKeys";

export function useMasterAddOnsQuery({ enabled = true }: { enabled?: boolean } = {}) {
	return useQuery({
		queryKey: MasterAddOnQueryKeys.lists(),
		queryFn: getMasterAddOns,
		enabled,
	});
}
