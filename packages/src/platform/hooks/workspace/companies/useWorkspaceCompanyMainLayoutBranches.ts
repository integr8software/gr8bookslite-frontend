"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
	mapWorkspaceCompanyBranchesToMainBranches,
} from "@gr8books/frontend/platform/data/workspace/companies/WorkspaceCompanyMainLayoutBranchData";
import type { MainBranch } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
	getWorkspaceCompanyUnits,
} from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyUnitApi";
import { WorkspaceCompanyQueryKeys } from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyQueryKeys";

export function useWorkspaceCompanyMainLayoutBranches({
	company,
}: {
	company?: { id: string; initials?: string; branches?: MainBranch[] };
}) {
	const storedAccessToken = useAppStore((state) => state.accessToken);
	const accessToken = storedAccessToken;
	const companyId = company?.id ?? "";
	const fallbackBranches = useMemo(
		() => company?.branches ?? [],
		[company?.branches],
	);
	const companyBranchesQuery = useQuery({
		enabled: Boolean(companyId && accessToken),
		queryKey: WorkspaceCompanyQueryKeys.companyBranches(companyId),
		queryFn: async () => getWorkspaceCompanyUnits(companyId),
		staleTime: 1000 * 60 * 5,
	});
	const branches = useMemo(
		() =>
			mapWorkspaceCompanyBranchesToMainBranches({
				branches: companyBranchesQuery.data ?? [],
				company,
			}),
		[company, companyBranchesQuery.data],
	);
	const visibleBranches = branches.length > 0 ? branches : fallbackBranches;

	return {
		branches: visibleBranches,
		isLoading: companyBranchesQuery.isLoading,
	};
}
